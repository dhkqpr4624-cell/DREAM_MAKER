"""Deterministic depth-rasterized garment extension of frozen poses; no master writes."""
from pathlib import Path
import json, math, argparse, hashlib, colorsys, time
import numpy as np
from PIL import Image,ImageDraw
from generate import Raster,neighbors,colorize,png,save_json,lerp,mask,cov,shade,SKIN,HAIR,P,C,X,Y
from outfit_designs import *
ROOT=Path(__file__).resolve().parents[1]; A=ROOT/'assets/avatar'; O=A/'outfits'; EV=ROOT/'evidence/outfits'; M=json.loads((A/'metadata/avatar_manifest.json').read_text()); POSES=json.loads((ROOT/'source/poses.json').read_text()); D=M['directions']; MODES=M['animations']; F=M['framesPerDirection']; CEL=64
LAYERS=['Outfit_Back','LowerBody','Skirt_Front','Torso','FarSleeve','NearSleeve','Coat_Front','Apron','Outfit_Shoes']
FIXED=['5b5260','b5a89d','e9d8af','f1e3c5']
# 6 roles/channel. Fixed 37..40. Deep ink tinted, warm highlights.
def ramp(h):
 a=np.array(list(bytes.fromhex(h)),float); ink=np.array([34,29,40]); light=np.array([247,231,203]);return [''.join(f'{int(np.clip(round(v),0,255)):02x}' for v in ink*(1-t)+a*t) for t in [.28,.54,.78,1]]+[''.join(f'{int(np.clip(round(v),0,255)):02x}' for v in a*(1-t)+light*t) for t in [.26,.49]]
def palette(scheme):return sum([ramp(scheme[k]) for k in CHANNELS],[])+FIXED
def variants(s):
 default=s['colors'];out={'Default':default.copy()}; job=s['occupation']; uniform=s['formality']=='uniform'; protected=job in ('fire service','police','medicine','culinary')
 names=['Slate','Earth','Sage','Berry','Indigo','Stone'] if not protected else ['Standard II','Slate','Navy','Muted','Warm neutral','Cool neutral']
 targets=['617481','987556','74876b','976c80','626d9a','b5a48e'] if not protected else ['71858b','647680','51677c','7c8381','8c8273','9aa9b0']
 for n,t in zip(names,targets):
  rgb=np.array(list(bytes.fromhex(t)),float);v={}
  for k,h in default.items():
   a=np.array(list(bytes.fromhex(h)),float); mix=.56 if k in ('Primary','Secondary','Outerwear') else .18
   if protected and (job in ('fire service','police','culinary') or (job=='medicine' and s['top'] in ('doctor','fdoctor') and k=='Outerwear')):mix=.12 if k in ('Primary','Secondary','Outerwear') else 0
   if uniform and k in ('Accent','Trim'):mix=0
   b=a*(1-mix)+rgb*mix;v[k]=''.join(f'{int(round(x)):02x}' for x in b)
  out[n]=v
 return out
class FastRaster(Raster):
 def capsule(self,a,b,ra,rb,part,bias=0,cut=None):
  # Sample at <2 world pixel intervals with overlapping spheres.
  a=np.asarray(a);b=np.asarray(b);n=max(4,math.ceil(np.linalg.norm(b-a)/1.5)+1)
  for u in np.linspace(0,1,n):
   p=a*(1-u)+b*u;r=ra*(1-u)+rb*u;self.ell(p,[r]*3,part,bias,cut)
 def frustum(self,center,top,bottom,rx0,rx1,ratio,part,phase=0,openfront=False,frontonly=False):
  # Analytic ray against a sloped ellipse; cloth roots fixed, lateral displacement grows toward hem.
  cx,cz=center; sx,sy,d=self.project([cx,top,cz]);rad=rx1+abs(phase)+2; x0=max(0,int(sx-rad));x1=min(64,int(sx+rad+1)); y0=max(0,int(sy-rad));y1=min(64,int(sy+(top-bottom)*C+rad+1));sl=np.s_[y0:y1,x0:x1]
  dx=X[sl]-sx;dy=Y[sl]-sy;ox=dx*self.c-dy*P*self.s;oy=-dy*C;oz=dx*self.s+dy*P*self.c;vx=-C*self.s;vy=P;vz=C*self.c; length=top-bottom;slope=(rx1-rx0)/length; k=phase/length
  xx=ox+k*oy;vx2=vx+k*vy;zz=oz/ratio;vz2=vz/ratio;r0=rx0-slope*oy;rv=-slope*vy
  aa=vx2*vx2+vz2*vz2-rv*rv;bb=xx*vx2+zz*vz2-r0*rv;cc=xx*xx+zz*zz-r0*r0;disc=bb*bb-aa*cc
  tt=(-bb+np.sqrt(np.maximum(disc,0)))/(aa if abs(aa)>1e-8 else 1e-8);tt2=(-bb-np.sqrt(np.maximum(disc,0)))/(aa if abs(aa)>1e-8 else 1e-8)
  def permitted(t):
   yy=oy+t*vy;xx=ox+t*vx;zz=oz+t*vz
   valid=(disc>=0)&(yy<=0)&(yy>=-length)
   if openfront:valid&=~((zz>0)&(np.abs(xx)<(1.6+(-yy)/length*2.0)))
   if frontonly:valid&=zz>0
   return valid
  a=permitted(tt);b=permitted(tt2);t=np.where(a,tt,tt2);lx=ox+t*vx;ly=oy+t*vy;lz=oz+t*vz;depth=d+t+.13;hit=(a|b)&(depth>self.z[sl]);
  # Closed bottom surface where visible from above, never overdrawing nearer limbs.
  nx=lx+k*ly;nz=lz/(ratio*ratio);ny=(rx0-slope*ly)*slope;norm=np.sqrt(nx*nx+nz*nz+ny*ny)+1e-8;light=(-.48*(nx*self.c+nz*self.s)+.72*ny+.50*(nz*self.c-nx*self.s))/norm;roles=np.select([light<-.29,light<.04,light<.48,light<.83],[2,3,4,5],6).astype(np.uint8)
  self.z[sl][hit]=depth[hit];self.part[sl][hit]=part;self.role[sl][hit]=roles[hit];self.lx[sl][hit]=(lx+cx)[hit];self.ly[sl][hit]=(ly+top)[hit];self.lz[sl][hit]=(lz+cz)[hit]
class Slot:
 def __init__(self,m,d,f):
  self.mode=m;self.d=d;self.f=f;self.yaw=math.radians(D.index(d)*45);self.parts=POSES[m][d][f];self.chest=next(p for p in self.parts if p['pid']==2);self.waist=next(p for p in self.parts if p['pid']==3);self.head=next(p for p in self.parts if p['pid']==1);self.arm={pid:[p for p in self.parts if p['pid']==pid] for pid in (4,5)};self.leg={pid:[p for p in self.parts if p['pid']==pid] for pid in (6,7)};self.body=Raster(self.yaw)
  for p in self.parts:self.body.primitive(p)
  h=np.array(self.head['p']);self.body.ell(h+[0,-8,0],(3.45,4.6,3.2),8,.05)
  for side in [-1,1]:self.body.ell(h+[side*8.1,-1.3,-.15],(1.65,2.5,1.65),1,.2)
  self.cache={};self.images={};self.near=4 if self.body.s>=0 else 5
  for name in ['BaseBody','GroundShadow','SkinMask','Face_Detail','Eye_Round','Underwear','Hair_Sweep_Back','Hair_Sweep_Front']:
   path=M['layers'][name][m];im=SHEETS.setdefault(path,Image.open(A/path).convert('RGBA')) if path not in SHEETS else SHEETS[path];self.images[name]=im.crop((f*64,D.index(d)*64,(f+1)*64,(D.index(d)+1)*64))
  assert np.array_equal(self.body.part>0,np.array(self.images['BaseBody'])[:,:,3]>0)
 def phase(self,p):return MOTION[p][list(MODES).index(self.mode)]*math.sin(2*math.pi*self.f/8-1.25)
SHEETS={}
def seg(g,s,u0,u1,e,pid):
 a,b=s['a'],s['b'];ra,rb=s['r'];g.capsule(lerp(a,b,u0),lerp(a,b,u1),ra*(1-u0)+rb*u0+e,ra*(1-u1)+rb*u1+e,pid,s['bias']+.23)
def topgeo(s,slot):
 top=s['top']; length,ease,outer=TOPS[top];g=FastRaster(slot.yaw);c=slot.chest;w=slot.waist;cy=c['p'][1];wy=w['p'][1];crop=top in ['croptee','shorthood','shortcard','shortdenim','shortleather','ftrack','skirtsuit']; bottom=wy+(1.1 if crop else -1.3); loose=top in ('hoodie','shorthood','sweater','wideknit','linen','pajama','fpajama','blouse','bowblouse'); sway=slot.phase('loose') if loose else 0; neckline=cy+(3.1 if top in ('sundress','gown') else 4.7)
 # continuous tapered volume and exact cutouts at neck and waist
 g.primitive(c,ease,lambda x,y,z:(y<neckline+np.abs(x)*.18)&(y>bottom+sway*x/8),part=2)
 g.primitive(w,ease*.65,lambda x,y,z:y>bottom+sway*x/8,part=2)
 if top in ['hoodie','shorthood','rain','hike']:
  g.ell([0,cy+3.0,c['p'][2]-3.9],(6.2,3.8,4.8),2,.24,lambda x,y,z:y<cy+6.0)
 for pid,ss in slot.arm.items():
  if length>0:
   if length<=1:seg(g,ss[0],0,length,ease*.82,pid)
   else:seg(g,ss[0],0,1,ease*.78,pid);seg(g,ss[1],0,length-1,ease*.69,pid)
 return g

def lowergeo(s,slot):
 low=s['lower']; g=FastRaster(slot.yaw);w=slot.waist;wy=w['p'][1]; skirt=low in SKIRTS
 if skirt:
  b,r=SKIRTS[low];profile='pleat' if low=='pleat' else 'long';centre=(w['p'][0],w['p'][2]);phase=slot.phase(profile)
  # Leg-dependent width for the long hem, with progressive sway. Tights/lining preserve coverage at extreme strides.
  g.frustum(centre,wy+2.6,b,7.3,r,.81,10,phase)
  g.primitive(w,.38,lambda x,y,z:y<wy+2.4,part=10)
  if low in ('gown','longskirt'):
   for pid,ss in slot.leg.items():
    for segm in ss[:2]:g.primitive(segm,.24,part=11)
 else:
  ease,length=LOWERS[low];g.primitive(w,ease*.7,lambda x,y,z:y<wy+2.3,part=3)
  for pid,ss in slot.leg.items():
   if length<1:seg(g,ss[0],0,length,ease,pid)
   else:
    seg(g,ss[0],0,1,ease,pid);seg(g,ss[1],0,.78 if low=='wide' else .94,ease*(.76 if low in ('slim','trackslim','tailored') else 1.10 if low=='wide' else .88),pid)
 return g

def shoegeo(s,slot):
 g=FastRaster(slot.yaw);shoe=s['shoe'];e={'sandal':.16,'flat':.27,'slipper':.46,'sneaker':.59,'runner':.65,'loafer':.34,'formal':.36,'sockloafer':.34,'boot':.71,'workboot':.93,'rainboot':.80}[shoe]
 for pid,ss in slot.leg.items():
  foot=ss[-1];g.primitive(foot,e,part=20)
  if shoe in ('boot','workboot','rainboot','sockloafer'):
   amount={'boot':.28,'workboot':.39,'rainboot':.61,'sockloafer':.32}[shoe];seg(g,ss[1],1-amount,1,e*.80,21 if shoe=='sockloafer' else 20)
 return g

def panelgeo(s,slot):
 top=s['top'];g=FastRaster(slot.yaw);w=slot.waist;wy=w['p'][1];c=slot.chest;cy=c['p'][1]
 if top in COATS:
  b,r=COATS[top];g.frustum((w['p'][0],w['p'][2]),wy+3.5,b,8.1,r,.88,30,slot.phase('heavy' if top in ('wool','fwool') else 'coat'),openfront=top!='rain')
 if top in ('vest','apronblouse','chef','artist'):
  # front apron with fixed waist and progressive hem. Shirt/waistcoat remains separate.
  b=12 if top=='apronblouse' else 15 if top=='vest' else 11;g.frustum((0,w['p'][2]+.5),wy+1,b,7.6,8.7,.89,31,slot.phase('apron'),frontonly=True)
 return g

def geom_cached(slot,key,fn):
 if key not in slot.cache:slot.cache[key]=fn()
 return slot.cache[key]
def paint(g,s,kind,slot):
 rr=shade(g); vis=rr>0;role=rr.copy();ch=np.zeros_like(rr);x,y,z=g.lx,g.ly,g.lz;wy=slot.waist['p'][1];cy=slot.chest['p'][1];cz=slot.chest['p'][2];top=s['top'];low=s['lower'];shoe=s['shoe'];fr=z>cz+2.4;side=np.abs(x);interior=vis&(rr>1)
 def setch(m,c,r=None):
  m=m&interior;ch[m]=c
  if r is not None:role[m]=r if np.isscalar(r) else r[m]
 if kind=='top':
  outer=TOPS[top][2];ch[vis]=2 if outer else 0;torso=g.part==2;arms=(g.part==4)|(g.part==5);front=torso&fr
  # Clothing construction: inset under-shirt opening, lapel edge, seams, ribbed cuffs; features in anatomical world coords.
  if top in ('cardigan','shortcard','denim','shortdenim','leather','shortleather','suit','vestsuit','tux','pantsuit','skirtsuit','trench','ftrench','wool','fwool','doctor','fdoctor','vest'):
   wide=np.where(y>cy-2,1.7+np.maximum(0,y-cy+2)*.47,.95)
   opening=front&(side<wide);setch(opening,0);setch(front&(side>=wide)&(side<wide+1.2)&(y>cy-3),4,3)
   if top in ('vestsuit','vest'):setch(front&(side<3.3)&(y<cy+.6),1,4);setch(front&(side<1.1)&(y>cy-3),0,4)
   if top in ('suit','vestsuit','tux','pantsuit','skirtsuit'):
    if top=='tux':setch(front&(np.abs(y-(cy+2))<.65)&(side<2.2),4,2)
    elif top in ('suit','vestsuit'):setch(front&(np.abs(x-slot.phase('tie')*np.clip((cy+3.7-y)/(cy+3.7-wy-2),0,1))<.9)&(y>wy+2)&(y<cy+3.7),3,4)
   setch(front&(side>3.4)&(side<5.7)&(abs(y-(cy-3.3))<.65),4,3)
   # small button tract, on one anatomical side
   setch(front&(x>1)&(x<2.1)&(np.mod(y-wy,3.6)<.9)&(y<cy+1),4,5)
  if top in ('hoodie','shorthood','rain','hike','track','ftrack','puffer','fpuffer','fire','coverall','police'):
   setch(front&(side<.8),4,2);setch(front&(x>2.5)&(x<5.8)&(abs(y-wy-2)<1.1),4,3)
  if top in ('hoodie','shorthood'):setch(front&(side<3.9)&(y<wy+3)&(y>wy+.1),2,3);setch(front&(side>1.1)&(side<2.0)&(y>cy-1)&(y<cy+3.4),3,5)
  if top in ('stripe','pajama','fpajama'):setch((np.mod(y-wy,3.3)<1.05),3,np.maximum(2,role-1))
  if top in ('sweater','wideknit','cardigan','shortcard','wool','fwool'):
   setch((np.mod(x,3.2)<.8)&(rr>=4),ch[0,0] if False else (2 if outer else 0),np.maximum(2,role-1));setch(torso&(y<wy+1.1),4,3)
  if top in ('puffer','fpuffer'):setch((np.mod(y-wy,3.4)<.65),2,2)
  if top in ('track','ftrack','fire'):setch(arms&(np.mod(y-wy,7)<1.6) if top=='fire' else arms&(side>9.3),3,5)
  if top in ('linen','blouse','bowblouse','rolled','chef','scrub','pajama','fpajama','police'):
   setch(front&(side<2.6)&(y>cy+2.3),4,3)
   if top in ('rolled','linen','pajama','fpajama','chef','police'):setch(front&(side<.8)&(y<cy+3),4,3)
   if top=='bowblouse':setch(front&(side<2.4)&(abs(y-cy-1.3)<1.2),3,4)
   if top=='chef':setch(front&(side>1.4)&(side<2.5)&(np.mod(y-wy,3.4)<.85),4,5)
   if top in ('police','scrub'):setch(front&(x>2.9)&(x<5)&(y>cy-1)&(y<cy+1),3,5)
  if top in ('overall','garden','coverall'):
   setch(torso&(y<cy-1.1),1);setch(front&(side>2.4)&(side<4.2)&(y>cy-1),1);setch(front&(side>2.4)&(side<4.2)&(abs(y-cy)<.7),3,5);setch(front&(side<3)&(abs(y-(wy+3.6))<1.0),1,3)
  if top=='sundress':setch(torso&(np.mod(np.floor(x/2)+np.floor(y/2)+np.floor(z/2),7)==0),3,5)
  if top=='gown':setch(torso&(y>cy+1.3),3,4)
  if top in ('apronblouse','artist'):setch(front&(side>2.9)&(side<4.3)&(y>wy+2),2,4)
  if top in ('denim','shortdenim','coverall','police','doctor','fdoctor','hike'):setch(front&(x>3)&(x<5.5)&(abs(y-cy)<.9),4,3)
  if top in ('police','fire'):setch(torso&(y<wy+1.4),4,2)
  # cuffs at distal available arm geometry (based on actual endpoint).
  for pid,ss in slot.arm.items():
   length=TOPS[top][0];segm=ss[0] if length<=1 else ss[1];u=length if length<=1 else length-1;ep=np.array(lerp(segm['a'],segm['b'],u));distance=(x-ep[0])**2+(y-ep[1])**2+(z-ep[2])**2;setch((g.part==pid)&(distance<(segm['r'][1]+TOPS[top][1])**2+1)&(y<ep[1]+.8),4,3)
 elif kind=='lower':
  ch[vis]=1;skirt=low in SKIRTS
  if skirt:
   setch((g.part==11),1,2);setch(y>wy+1.1,4,3);setch(y<SKIRTS[low][0]+1.15,1,2)
   if low in ('pleat','dress','gown','longskirt','midi'):setch((np.mod(np.arctan2(x,z)*4.2,2.2)<.5),1,np.maximum(2,role-1))
   if low=='dress':setch((np.mod(np.floor(x/2)+np.floor(y/2)+np.floor(z/2),7)==0),3,5)
  else:
   setch((g.part==3)&(y>wy+1),4,3)
   if low in ('cargo','straight','chino','rainpants'):setch((side>4.8)&(y>14)&(y<20)&(np.abs(z)>1),1,3);setch((side>5.7)&(np.abs(y-18)<.75),4,3)
   if low in ('track','trackslim'):setch((side>5.6),3,5)
   if top=='fire':setch((np.abs(y-7)<1.2),3,5)
   if top in ('pajama','fpajama'):setch(np.mod(y-wy,3.3)<.9,3,5)
 elif kind=='shoe':
  ch[vis]=5;setch(g.part==21,3,5);setch(y<2.05,4,2)
  if shoe in ('sneaker','runner'):setch((y>=2.05)&(y<3.2),3,5);setch((z>0)&(y>3.2)&(np.mod(z,2.7)<.95),3,5)
  if shoe=='sandal':setch(y>3.4,5,4)
  if shoe in ('boot','workboot','rainboot'):setch((y>5)&(np.mod(y,3.7)<.85),4,3)
 elif kind=='panel':
  ch[vis]=2;setch(g.part==31,2);setch((g.part==31)&(y>wy-.1),4,3)
  if top=='artist':setch((g.part==31)&(np.mod(np.floor(x/2)+np.floor(y/2)*3,11)==0),3,5)
  if top in ('trench','ftrench'):setch((np.abs(y-wy)<1),4,3);setch((side>3)&(side<5)&(np.abs(y-wy+3)<.8)&fr,4,3)
  if top in ('doctor','fdoctor'):setch(fr&(side>3)&(side<6)&(np.abs(y-wy+3.4)<.9),4,3)
  if top=='rain':setch((np.abs(y-wy+3)<.9),3,5)
 # outlines remain their channel; fixed metal buttons on select uniforms/denim.
 out=np.where(vis,ch*6+role,0).astype(np.uint8)
 if kind=='top' and top in ('police','denim','shortdenim','coverall','chef','suit','vestsuit','pantsuit','skirtsuit','tux'):
  fix=interior&(g.part==2)&fr&(x>1)&(x<2.0)&(np.mod(y-wy,4)<.62)&(y<cy+.5);out[fix]=38
 return out

def render(s,slot):
 gs=[('lower',geom_cached(slot,('lower',s['lower']),lambda:lowergeo(s,slot))),('top',geom_cached(slot,('top',s['top']),lambda:topgeo(s,slot))),('panel',geom_cached(slot,('panel',s['top']),lambda:panelgeo(s,slot))),('shoe',geom_cached(slot,('shoe',s['shoe']),lambda:shoegeo(s,slot)))]
 depths=np.stack([g.z for _,g in gs]); ix=depths.argmax(axis=0); depth=depths.max(axis=0); fin={k:np.zeros((64,64),np.uint8) for k in LAYERS}; body=slot.body;valid=depth>-1e4;front=(body.part==0)|(depth>=body.z-.20)
 for i,(kind,g) in enumerate(gs):
  rr=paint(g,s,kind,slot);sel=(ix==i)&valid;back=sel&~front; # only outside-body back pixels need be opaque (occluded behind base); retain for layer inspector.
  fin['Outfit_Back'][back]=rr[back]
  sel&=front
  if kind=='lower':
   name='Skirt_Front' if s['lower'] in SKIRTS else 'LowerBody';fin[name][sel]=rr[sel]
  elif kind=='top':
   for p,n in [(2,'Torso'),(slot.near,'NearSleeve'),(9-slot.near,'FarSleeve')]:m=sel&(g.part==p);fin[n][m]=rr[m]
  elif kind=='panel':
   for p,n in [(30,'Coat_Front'),(31,'Apron')]:m=sel&(g.part==p);fin[n][m]=rr[m]
  else:fin['Outfit_Shoes'][sel]=rr[sel]
 # Underlying body mask: only visible front garment overlap. Prevent underwear showing through cloth (renderer skips legacy wardrobe).
 combined=np.maximum.reduce([fin[n] for n in LAYERS if n!='Outfit_Back']); v=(combined>0)&(body.part>0);return fin,v

def composite(slot,roles,scheme):
 im=Image.new('RGBA',(64,64));pal=palette(scheme);lay=lambda k:im.alpha_composite(slot.images[k]);lay('GroundShadow');lay('Hair_Sweep_Back');im.alpha_composite(png(colorize(roles['Outfit_Back'],pal)));lay('BaseBody');lay('Face_Detail');lay('Eye_Round');lay('Underwear');
 for n in LAYERS[1:]:im.alpha_composite(png(colorize(roles[n],pal)))
 lay('Hair_Sweep_Front');return im

def panel(items,cols=8,scale=2):
 w=64*scale;h=w+19;im=Image.new('RGB',(w*cols,h*math.ceil(len(items)/cols)),(234,229,215));dr=ImageDraw.Draw(im)
 for i,(label,img) in enumerate(items):x=i%cols*w;y=i//cols*h;img=img.resize((w,w),Image.Resampling.NEAREST);im.paste(img,(x,y),img);dr.text((x+4,y+w+2),label,fill=(50,47,51))
 return im

def directory(s):return O/s['category']/(s['id']+'_'+''.join(c for c in s['name'].title() if c.isalnum()))
def make(s,slots):
 start=time.monotonic();folder=directory(s);folder.mkdir(parents=True,exist_ok=True);schemes=variants(s);pal=palette(schemes['Default']);layers={};ims={};metrics={'slots':0,'edge':0,'missingTorso':0,'missingShoes':0,'maxAreaVariation':0,'maxAdjacentDelta':0}; all_counts={}
 for mode in MODES:
  atlas={n:np.zeros((512,512),np.uint8) for n in [*LAYERS,'BodyVisibility']};areas={d:[] for d in D};masks={d:[] for d in D}
  for d in D:
   for f in range(F):
    slot=slots[mode,d,f];rr,v=render(s,slot);x=f*64;y=D.index(d)*64;sl=np.s_[y:y+64,x:x+64];union=np.maximum.reduce(list(rr.values()));metrics['slots']+=1;metrics['edge']+=int(any([union[0].any(),union[-1].any(),union[:,0].any(),union[:,-1].any()]));metrics['missingTorso']+=int(not rr['Torso'].any());metrics['missingShoes']+=int(not rr['Outfit_Shoes'].any());areas[d].append(int((union>0).sum()));masks[d].append(union>0)
    for n,r in rr.items():atlas[n][sl]=r
    atlas['BodyVisibility'][sl]=v.astype(np.uint8);ims[mode,d,f]=composite(slot,rr,schemes['Default'])
  for d,aa in areas.items():metrics['maxAreaVariation']=max(metrics['maxAreaVariation'],(max(aa)-min(aa))/max(aa));metrics['maxAdjacentDelta']=max(metrics['maxAdjacentDelta'],max(np.count_nonzero(masks[d][j]^masks[d][(j+1)%8])/max(1,np.count_nonzero(masks[d][j]|masks[d][(j+1)%8])) for j in range(8)))
  layers[mode]={}
  for n,r in atlas.items():
   if not r.any() and n!='BodyVisibility':continue
   p=folder/f'{n}_{mode}_Index.png';png(mask(r) if n!='BodyVisibility' else cov(r)).save(p);entry={'index':str(p.relative_to(A))}
   if n!='BodyVisibility':q=folder/f'{n}_{mode}.png';png(colorize(r,pal)).save(q);entry['rgba']=str(q.relative_to(A))
   layers[mode][n]=entry
  panel([(d+' '+str(f),ims[mode,d,f]) for d in D for f in range(F)],8,1).save(folder/f'{mode}_Contact.png')
  frames=[panel([(d,ims[mode,d,f]) for d in ['S','SE','E','NE','N','NW','W','SW']],4,1) for f in range(F)];frames[0].save(folder/f'{mode}.gif',save_all=True,append_images=frames[1:],duration=round(1000/MODES[mode]),loop=0,disposal=2)
 panel([(d,ims['Idle',d,0]) for d in D],8,2).save(folder/'Turnaround.png');ims['Idle','SE',0].save(folder/'Thumbnail.png');rr,_=render(s,slots['Idle','SE',0]);panel([(n,composite(slots['Idle','SE',0],rr,v)) for n,v in schemes.items()],7,2).save(folder/'Colours.png')
 meta={**s,'cell':[64,64],'pivot':[32,58],'directions':D,'animations':MODES,'framesPerDirection':F,'schemes':schemes,'defaultScheme':'Default','recolourableChannels':([] if s['occupation'] in ('police','fire service','medicine','culinary') else CHANNELS if s['formality']!='uniform' else ['Primary','Secondary','Outerwear','Footwear']),'layers':layers,'thumbnail':str((folder/'Thumbnail.png').relative_to(A)),'hairCompatibility':'Existing independent depth-split back hair behind garments; foreground hair above garments; hood down. No permanent hair edits.','motionProfiles':MOTION,'attachments':'metadata/attachment_points.json','metrics':metrics}
 save_json(folder/'Outfit.json',meta);save_json(folder/'Source.json',{'design':s,'top':TOPS[s['top']],'lower':LOWERS.get(s['lower'],SKIRTS.get(s['lower'])),'coat':COATS.get(s['top']),'motion':MOTION});print(s['id'],metrics,'secs',round(time.monotonic()-start,1),flush=True);return meta

def main():
 parser=argparse.ArgumentParser();parser.add_argument('--ids',nargs='*');parser.add_argument('--resume',action='store_true');a=parser.parse_args();EV.mkdir(parents=True,exist_ok=True);slots={(m,d,f):Slot(m,d,f) for m in MODES for d in D for f in range(F)};metas=[]
 for id,s in DESIGNS.items():
  if a.ids and id not in a.ids:continue
  q=directory(s)/'Outfit.json';meta=json.loads(q.read_text()) if a.resume and q.exists() else make(s,slots);metas.append(meta);save_json(EV/'progress.json',{'complete':[i for i,x in DESIGNS.items() if (directory(x)/'Outfit.json').exists()]})
 # Assemble catalog from existing completed records, preserves incremental outputs.
 metas=[json.loads((directory(s)/'Outfit.json').read_text()) for s in DESIGNS.values() if (directory(s)/'Outfit.json').exists()];save_json(O/'metadata/outfit_catalogue.json',{'cell':[64,64],'pivot':[32,58],'outfits':metas,'masterManifest':'metadata/avatar_manifest.json'});save_json(O/'palettes/outfit_palettes.json',{'channels':CHANNELS,'roles':['outline','deep shadow','shadow','base','light','highlight'],'fixedRoles':FIXED,'presets':{m['id']:{n:palette(v) for n,v in m['schemes'].items()} for m in metas}});save_json(O/'metadata/outfit_layer_rules.json',{'layers':LAYERS,'back':'Outfit_Back','front':LAYERS[1:],'mask':'BodyVisibility','composition':'back hair, garment back, base visibility mask, underwear if needed, visible garment components, foreground hair','coordinates':'64×64 offset (8,8) in existing 80×80 hair envelope'});save_json(O/'metadata/outfit_motion_profiles.json',MOTION);save_json(O/'metadata/outfit_compatibility.json',{'hair':'all IDs equipable; hood down','categories':'labels only','body':'frozen studio_64','futureHeadwear':'not tested'});p=O/'previews';p.mkdir(exist_ok=True)
 for cat in ['masculine','feminine','unisex']:
  items=[(m['id']+' '+m['name'],Image.open(A/m['thumbnail']).convert('RGBA')) for m in metas if m['category']==cat]
  if items:panel(items,5 if cat!='unisex' else 4,2).save(p/f'{cat}_catalogue.png')
 if metas:panel([(m['id']+' '+m['name'],Image.open(A/m['thumbnail']).convert('RGBA')) for m in metas],8,2).save(p/'Outfit_Catalogue.png')
if __name__=='__main__':main()
