const {cos:C,sin:S,sqrt,PI,abs,max,min}=Math,T=2*PI
module.exports=function knot(mode,W,phase){
const z=new Float32Array(W*W).fill(-99),buf=Buffer.alloc(W*W*4)
function curve(t){
 let a=.42,x,y,p;
 if(mode===0){x=S(t)+2*S(2*t);y=C(t)-2*C(2*t);p=-1.28*S(3*t);a=-.33}
 if(mode===1){x=2.7*S(t);y=1.75*S(2*t);p=1.45*C(t);a=-.53}
 if(mode===2){x=2.28*C(t);y=2.28*S(t);p=1.25*C(t*3);a=.38}
 a+=.16*S(phase);let r=.32+.32*C(phase);let yr=y*C(r)-p*S(r);
 return [x*C(a)-yr*S(a),x*S(a)+yr*C(a),y*S(r)+p*C(r)]
}
function norm(v){let h=Math.hypot(...v);return v.map(x=>x/h)}
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
const clamp=t=>max(0,min(t,1))
let pts=Array.from({length:180},(_,i)=>curve(i*T/180))
let kk=[[24,9,66],[51,14,159],[100,44,246],[158,104,255],[189,157,255],[226,210,255],[250,251,255]];
let n=mode===0?196:147
for(let i=0;i<n;i++){
 let t=(i+phase*.42)*T/n,b=curve(t),q=curve(t+.001),v=norm(q.map((a,i)=>a-b[i])),u=norm(cross(v,[0,0,1])),w=cross(v,u)
 let ao=0;
 for(let p of pts){let ds=(p[0]-b[0])**2+(p[1]-b[1])**2+(p[2]-b[2])**2; if(p[2]>b[2]+1.0)ao+=1/(ds*ds)}
 let occ=1-.42*clamp(ao/1.2);
 let r=mode===0?.85:.89,th=.052+Math.hypot(...q.map((a,i)=>a-b[i]))*1000*T/n*.44;
 let A=W/8.5, d=Math.ceil((r+.03)*A),cx=W/2+b[0]*A,cy=W/2+b[1]*A
 let k=r*r/(th*th)-1,f=1+k*v[2]*v[2];
 for(let y=max(0,Math.floor(cy-d));y<=min(cy+d,W-1);y++){
 let Y=(y-cy)/A;
 for(let x=max(0,Math.floor(cx-d));x<=min(cx+d,W-1);x++){
 let X=(x-cx)/A,g=X*v[0]+Y*v[1],l=k*v[2]*g,disc=l*l-f*(X*X+Y*Y+k*g*g-r*r);if(disc<0)continue
 let Z=(sqrt(disc)-l)/f,idx=y*W+x;if(b[2]+Z<=z[idx])continue;z[idx]=b[2]+Z;
 let offset=g+Z*v[2],side=abs(offset/th),a=X-offset*v[0],e=Y-offset*v[1],c=Z-offset*v[2],length=sqrt(a*a+e*e+c*c);a/=length;e/=length;c/=length;
 let light=clamp(.48-.19*a-.32*e+.18*c+.10*S(t*3)-.11*b[1])
 let spec=Math.pow(clamp(-a*.34-e*.52+c*.785),16)+.42*Math.pow(clamp(a*.56+e*.6+c*.56),22);
 let bright=clamp(.04+light*.66+spec*.24-.4*side**.7+.09*C(20*c+3*t)) *occ;
 let color=bright*5.99,j=Math.floor(color),weight=color-j
 let rim=clamp(.5-side)*.6
 for(let k=0;k<3;k++)buf[idx*4+k]=Math.min(255,Math.round((1-weight)*kk[j][k]+weight*kk[j+1][k]+rim*(k==0?28:19)))
 buf[4*idx+3]=255;
 }}}
return new Uint8ClampedArray(buf.buffer,buf.byteOffset,buf.byteLength)
}
