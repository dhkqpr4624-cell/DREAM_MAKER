"""Build hair extension sheets from immutable master pose slots; no base outputs are written."""
from pathlib import Path
import json, math, sys, hashlib, colorsys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from generate import Raster, neighbors, colorize, png, save_json
from hair_raster import HairRaster
from hair_designs import DESIGNS,MOTION,PAL
ROOT=Path(__file__).resolve().parents[1]; A=ROOT/'assets/avatar'; H=A/'hair'; PRE=H/'previews'; EV=ROOT/'evidence/hair'
M=json.loads((A/'metadata/avatar_manifest.json').read_text()); P=json.loads((ROOT/'source/poses.json').read_text()); AN=json.loads((A/'metadata/attachment_points.json').read_text())
D=M['directions']; MODES=M['animations']; F=M['framesPerDirection']; C=80; O=8
LAYERS=['Hair_Back','Hair_Tie_Back','Hair_Main','Hair_Front','Hair_FrontStrands','Hair_Tie']
FIXED=['403049','644d72','a58ab2','d1b8cc']
def ramp(hexstr):
    # Neutral deep ink with cool violet undertone; warm diffuse highlights, smooth perceptual roles.
    r=np.array(tuple(bytes.fromhex(hexstr)),dtype=float); black=np.array([27,24,35.]); warm=np.array([255,240,207.])
    # For very dark hair, lift highlights enough to keep texture; very light colours retain darker warm-gray shadow.
    cs=[black*.63+r*.37,black*.37+r*.63,black*.17+r*.83,r,r*.73+warm*.27,r*.49+warm*.51]
    return [''.join(f'{int(np.clip(round(x),0,255)):02x}' for x in c) for c in cs]
PALETTES={n:ramp(v) for n,v in PAL.items()}
PALETTES['Medium Brown']=['30232c','4a3032','704637','945c42','bf8155','dda46c']
def mask(r):
    return np.stack([r,r,r,np.where(r,255,0)],axis=-1).astype('uint8')
def rgba(r,pal=PALETTES['Medium Brown']):
    return colorize(r,pal+FIXED)
_sheet_cache={}
def framepath(meta,name,mode,d,f):
    p=A/meta['layers'][name][mode]
    if p not in _sheet_cache:_sheet_cache[p]=Image.open(p).convert('RGBA')
    return _sheet_cache[p].crop((f*64,D.index(d)*64,(f+1)*64,(D.index(d)+1)*64))
class Slot:
    def __init__(self,mode,d,f):
        self.mode=mode;self.d=d;self.f=f;self.yaw=math.radians(D.index(d)*45)
        parts=P[mode][d][f]; self.head=np.array(next(x['p'] for x in parts if x['pid']==1))
        b=Raster(self.yaw)
        for p in parts:b.primitive(p)
        h=self.head
        b.ell(h+[0,-8,0],(3.45,4.6,3.2),8,.05)
        for side in [-1,1]:b.ell(h+[side*8.1,-1.3,-.15],(1.65,2.5,1.65),1,.2)
        self.body_depth=np.pad(b.z,8,constant_values=-1e5); self.body_part=np.pad(b.part,8)
        self.headMask=self.body_part==1
        self.base={}
        for n in ['GroundShadow','BaseBody','SkinMask','Face_Detail','FaceMask_Detail','Eye_Round','EyeMask_Round','Underwear','Trousers','Shirt','Shoes']:
            self.base[n]=framepath(M,n,mode,d,f)
        # Check reconstituted geometry agrees exactly with frozen master alpha.
        assert np.array_equal(b.part>0,np.array(self.base['BaseBody'])[:,:,3]>0),(mode,d,f)
        assert np.max(np.abs(np.array(b.project(h)[:2])-AN[mode][d][f]['head']))<1e-6
    def composite(self,roles,pal=PALETTES['Medium Brown'],skin=None):
        im=Image.new('RGBA',(80,80))
        def lay(name):im.alpha_composite(self.base[name],(8,8))
        lay('GroundShadow'); im.alpha_composite(png(rgba(roles['Hair_Back'],pal)));im.alpha_composite(png(rgba(roles['Hair_Tie_Back'],pal)))
        if skin:
            from generate import SKIN
            im.alpha_composite(png(colorize(np.array(self.base['SkinMask'])[:,:,0],SKIN[skin])),(8,8))
            im.alpha_composite(png(colorize(np.array(self.base['FaceMask_Detail'])[:,:,0],SKIN[skin])),(8,8))
        else:lay('BaseBody');lay('Face_Detail')
        for n in ['Eye_Round','Underwear','Trousers','Shirt','Shoes']:lay(n)
        for n in LAYERS[2:]:im.alpha_composite(png(rgba(roles[n],pal)))
        return im
def rotate(vec,ax,az):
    # rotate each bone independently, not scale; root is unchanged.
    x,y,z=vec; c,s=math.cos(ax),math.sin(ax);y,z=y*c-z*s,y*s+z*c
    c,s=math.cos(az),math.sin(az);x,y=x*c-y*s,x*s+y*c
    return np.array([x,y,z])
def deform(lock,mode,frame):
    pts=np.asarray(lock['points'],float);out=[pts[0]]; amp=MOTION[lock['motion']][list(MODES).index(mode)]
    t=2*math.pi*(frame%F)/F+lock['phase']
    for i,seg in enumerate(np.diff(pts,axis=0)):
        u=(i+1)/(len(pts)-1);lag=.65+u*1.45
        # Walking/running airflow pushes loose ends back, with delayed vertical-cycle sway.
        # Use increasingly mobile segments; mild lateral asymmetry, no random jitter.
        ax=amp*u*(math.sin(t-lag)+(.25 if mode=='Run' else .10))
        az=amp*u*.47*math.sin(t-lag+.8)
        out.append(out[-1]+rotate(seg,ax,az))
    out=np.array(out)
    assert np.allclose(np.linalg.norm(np.diff(out,axis=0),axis=1),np.linalg.norm(np.diff(pts,axis=0),axis=1))
    assert np.array_equal(out[0],pts[0])
    return out
def render(style,slot,frame=None):
    h=slot.head;g=HairRaster(slot.yaw); line=style['line']; part=style['part']; frame=slot.f if frame is None else frame
    def capcut(x,y,z):
        x=x-h[0];y=y-h[1];z=z-h[2]
        # smooth local hairline transition from front through temples to nape.
        q=np.clip((z+5)/11,0,1); front=line[0]+part*x+.025*x*x-.36*np.cos(x*.65)
        if style['texture']=='crop':front+=.55*np.cos(x*.7+.35)
        if style['texture']=='slick':front+=.043*x*x-.8
        threshold=np.where(z>0,line[1]+(front-line[1])*np.clip(z/6,0,1),line[1]+(line[2]-line[1])*np.clip(-z/6,0,1))
        return y>threshold
    g.ell(h+style['offset'],style['cap'],1,.55,capcut)
    for e in style['ells']:
        g.ell(h+e['p'],e['r'],e['region'],.62)
    deformed=[]
    for lock in style['locks']:
        pts=deform(lock,slot.mode,frame);deformed.append(pts)
        radii=lock['radii'];reg=lock['region']
        for i in range(len(pts)-1):
            a=pts[i];b=pts[i+1];r0=radii[i];r1=radii[i+1]
            if lock['motion']=='braid':
                # Alternating sculpted lobes follow the same length-preserving spine.
                for j,u in enumerate([0,.42,.84]):
                    v=a*(1-u)+b*u;r=r0*(1-u)+r1*u
                    v=v+np.array([(.6 if (i*3+j)%2==0 else -.6),0,.30])
                    g.ell(h+v,(r*.97,r*1.04,r*.86),reg,.62)
                g.capsule(h+a,h+b,r0*.68,r1*.68,reg,.60)
            else:g.capsule(h+a,h+b,r0,r1,reg,.60)
    # fixed accessory material, rendered as an independent region. Braid end tie follows actual tip.
    for p,r in style['ties']:
        p=np.array(p,float)
        if style['id']=='F10':p=deformed[0][-1]+[0,1,0]
        elif deformed and style['id'] in ['M11','F07','F08','F09','F11']:
            # Translate ring with the first articulated segment at the closest fraction.
            i=min(range(len(style['locks'])),key=lambda i:np.linalg.norm(np.array(style['locks'][i]['points'][0])-p))
            if style['id']=='F11':i=len(style['locks'])-1
            original=np.array(style['locks'][i]['points']);seg=original[1]-original[0]
            t=np.clip(np.dot(p-original[0],seg)/np.dot(seg,seg),0,1)
            p=p+(deformed[i][0]-original[0])*(1-t)+(deformed[i][1]-original[1])*t
        g.ell(h+p,r,4,.82)
    valid=g.part>0
    rr=np.where(valid,g.role,0).astype(np.uint8)
    # Shape-led clustered hair highlights, coherent anatomical-space seam, not per-frame noise.
    x=g.lx-h[0];y=g.ly-h[1];z=g.lz-h[2]
    interior=valid & np.logical_and.reduce(neighbors(valid))
    cap=(g.part==1)|(g.part==2)
    angle=np.arctan2(x,z)
    tex=style['texture']
    if tex in ('part','slick','straight','wave'):
        phase=angle*5.0+(y*.08 if tex!='wave' else np.sin(y*.45)*.55)
        groove=(np.cos(phase)>.955)&interior&cap&(rr>=3)&(y>-.5)
        rr[groove]=np.maximum(2,rr[groove]-1)
        if tex=='part':
            seam=(np.abs(x-(part*6+.17*(z-2)))<.46)&(z>1)&(y>5)&cap&interior
            rr[seam]=np.minimum(rr[seam],3)
    # Long locks carry restrained longitudinal ribbons; contiguous shading on the projected surface.
    strand=(g.part==3)&interior
    if strand.any():
        bend=.6*np.sin(y*.45) if tex=='wave' else .18*np.sin(y*.19)
        bands=np.cos((x+bend)*1.05+z*.16)
        rr[strand&(bands>.78)&(rr>=4)&(rr<=5)]-=1
        rr[strand&(bands<-.90)&(rr==4)]=5
        if style['id']=='F10':
            seam=(np.cos(y*1.38+x*.35)>.84)&strand&(rr>3)
            rr[seam]-=1
    if tex=='curl':
        # rounded lobes are already modeled; sparse short curved highlight clusters.
        swirl=np.cos(angle*7+np.sin(y*.6)*.85)
        rr[(swirl>.96)&interior&cap&(rr==5)]=6
    # make scalp visual edge continuous, not outlined at front/back handoff
    rr[valid & ~interior]=1
    # Fixed ties take roles 7–10 (outline, shadow, base, light) and never use hair palette.
    idx=g.part==4;rr[idx]=np.select([rr[idx]==1,rr[idx]<=3,rr[idx]<5],[7,8,9],10)
    front=(g.z>slot.body_depth+.02)&((slot.body_part>0)|(g.lz-h[2] > .1))
    # For crown/bun pixels outside silhouette, classify by camera depth of centerline;
    # all back pixels still visible if there is no body in that pixel.
    out={'Hair_Back':np.where(~front&(g.part!=4),rr,0),'Hair_Tie_Back':np.where(~front&(g.part==4),rr,0),'Hair_Main':np.where(front&(g.part==1),rr,0),'Hair_Front':np.where(front&(g.part==2),rr,0),'Hair_FrontStrands':np.where(front&(g.part==3),rr,0),'Hair_Tie':np.where(front&(g.part==4),rr,0)}
    return {k:v.astype(np.uint8) for k,v in out.items()},g
def panel(items,cols,scale=2,heading=None):
    w=80*scale;hh=w+25; top=32 if heading else 0
    out=Image.new('RGB',(cols*w,math.ceil(len(items)/cols)*hh+top),(235,230,218));dr=ImageDraw.Draw(out)
    font=ImageFont.load_default()
    if heading:dr.text((10,10),heading,font=font,fill=(41,53,48))
    for i,(label,img) in enumerate(items):
        x=(i%cols)*w;y=(i//cols)*hh+top
        im=img.resize((w,w),Image.Resampling.NEAREST);out.paste(im,(x,y),im)
        dr.text((x+5,y+w+3),label,font=font,fill=(43,48,43))
    return out
def main():
    PRE.mkdir(exist_ok=True,parents=True);EV.mkdir(exist_ok=True,parents=True)
    slots={(mode,d,f):Slot(mode,d,f) for mode in MODES for d in D for f in range(F)}
    if '--pilot' in sys.argv:
        items=[]
        for s in DESIGNS:
            slots2=[slots['Idle',d,0] for d in ['S','E','N']]
            for sl in slots2:items.append((s['id']+' '+sl.d,sl.composite(render(s,sl)[0])))
        panel(items,9,2,'Pilot silhouettes · S, E, N').save(EV/'pilot.png');return
    cat=[];allcards=[];colorcards=[];metrics={}
    for i,style in enumerate(DESIGNS):
        id=style['id'];folder=H/style['category']/(id+'_'+''.join(style['name'].split()));folder.mkdir(exist_ok=True,parents=True)
        print(id,style['name'],flush=True)
        preview={}; paths={}; roles_by={};stats={'frames':0,'edgeClips':0,'minRootOverlap':9999,'maxDisconnected':0,'maxAreaVariation':0,'maxRootDrift':0,'maxStepChange':0,'loopClosed':True,'roleCounts':{},'maxTipTravel':0}
        for mode,fps in MODES.items():
            grids={n:np.zeros((C*8,C*8),np.uint8) for n in LAYERS};imgs={}
            for row,d in enumerate(D):
                changes=[];areas=[];prev=None;first=None
                for f in range(F):
                    sl=slots[mode,d,f];r,g=render(style,sl);union=np.maximum.reduce(list(r.values()));stats['frames']+=1
                    root_overlap=np.count_nonzero((union>0)&sl.headMask)
                    stats['minRootOverlap']=min(stats['minRootOverlap'],int(root_overlap))
                    stats['edgeClips']+=int(np.any(union[[0,-1],:]) or np.any(union[:,[0,-1]]))
                    # disconnected visible pixels audit (8-neighbor coverage of full authored hair).
                    points=set(map(tuple,np.argwhere(union>0)));sizes=[]
                    while points:
                        stack=[points.pop()];size=0
                        while stack:
                            y,x=stack.pop();size+=1
                            for dy,dx in [(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]:
                                p=(y+dy,x+dx)
                                if p in points:points.remove(p);stack.append(p)
                        sizes.append(size)
                    stats['maxDisconnected']=max(stats['maxDisconnected'],sum(sizes)-max(sizes,default=0))
                    a=np.count_nonzero(union);areas.append(a)
                    # Compare in head-local screen coordinates, remove only known integer anchor displacement.
                    ax,ay=map(round,AN[mode][d][f]['head']); aligned=np.roll(union,(13-ay,32-ax),(0,1))
                    if prev is not None:changes.append(np.count_nonzero((aligned>0)!=(prev>0))/max(1,np.count_nonzero((aligned>0)|(prev>0))))
                    else:first=aligned
                    prev=aligned
                    for n,val in r.items():
                        grids[n][row*C:(row+1)*C,f*C:(f+1)*C]=val
                    imgs[d,f]=sl.composite(r)
                    if mode=='Idle' and f==0:roles_by[d]=r
                changes.append(np.count_nonzero((first>0)!=(prev>0))/max(1,np.count_nonzero((first>0)|(prev>0))))
                stats['maxAreaVariation']=max(stats['maxAreaVariation'],float((max(areas)-min(areas))/max(areas)))
                stats['maxStepChange']=max(stats['maxStepChange'],float(max(changes)))
                # evaluate periodic pose at frame 8 on identical anchor and compare bytes
                a,_=render(style,slots[mode,d,0],0);b,_=render(style,slots[mode,d,0],8)
                stats['loopClosed'] &= all(np.array_equal(a[n],b[n]) for n in LAYERS)
            for lock in style['locks']:
                tip=np.array([deform(lock,mode,f)[-1] for f in range(8)])
                stats['maxTipTravel']=max(stats['maxTipTravel'],float(np.max(np.linalg.norm(tip[:,None]-tip[None,:],axis=2))))
            paths[mode]={}
            for n,grid in grids.items():
                if not grid.any():
                    for stale in [folder/f'{n}_{mode}.png',folder/f'{n}_{mode}_Index.png']:
                        if stale.exists():stale.unlink()
                    continue
                p=folder/f'{n}_{mode}_Index.png';png(mask(grid)).save(p)
                # index PNG is semantic source; display PNG provides immediate drag/drop default colour.
                pp=folder/f'{n}_{mode}.png';png(rgba(grid)).save(pp)
                paths[mode][n]={'index':str(p.relative_to(A)),'rgba':str(pp.relative_to(A))}
                for k in np.unique(grid):
                    if k:stats['roleCounts'][str(int(k))]=stats['roleCounts'].get(str(int(k)),0)+int(np.count_nonzero(grid==k))
            panel([(d+' '+str(f+1),imgs[d,f]) for d in D for f in range(F)],8,1,id+' '+style['name']+' / '+mode).save(folder/f'{mode}_Contact.png')
            gif=[panel([(d,imgs[d,f]) for d in ['S','SE','E','N','W','SW']],3,2,id+' '+style['name']+' / '+mode) for f in range(F)]
            gif[0].save(folder/f'{mode}.gif',save_all=True,append_images=gif[1:],duration=round(1000/fps),loop=0,disposal=2)
            if mode=='Idle':
                panel([(d,imgs[d,0]) for d in D],8,2,id+' '+style['name']).save(folder/'Turnaround.png')
                imgs['SE',0].save(folder/'Thumbnail.png')
                allcards.append((id+' '+style['name'],imgs['SE',0]))
                for d in ['S','NE','N']:preview[d]=imgs[d,0]
        metrics[id]=stats
        save_json(folder/'style_source.json',style)
        meta={'id':id,'name':style['name'],'category':style['category'],'description':style['description'],'cell':[80,80],'baseOffset':[8,8],'pivot':[40,66],'directions':D,'animations':MODES,'framesPerDirection':F,'layers':paths,'thumbnail':str((folder/'Thumbnail.png').relative_to(A)),'motionProfiles':sorted(set(l['motion'] for l in style['locks'])),'anatomicalCoordinates':'+x anatomical side, +z facing, +y up; relative to exact master head'}
        save_json(folder/'metadata.json',meta);cat.append(meta)
        panel([(n,slots['Idle','SE',0].composite(roles_by['SE'],p)) for n,p in PALETTES.items()],6,1,id+' hair colours').save(folder/'Colours.png')
        # aggregate colour examples for all styles and rear/front inspection.
        colorcards.extend([(id+' '+n,slots['Idle','SE',0].composite(roles_by['SE'],PALETTES[n])) for n in ['Jet Black','Platinum Blonde','Copper','Teal']])
    panel(allcards,6,3,'Avatar Atelier · 24 hair designs').save(PRE/'Hairstyle_Catalogue.png')
    panel(colorcards,8,1,'All styles · four contrasting palettes').save(PRE/'Colour_Comparison.png')
    # 24 colours on one actual style, with contrast range; full variations per style included.
    save_json(H/'palettes/hair_palettes.json',{'roles':['outline','deep shadow','shadow','base','light','highlight'],'presets':PALETTES,'fixedTieRoles':FIXED,'fixedRoleIndices':[7,8,9,10],'encoding':'R=G=B semantic role, A=255, zero transparent. Roles 7–10 fixed accessory material.'})
    save_json(H/'metadata/hair_catalogue.json',{'version':1,'masterManifest':'metadata/avatar_manifest.json','styles':cat})
    save_json(H/'metadata/hair_layer_rules.json',{'cell':[80,80],'baseOffset':[8,8],'pivot':[40,66],'layers':LAYERS,'order':['GroundShadow','Hair_Back','Hair_Tie_Back','BackHair','BaseBody','Face','Eyes','Underwear','Trousers','Shirt','Outerwear','Shoes','Hair_Main','Hair_Front','Hair_FrontStrands','Hair_Tie','FrontHair','Accessories'],'rule':'Depth split per pose against frozen body. Separate back and foreground tie pixels; fixed roles unaffected by recolour. Main/fringe/strands partition visible geometry.'})
    save_json(H/'metadata/hair_motion_profiles.json',{'anglesRadians':MOTION,'modeOrder':list(MODES),'method':'length-preserving bone rotations; anchored roots, progressive lag, periodic 8-phase, local-space asymmetry','styles':{s['id']:s['locks'] for s in DESIGNS}})
    save_json(EV/'generation_metrics.json',metrics)
    print('Generated',sum(x['frames'] for x in metrics.values()),'slots',flush=True)
if __name__=='__main__':main()
