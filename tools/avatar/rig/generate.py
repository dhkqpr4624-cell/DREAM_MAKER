"""Original semantic pixel-art rasterizer; NB3 studio_64 skeletal poses, independently rendered yaw."""
from pathlib import Path
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from vendor import nb3_rig as rig
ROOT=Path(__file__).resolve().parents[1]; A=ROOT/'assets/avatar'
D=['S','SE','E','NE','N','NW','W','SW']; MODES={'Idle':6,'Walk':9,'Run':12}
SKIN={
'Porcelain':['704b55','a96d70','d3938a','efb5a2','fbd3b7','ffe9d7'],
'Ivory':['694647','a3695e','cc8c72','e9ad8d','f7c79f','ffe2bc'],
'Peach':['69413c','a2604b','c77c5b','e09a70','f0b583','fad09d'],
'Gold':['5b3d37','8c593f','b4774c','cc915c','e2ad73','f2c88e'],
'Olive':['514137','795a41','a07a51','b99160','d1ac76','ead091'],
'Umber':['493037','70483f','966044','b57b56','cc9568','e5b17f'],
'Chestnut':['392931','5e3b39','80503d','9d664a','b9825b','d4a075'],
'Ebony':['292331','473035','623e39','805043','9e6851','be886a']}
HAIR={'Cocoa':['30232c','4a3032','704637','945c42','bf8155','dda46c'],'Ash brown':['31313b','45424b','65606a','867b78','aa9d90','c9b8aa']}
EYES={'Hazel':['3c2c29','765237','b18c50'],'Ocean':['263b49','427c91','8bbdba']}
PAL={'shirt':['34464c','486b70','61918c','81b4a3','a2c9af','cbe0bc'],'trousers':['2c3044','3c4662','505c7e','647397','8190ab','a1abc2'],'shoes':['302a30','493731','654a40','83614f','aa8163','caa07e'],'underwear':['685057','927776','b5a09a','d1bfb0','e6d7c3','f4e9d6']}
def rgb(hexs): return [tuple(bytes.fromhex(h))+(255,) for h in hexs]
def colorize(roles,pal):
    lut=np.array([(0,0,0,0)]+rgb(pal),np.uint8); return lut[roles]
def png(ar): return Image.fromarray(ar.astype(np.uint8),'RGBA')
def save_json(p,v): p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(v,indent=2)+'\n')
class Recorder:
    def __init__(self,*args): self.parts=[]
    def draw_ellipsoid(self,p0,rx,ry,rz,yaw_rad,pid,col,z_bias=0): self.parts.append(dict(kind='ellipsoid',p=p0,r=[rx,ry,rz],pid=pid,bias=z_bias))
    def draw_capsule(self,pa,pb,ra,rb,yaw_rad,pid,col,z_bias=0,steps=14): self.parts.append(dict(kind='capsule',a=pa,b=pb,r=[ra,rb],pid=pid,bias=z_bias))
    def finalize_pixel_art(self,dir_code_num,head_c,yaw_rad,cfg): return self.parts,head_c
rig.PixelZCanvas=Recorder
Y,X=np.mgrid[:64,:64].astype(np.float32); X+=.5;Y+=.5
P=math.sqrt(.2); C=math.sqrt(.8)
class Raster:
    def __init__(self,yaw):
        self.s=math.sin(yaw); self.c=math.cos(yaw); self.z=np.full((64,64),-1e5,np.float32); self.part=np.zeros((64,64),np.uint8);self.role=np.zeros_like(self.part); self.ly=np.zeros_like(X);self.lz=np.zeros_like(X);self.lx=np.zeros_like(X)
    def project(self,p):
        x,y,z=p; wx=z*self.s+x*self.c; wz=z*self.c-x*self.s
        return (32+wx,57.9-y*C+wz*P,wz*C+y*P)
    def ell(self,p,r,part,bias=0,cut=None):
        rx,ry,rz=r; sx,sy,d=self.project(p); rad=max(r)+1
        x0=max(0,int(sx-rad));x1=min(64,int(sx+rad+1));y0=max(0,int(sy-rad));y1=min(64,int(sy+rad+1))
        sl=np.s_[y0:y1,x0:x1]; dx=X[sl]-sx;dy=Y[sl]-sy
        ox=dx*self.c-dy*P*self.s;oy=-dy*C;oz=dx*self.s+dy*P*self.c
        vx=-C*self.s;vy=P;vz=C*self.c
        aa=vx*vx/rx**2+vy*vy/ry**2+vz*vz/rz**2;b=ox*vx/rx**2+oy*vy/ry**2+oz*vz/rz**2
        dd=b*b-aa*(ox*ox/rx**2+oy*oy/ry**2+oz*oz/rz**2-1)
        t=(-b+np.sqrt(np.maximum(dd,0)))/aa
        lx=ox+t*vx;ly=oy+t*vy;lz=oz+t*vz
        depth=d+t+bias; hit=(dd>=0)&(depth>self.z[sl])
        if cut is not None: hit &= cut(lx+p[0],ly+p[1],lz+p[2])
        if not hit.any():return
        nx=lx/rx**2;ny=ly/ry**2;nz=lz/rz**2; norm=np.sqrt(nx*nx+ny*ny+nz*nz)+1e-8
        # Fixed upper-left screen/world light; discrete clusters not gradients.
        light=(-.48*(nx*self.c+nz*self.s)+.72*ny+.50*(nz*self.c-nx*self.s))/norm
        roles=np.select([light<-.29,light<.04,light<.48,light<.83],[2,3,4,5],6).astype(np.uint8)
        self.z[sl][hit]=depth[hit];self.part[sl][hit]=part;self.role[sl][hit]=roles[hit]
        self.lx[sl][hit]=(lx+p[0])[hit];self.ly[sl][hit]=(ly+p[1])[hit];self.lz[sl][hit]=(lz+p[2])[hit]
    def capsule(self,a,b,ra,rb,part,bias=0,cut=None):
        for u in np.linspace(0,1,11):
            point=np.array(a)*(1-u)+np.array(b)*u;r=ra*(1-u)+rb*u
            self.ell(point,[r]*3,part,bias,cut)
    def primitive(self,s,extra=0,cut=None,part=None):
        pid=part or s['pid']
        if s['kind']=='ellipsoid':self.ell(s['p'],[r+extra for r in s['r']],pid,s['bias'],cut)
        else:self.capsule(s['a'],s['b'],s['r'][0]+extra,s['r'][1]+extra,pid,s['bias'],cut)
def neighbors(m):
    q=np.pad(m,1);return [q[:-2,1:-1],q[2:,1:-1],q[1:-1,:-2],q[1:-1,2:]]
def shade(r,vis=None,body=None):
    valid=r.part>0; vis=valid if vis is None else vis
    out=np.where(vis,r.role,0).astype(np.uint8)
    # Outline only true geometry edge, not an artificial line where layered items are occluded.
    edge=valid & ~np.logical_and.reduce(neighbors(valid))
    out[edge&vis]=1
    return out
def mask(roles):
    return np.stack([roles,roles,roles,np.where(roles,255,0)],axis=-1).astype(np.uint8)
def cov(roles):
    a=np.where(roles,255,0).astype(np.uint8);return np.stack([a,a,a,a],axis=-1)
def clip_garment(g,body):return (g.part>0)&((body.part==0)|(g.z>=body.z-.12))
def lerp(a,b,t):return (np.array(a)*(1-t)+np.array(b)*t).tolist()
def face_layers(body,head,di):
    out={}
    hx,hy,_=body.project(head); cx=int(hx);cy=int(hy)
    # Each face is drawn in its head coordinate system, independently for all yaw angles.
    # Separate skin-role face detail: small nose shade and neutral mouth.
    detail=np.zeros((64,64),np.uint8)
    offsets={0:[(0,5,3),(-1,8,2),(0,8,3)],1:[(4,5,3),(3,7,2),(4,7,3)],2:[(7,4,3),(6,7,2)],6:[(-7,4,3),(-6,7,2)],7:[(-4,5,3),(-4,7,2),(-3,7,3)]}
    for dx,dy,role in offsets.get(di,[]):
        if body.part[cy+dy,cx+dx]==1:detail[cy+dy,cx+dx]=role
    out['FaceMask_Detail']=mask(detail);out['Face_Detail']=colorize(detail,SKIN['Peach'])
    positions={0:[(-4,4),(3,4)],1:[(-1,4),(5,2)],2:[(6,2)],6:[(-6,2)],7:[(-5,2),(1,4)]}
    for style in ['Round','Soft']:
        ar=np.zeros((64,64,4),np.uint8); ix=np.zeros((64,64),np.uint8)
        for dx,dy in positions.get(di,[]):
            xx=cx+dx; yy=cy+dy
            for sx,sy,pixel in ([(-1,-1,1),(0,-1,1),(-1,0,2),(0,0,3),(-1,1,1),(0,1,1)] if style=='Round' else [(-1,0,1),(0,0,2),(1,0,1),(0,1,3)]):
                x=xx+sx;y=yy+sy
                if body.part[y,x]==1:ix[y,x]=pixel
            for x in [xx-1,xx]:
                y=yy-2
                if body.part[y,x]==1:ar[y,x]=[103,67,55,255]
        eye=colorize(ix,EYES['Hazel']);ar[eye[:,:,3]>0]=eye[eye[:,:,3]>0]
        out['Eye_'+style]=ar;out['EyeMask_'+style]=mask(ix)
    return out
def make_frame(mode,di,f):
    yaw=math.radians(di*45); cfg=rig.ARCHETYPES['studio_64'].copy()
    # Subtle neck/ear refinement; keep original IK bone lengths and fixed shared pose.
    parts,head=rig.build_frame(cfg,P,mode.lower(),f,di,di*45)
    b=Raster(yaw)
    # Snap projected head center to a shared pixel phase, preserving intentional vertical bob
    # while eliminating subpixel raster boil. The same adjusted head drives all hair and face layers.
    hx,hy,_=b.project(head);dx=round(hx)-hx;dy=round(hy)-hy
    shift=np.array([dx*b.c-dy*P*b.s,-dy*C,dx*b.s+dy*P*b.c])
    head=(np.array(head)+shift).tolist()
    for s in parts:
        if s['pid']==1:s['p']=head
        b.primitive(s)
    b.ell((head[0],head[1]-8,head[2]),(3.45,4.6,3.2),8,.05)
    for side in [-1,1]:b.ell((head[0]+side*8.1,head[1]-1.3,head[2]-.15),(1.65,2.5,1.65),1,.2)
    roles=shade(b)
    # Mild occlusion under chin/overlapping limbs, never draw a mechanical joint seam.
    for near in neighbors(b.part==1):
        roles[(roles>2)&(b.part!=1)&near]=3
    ar={'BaseBody':colorize(roles,SKIN['Peach']),'SkinMask':mask(roles)}
    shadow=np.zeros((64,64,4),np.uint8); shadow[((X-32)/13)**2+((Y-58)/3.2)**2<=1]=[39,43,48,100];ar['GroundShadow']=shadow
    chest=next(s for s in parts if s['pid']==2);waist=next(s for s in parts if s['pid']==3)
    for name in ['Shirt','Trousers','Shoes','Underwear']:
        g=Raster(yaw)
        if name in ('Shirt','Underwear'):
            # Tops taper at waist; neck opening and cuff follow the same 3D joints.
            g.primitive(chest,.65 if name=='Shirt' else .18,lambda x,y,z:y<chest['p'][1]+4.8+np.abs(x)*.20)
            g.primitive(waist,.7 if name=='Shirt' else .15,lambda x,y,z:y>waist['p'][1]-1.3)
            if name=='Shirt':
                for pid in [4,5]:
                    s=next(s for s in parts if s['pid']==pid);g.capsule(s['a'],lerp(s['a'],s['b'],.54),s['r'][0]+.8,s['r'][1]+.85,pid,.22)
        if name in ('Trousers','Underwear'):
            g.primitive(waist,.65 if name=='Trousers' else .23,lambda x,y,z:y<waist['p'][1]+2.1)
            for pid in [6,7]:
                segs=[s for s in parts if s['pid']==pid]
                if name=='Underwear':
                    s=segs[0];g.capsule(s['a'],lerp(s['a'],s['b'],.43),s['r'][0]+.3,s['r'][1]+.25,pid,.08)
                else:
                    for s in segs[:2]:g.primitive(s,.55,lambda x,y,z:y>1.9)
        if name=='Shoes':
            for pid in [6,7]:
                s=[s for s in parts if s['pid']==pid][-1];g.primitive(s,.55)
        rr=shade(g,clip_garment(g,b))
        if name=='Shirt':
            hem=(g.ly<waist['p'][1]+.1)&(rr>1);rr[hem]=2
            collar=(g.ly>chest['p'][1]+3.8)&(np.abs(g.lx)<3.7)&(rr>1);rr[collar]=3
        if name=='Shoes':
            rr[(rr>1)&(g.ly<2.0)]=2
        ar[name]=colorize(rr,PAL[name.lower()]);ar[name+'Visibility']=cov(rr)
    for style in ['Sweep','Bob']:
        g=Raster(yaw);h=np.array(head)
        def haircut(x,y,z):
            x=x-h[0];y=y-h[1];z=z-h[2]
            threshold=np.where(z>2,4.1+.17*x if style=='Sweep' else 3.6+.07*x,np.where(z<-1,-6.7 if style=='Bob' else -4.9,-2.8))
            return y>threshold
        g.ell(h+[0,.15,-.25],(10.1,9.0,9.4),1,.65,haircut)
        if style=='Sweep':
            g.ell(h+[-2.6,4.2,3.6],(6.7,4.0,4.5),2,.74,lambda x,y,z:y>h[1]+3.8+.30*(x-h[0]))
        else:
            for side in [-1,1]:g.ell(h+[side*8.3,-2.6,-1.1],(2.9,6.7,5.8),2,.4,lambda x,y,z:z<h[2]+4.5)
            g.ell(h+[0,-3.2,-4.3],(9.2,6.6,6),1,.25,lambda x,y,z:z<h[2]+.8)
        rr=shade(g)
        # Select visible hair in true depth order; behind-body pixels remain in the back layer.
        front=(g.z>b.z+.02)&((b.part>0)|(g.lz>head[2]+.1))
        for suffix,sel in [('Front',front),('Back',~front)]:
            rr2=np.where(sel,rr,0).astype(np.uint8);ar['Hair_'+style+'_'+suffix]=colorize(rr2,HAIR['Cocoa']);ar['HairMask_'+style+'_'+suffix]=mask(rr2)
    ar.update(face_layers(b,head,di))
    anchors={'foot':[32,58],'head':list(b.project(head)[:2]),'face':list(b.project(np.array(head)+[0,0,8])[:2]),'neck':list(b.project(np.array(head)+[0,-9,0])[:2]),'torso':list(b.project(chest['p'])[:2]),'waist':list(b.project(waist['p'])[:2])}
    for label,pid in [('right',4),('left',5)]:
        ss=[s for s in parts if s['pid']==pid];anchors[label+'Hand']=list(b.project(ss[-1]['b'])[:2]);anchors[label+'Shoulder']=list(b.project(ss[0]['a'])[:2])
    for label,pid in [('right',6),('left',7)]:
        ss=[s for s in parts if s['pid']==pid];anchors[label+'Foot']=list(b.project(ss[-1]['b'])[:2])
    return ar,anchors,parts
GROUP=lambda name: 'base' if name=='BaseBody' else 'masks' if 'Mask' in name or 'Visibility' in name else 'hair' if name.startswith('Hair_') else 'face' if name.startswith(('Eye_','Face_')) else 'clothing' if name in ['Shirt','Trousers'] else 'shoes' if name=='Shoes' else 'underwear' if name=='Underwear' else 'base'
def composite(ar,skin='Peach',hair='Sweep',haircolor='Cocoa',eyes='Round',eyecolor='Hazel',clothed=True):
    im=Image.new('RGBA',(64,64)); 
    def lay(a):im.alpha_composite(png(a))
    lay(ar['GroundShadow'])
    if hair:lay(colorize(ar['HairMask_'+hair+'_Back'][:,:,0],HAIR[haircolor]))
    lay(colorize(ar['SkinMask'][:,:,0],SKIN[skin]))
    if eyes:
        lay(colorize(ar['FaceMask_Detail'][:,:,0],SKIN[skin]));e=ar['Eye_'+eyes].copy(); c=colorize(ar['EyeMask_'+eyes][:,:,0],EYES[eyecolor]); e[c[:,:,3]>0]=c[c[:,:,3]>0];lay(e)
    lay(ar['Underwear'])
    if clothed:
        for n in ['Trousers','Shirt','Shoes']:lay(ar[n])
    if hair:lay(colorize(ar['HairMask_'+hair+'_Front'][:,:,0],HAIR[haircolor]))
    return im
def main():
    if '--pilot' in sys.argv:
        im=Image.new('RGBA',(64*8,64*2),(225,219,204,255))
        for di in range(8):
            a,_,_=make_frame('Idle',di,0);im.alpha_composite(composite(a),(64*di,0));im.alpha_composite(composite(a,skin='Ebony',hair=None,eyes=None,clothed=False),(di*64,64))
        im.resize((1024,256),Image.Resampling.NEAREST).save(ROOT/'evidence/pilot.png');return
    all_frames={};anchor_data={};pose_data={}; manifest={}
    for mode in MODES:
        print(mode,flush=True);sheets={};anchor_data[mode]={};pose_data[mode]={}
        for di,d in enumerate(D):
            anchor_data[mode][d]=[];pose_data[mode][d]=[]
            for f in range(8):
                ar,anchors,parts=make_frame(mode,di,f);all_frames[mode,d,f]=ar
                anchor_data[mode][d].append(anchors);pose_data[mode][d].append(parts)
                for n,a in ar.items():
                    if n not in sheets:sheets[n]=Image.new('RGBA',(512,512))
                    sheets[n].paste(png(a),(64*f,64*di))
                    if n=='BaseBody' or ('Mask' not in n and 'Visibility' not in n):
                        fp=A/'frames'/n/mode/d/f'{f:02}.png';fp.parent.mkdir(parents=True,exist_ok=True);png(a).save(fp)
        for n,sheet in sheets.items():
            p=A/GROUP(n)/f'{n}_{mode}.png';p.parent.mkdir(parents=True,exist_ok=True);sheet.save(p);manifest.setdefault(n,{})[mode]=str(p.relative_to(A))
    for name,data in [('skin',SKIN),('hair',HAIR),('eye',EYES)]:save_json(A/'palettes'/f'{name}_palettes.json',{'roles':['outline','deep shadow','shadow','base','light','highlight'] if name!='eye' else ['dark','iris','light'],'presets':data,'maskEncoding':'red channel = role index (1 based), alpha=255; transparent 0'})
    save_json(A/'metadata/avatar_manifest.json',{'schemaVersion':1,'archetype':'studio_64','bodyShapes':['studio_64'],'cell':[64,64],'pivot':[32,58],'directions':D,'animations':MODES,'framesPerDirection':8,'layers':manifest,'independentDirections':True})
    save_json(A/'metadata/attachment_points.json',anchor_data);save_json(ROOT/'source/poses.json',pose_data)
    save_json(A/'metadata/animation_metadata.json',{'animations':{k:{'fps':v,'frames':8,'loop':True} for k,v in MODES.items()},'directionRows':D,'frameColumns':list(range(8)),'projection':{'pitchDegrees':math.degrees(math.asin(P)),'yawDegrees':{d:i*45 for i,d in enumerate(D)}}})
    save_json(A/'metadata/layer_order.json',{'default':['GroundShadow','BackHair','BaseBody','Face','Eyes','Underwear','Trousers','Shirt','Outerwear','Shoes','FrontHair','Accessories'],'perFrame':'Hair and garment visibility computed independently using depth tests for each direction and frame. Additional assets may specify orderOverrides[animation][direction][frame].','bodyMasks':['ShirtVisibility','TrousersVisibility','ShoesVisibility','UnderwearVisibility'],'rules':{'rearFaceHidden':['NE','N','NW'],'maskSemantics':'Use visible opaque garment coverage only; do not erase body under hidden geometry.'}})
    # Evidence with nearest-neighbor scaling, eight directions, all frames.
    ep=A/'preview';ep.mkdir(exist_ok=True)
    font=ImageFont.load_default()
    def panel(items,cols,scale=3):
        w=64*scale;h=w+20;out=Image.new('RGB',(w*cols,h*math.ceil(len(items)/cols)),(233,227,211));draw=ImageDraw.Draw(out)
        for i,(label,im) in enumerate(items):
            x=i%cols*w;y=i//cols*h;out.paste(im.resize((w,w),Image.Resampling.NEAREST),(x,y),im.resize((w,w),Image.Resampling.NEAREST));draw.text((x+7,y+w+3),label,fill=(59,55,52),font=font)
        return out
    panel([(d,composite(all_frames['Idle',d,0],hair=None,eyes=None,clothed=False)) for d in D],4).save(ep/'turnaround.png')
    panel([(d,composite(all_frames['Idle',d,0])) for d in D],4).save(ep/'customized_turnaround.png')
    panel([(s,composite(all_frames['Idle','SE',0],skin=s,hair=None,eyes=None,clothed=False)) for s in SKIN],4,4).save(ep/'skin_tones.png')
    ar=all_frames['Idle','SE',0]
    panel([(n,png(ar[n])) for n in ['GroundShadow','Hair_Sweep_Back','BaseBody','Face_Detail','Eye_Round','Underwear','Trousers','Shirt','Shoes','Hair_Sweep_Front']]+[('Composite',composite(ar))],5,3).save(ep/'layer_breakdown.png')
    for mode,fps in MODES.items():
        panel([(d+' '+str(f),composite(all_frames[mode,d,f])) for d in D for f in range(8)],8,2).save(ep/(mode+'_all_frames.png'))
        images=[panel([(d,composite(all_frames[mode,d,f])) for d in D],4,2) for f in range(8)]
        images[0].save(ep/(mode+'.gif'),save_all=True,append_images=images[1:],duration=round(1000/fps),loop=0,disposal=2)
    print('generated',len(all_frames),'pose slots')
if __name__=='__main__':main()
