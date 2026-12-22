const $ = selector => document.querySelector(selector)
const titles = [
 ['Lụa','Champagne','Dạ hội','Váy hai dây bằng lụa màu champagne, kết hợp khăn choàng voan thêu tay.'],
 ['Nhung','Ngọc lục','Dạ hội','Nhung xanh thẫm ôm sát eo, điểm họa tiết ánh vàng dọc thân váy.'],
 ['Sườn xám','Ánh kim','Sườn xám','Nền lụa màu champagne tôn lên đường viền và hoa văn ánh kim.'],
 ['Sắc','Ngà','Cổ điển','Sắc ngà tương phản với nơ đen và những đường viền ren mềm mại.'],
 ['Lam','Sương','Dạ hội','Áo corset ôm eo kết hợp chân váy xếp tầng màu xanh khói.'],
 ['Xanh','Băng','Dạ hội','Những nếp vải rủ mềm trải từ thân áo xuống phần chân váy xòe rộng.'],
 ['Ngọc','Men xanh','Sườn xám','Tay bồng ngắn và chân váy phồng tạo dáng tròn trên nền xanh ngọc.'],
 ['Tay áo','Phiêu bồng','Sườn xám','Tay áo voan rủ nhẹ bên thân váy xanh đính họa tiết vàng.'],
 ['Lam','Sương 360°'],['Lụa','Xanh ngọc'],['Gấm','Ngọc lục']
]
const paths={
 heart:'M20.5 5.5C18 3 14 3 12 6 10 3 6 3 3.5 5.5S1 12 4 15L12 22 20 15Q25 10 20.5 5.5Z',
 cube:'M12 2 21 7V17L12 22 3 17V7Z M3 7 12 12 21 7 M12 12V22',
 right:'M3 12H21M14 5 21 12 14 19',left:'M21 12H3M10 5 3 12 10 19',
 screen:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15'
}
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>'
for(const [key,name] of Object.entries({heart:'heart',saved:'heart',screen:'screen',prev:'left',next:'right',exit:'left',open3:'cube'})){
 $('#'+key).insertAdjacentHTML('afterbegin',icon(name))
}
const pad=n=>String(n).padStart(2,'0')
const dialog=$('dialog'), pictures=looks.filter(l=>l.posterUrl)
let controller
let index=0, favorites=[], draw, props, generation=0
try{favorites=JSON.parse(localStorage.girlFavorites||'[]').filter(i=>looks[i])}catch{}
function card(i,large){
 const button=document.createElement('button'),title=titles[i].slice(0,2).join(' ')
 button.setAttribute('aria-label',title)
 const media=looks[i].posterUrl?'<img alt="" src="'+looks[i].posterUrl+'">':icon('cube')+' Xem 3D'
 if(large)button.innerHTML='<span class="thumb">'+media+'</span>'+title
 else{button.className='thumb';button.innerHTML=media}
 button.onclick=()=>{dialog.close();select(i)}
 return button
}
pictures.forEach((_,i)=>$('#strip').append(card(i,false)))
function select(i){
 leave()
 if(!looks[i].posterUrl){view(i);return}
 index=i
 const [name,color,category,desc]=titles[i]
 $('#hero').src=looks[i].posterUrl
 $('#hero').alt=name+' '+color
 $('small').textContent='Mẫu '+pad(i+1)+'   ·   '+category
 $('h1').innerHTML=name+' <i>'+color+'</i>'
 $('p').textContent=desc
 $('#count').innerHTML=pad(i+1)+'<span>/ '+pad(pictures.length)+'</span>'
 updateHeart()
 const strip=$('#strip')
 Array.from(strip.children).forEach((el,j)=>el.setAttribute('aria-current',i===j))
 const thumb=strip.children[i]
 strip.scrollLeft+=thumb.getBoundingClientRect().left-strip.getBoundingClientRect().left-strip.clientWidth/2+thumb.clientWidth/2
}
function updateHeart(){
 const saved=favorites.includes(index)
 $('#heart').setAttribute('aria-pressed',saved)
 $('#heart').setAttribute('aria-label',saved?'Bỏ lưu mẫu':'Lưu mẫu')
}
$('#heart').onclick=()=>{
 favorites=favorites.includes(index)?favorites.filter(i=>i!==index):[index,...favorites]
 try{localStorage.girlFavorites=JSON.stringify(favorites)}catch{}
 updateHeart()
}
function gallery(saved){
 $('h2').textContent=saved?'Đã lưu':'Bộ sưu tập'
 const ids=saved?favorites:looks.map((_,i)=>i)
 $('#grid').replaceChildren(...ids.map(i=>card(i,true)))
 if(!ids.length)$('#grid').textContent='Nhấn biểu tượng trái tim để lưu mẫu bạn thích.'
 dialog.showModal()
}
$('#all').onclick=()=>gallery(false)
$('#saved').onclick=()=>gallery(true)
$('#close').onclick=()=>dialog.close()
$('#next').onclick=()=>select((index+1)%pictures.length)
$('#prev').onclick=()=>select((index+pictures.length-1)%pictures.length)
if(!document.fullscreenEnabled)$('#screen').style.display='none'
$('#screen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function leave(){
 generation++
 document.body.classList.remove('view')
 controller?.abort()
 draw?.(null)
 draw=null
 props=null
}
const controls=Array.from($('#tools').children)
function refresh(){
 controls.forEach((el,i)=>el.setAttribute('aria-pressed',i===3?props.autoRotate:props.targetPose===props.look.presets[i]))
 draw(props)
}
const stop=()=>{if(props){props.autoRotate=false;props.targetPose=null;refresh()}}
// Assemble split assets only when their 3D view is requested.
async function resolveModel(look,signal){
 if(!look.modelParts)return look
 const parts=await Promise.all(look.modelParts.map(async path=>{
  const response=await fetch(path,{signal})
  if(!response.ok)throw Error('Không tải được '+path)
  return response.blob()
 }))
 signal.throwIfAborted()
 const modelUrl=URL.createObjectURL(new Blob(parts,{type:'application/octet-stream'}))
 signal.addEventListener('abort',()=>URL.revokeObjectURL(modelUrl),{once:true})
 return {...look,modelUrl}
}
async function view(i){
 const token=++generation
 document.body.classList.add('view')
 $('#hint').textContent='Đang mở mô hình…'
 controls.forEach(el=>el.disabled=true)
 try{
  controller=new AbortController()
  const signal=controller.signal
  const [engine,model]=await Promise.all([import('./viewer.js'),resolveModel(looks[i],signal)])
  if(signal.aborted)return
  const basic=!document.createElement('canvas').getContext('webgl2')
  const renderer=basic?await (await import('./lite.js')).lite(model,engine.decode,signal):engine.draw
  if(signal.aborted)return
  draw=renderer
  if(token!==generation)return
  props={look:{...model,title:titles[i].slice(0,2).join(' ')},autoRotate:false,poseNonce:0,
    onLoadProgress:()=>{},onUserInteract:stop,onResetView:stop,
    onReady:ready=>{
      if(token!==generation)return
      controls.forEach(el=>el.disabled=!ready)
      $('#hint').textContent=ready?'Kéo để xoay · Cuộn hoặc chụm để thu phóng':'Đang tải mô hình…'
    }}
  refresh()
  if(basic){props.onReady(true);$('#hint').textContent='3D nhẹ · Kéo để xoay · Cuộn hoặc chụm để thu phóng'}
 }catch(error){
  if(token!==generation)return
  console.error(error)
  $('#hint').textContent=location.protocol==='file:'?'Hãy mở qua máy chủ HTTP để xem 3D.':'Không tải được mẫu. Hãy quay lại và thử lại.'
 }
}
controls.forEach((el,i)=>el.onclick=()=>{
 if(i===3)props.autoRotate=!props.autoRotate
 else{props.autoRotate=false;props.targetPose=props.look.presets[i];props.poseNonce++}
 refresh()
})
$('#open3').onclick=()=>view(index)
$('#exit').onclick=$('#home').onclick=leave
document.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(e.key==='Escape')leave()
 if(document.body.classList.contains('view'))return
 if(e.key==='ArrowLeft')$('#prev').click()
 if(e.key==='ArrowRight')$('#next').click()
})
select(0)
