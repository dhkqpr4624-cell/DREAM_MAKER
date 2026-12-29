"""Extended native-pixel geometry renderer adapted from the immutable master rasterizer."""
import math
import numpy as np
Y,X=np.mgrid[:80,:80].astype(np.float32); X+=.5; Y+=.5
P=math.sqrt(.2); C=math.sqrt(.8)
class HairRaster:
    def __init__(self,yaw):
        self.s=math.sin(yaw); self.c=math.cos(yaw); self.z=np.full((80,80),-1e5,np.float32); self.part=np.zeros((80,80),np.uint8);self.role=np.zeros_like(self.part); self.ly=np.zeros_like(X);self.lz=np.zeros_like(X);self.lx=np.zeros_like(X)
    def project(self,p):
        x,y,z=p; wx=z*self.s+x*self.c; wz=z*self.c-x*self.s
        return (40+wx,65.9-y*C+wz*P,wz*C+y*P)
    def ell(self,p,r,part,bias=0,cut=None):
        rx,ry,rz=r; sx,sy,d=self.project(p); rad=max(r)+1
        x0=max(0,int(sx-rad));x1=min(80,int(sx+rad+1));y0=max(0,int(sy-rad));y1=min(80,int(sy+rad+1))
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
        for u in np.linspace(0,1,6):
            point=np.array(a)*(1-u)+np.array(b)*u;r=ra*(1-u)+rb*u
            self.ell(point,[r]*3,part,bias,cut)
    def primitive(self,s,extra=0,cut=None,part=None):
        pid=part or s['pid']
        if s['kind']=='ellipsoid':self.ell(s['p'],[r+extra for r in s['r']],pid,s['bias'],cut)
        else:self.capsule(s['a'],s['b'],s['r'][0]+extra,s['r'][1]+extra,pid,s['bias'],cut)
