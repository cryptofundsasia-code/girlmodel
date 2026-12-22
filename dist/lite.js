// CPU projection for browsers without WebGL 2.
export async function lite(look,decode,signal){
 const response=await fetch(look.modelUrl,{signal})
 if(!response.ok)throw Error()
 const cloud=decode(await response.arrayBuffer())
 const xyz=cloud.getCenters(), rgb=cloud.colors, n=cloud.numSplats
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
 for(let i=0;i<xyz.length;i++){
  const k=i%3
  lo[k]=Math.min(lo[k],xyz[i]);hi[k]=Math.max(hi[k],xyz[i])
 }
 const scale=1.75/Math.max(...hi.map((x,i)=>x-lo[i]))
 for(let i=0;i<xyz.length;i++)xyz[i]=(xyz[i]-(lo[i%3]+hi[i%3])/2)*scale
 const channel=x=>Math.min(255,Math.max(0,(x-128)*1.88+128))|0
 const colors=new Uint32Array(n),links=new Int32Array(n),heads=new Int32Array(2048)
 for(let i=0;i<n;i++)colors[i]=0xff000000|channel(rgb[i*3])|channel(rgb[i*3+1])<<8|channel(rgb[i*3+2])<<16
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.style='width:100%;height:100%;touch-action:none;cursor:grab'
 document.querySelector('#stage').replaceChildren(canvas)
 let pose={...look.defaultView},nonce=0,spin=false,frame,dirty=true,last=0
 function render(time){
  if(signal.aborted)return
  if(spin)pose.yaw+=(time-last)*.017
  last=time
  if(dirty||spin){
   dirty=false
   const ratio=Math.min(1.5,830/canvas.clientHeight,1100/canvas.clientWidth)
   const w=canvas.width=Math.max(1,canvas.clientWidth*ratio|0),h=canvas.height=Math.max(1,canvas.clientHeight*ratio|0)
   const img=ctx.createImageData(w,h),pixels=new Uint32Array(img.data.buffer)
   const a=pose.yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a),f=h*2.16
   const [tx,ty,tz]=pose.target
   heads.fill(-1)
   for(let i=0;i<n;i++){
    if(cloud.alphas[i]<12)continue
    const bin=Math.max(0,Math.min(2047,1024+(xyz[i*3]*s+xyz[i*3+2]*c)*800|0))
    links[i]=heads[bin];heads[bin]=i
   }
   for(let b=0;b<2048;b++)for(let i=heads[b];i!==-1;i=links[i]){
    const x=xyz[i*3]-tx,y=xyz[i*3+1]-ty,z=xyz[i*3+2]-tz
    const d=1/(pose.distance-x*s-z*c)
    const u=w/2+(x*c-z*s)*f*d|0,v=h/2-y*f*d|0
    if(u<1||v<1||u>=w-2||v>=h-2)continue
    const p=v*w+u
    for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
     const q=p+j*w+k
     const weight=cloud.alphas[i]*(j&&k ? .10 : j||k ? .19 : .4)|0
     const old=pixels[q],color=colors[i]
     const rb=(((old&0xff00ff)*(256-weight)+(color&0xff00ff)*weight)>>>8)&0xff00ff
     const g=(((old&0xff00)*(256-weight)+(color&0xff00)*weight)>>>8)&0xff00
     pixels[q]=0xff000000|rb|g
    }
   }
   ctx.putImageData(img,0,0)
  }
  frame=requestAnimationFrame(render)
 }
 const resize=new ResizeObserver(()=>dirty=true)
 resize.observe(canvas)
 signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);resize.disconnect();canvas.remove()})
 const touches=new Map()
 const gap=()=>{const [a,b]=touches.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 function zoom(factor){pose.distance=Math.min(7,Math.max(1.25,pose.distance*factor));dirty=true}
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,e)}
 canvas.onpointerup=canvas.onpointercancel=e=>touches.delete(e.pointerId)
 canvas.onpointermove=e=>{
  const prev=touches.get(e.pointerId)
  if(!prev)return
  const old=touches.size===2?gap():0
  touches.set(e.pointerId,e)
  if(old)zoom(old/Math.max(1,gap()))
  else pose.yaw-=(e.clientX-prev.clientX)*.5
  dirty=true
 }
 frame=requestAnimationFrame(render)
 return props=>{
  if(!props)return
  spin=props.autoRotate
  if(props.poseNonce!==nonce){nonce=props.poseNonce;pose={...props.targetPose};dirty=true}
 }
}
