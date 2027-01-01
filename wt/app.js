(()=>{
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
 const on=(sel,fn)=>all(sel).forEach(el=>el.onclick=()=>fn(el))
 const pressed=(els,current)=>all(els).forEach(el=>el.setAttribute('aria-pressed',el===current))
 const posts=window.WT
 const top=()=>window.scrollTo(0,0)
 on('[data-top]',top)
 function menu(open){$('#hamb').setAttribute('aria-expanded',open);$('#menu').classList.toggle('open',open)}
 on('#hamb',b=>menu(b.getAttribute('aria-expanded')!=='true'))
 on('[data-tab]',b=>{pressed('[data-tab]',b);for(const t of all('[data-tab]'))$('#'+t.dataset.tab).hidden=t!==b})
 const filters=all('[data-kind-filter]')
 function choose(b){
  pressed('[data-kind-filter]',b)
  for(const p of all('.showcase .project'))p.hidden=b!==filters[0]&&p.dataset.kind!==b.dataset.kindFilter
 }
 on('[data-kind-filter]',b=>{choose(b);location.hash='group-'+filters.indexOf(b)})
 function fromHash(){if(filters.length)choose(filters[Number(location.hash.split('-')[1])]||filters[0])}
 fromHash();window.addEventListener('hashchange',fromHash)
 function list(el,rows){
  el.replaceChildren()
  if(!rows.length)el.textContent='没有找到相关文章，试试更短的关键词。'
  for(const [t,u,d,c] of rows){
   const a=document.createElement('a');a.href=u;a.className='row'
   a.innerHTML='<time></time><b></b><span></span><svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" aria-hidden="true"><path d="M5 19 19 5M5 5H19V19"/></svg>'
   a.children[0].textContent=d;a.children[1].textContent=t;a.children[2].textContent=c;el.append(a)
  }
 }
 function search(v){
  const keys=v.trim().toLowerCase().split(/\s+/)
  return posts.filter(([t])=>keys.every(k=>t.toLowerCase().includes(k)))
 }
 const dialog=$('#lookup'),q=$('#q'),viewer=$('#viewer')
 q.oninput=()=>{list($('#found'),search(q.value));$('#found').scrollTop=0}
 const open=()=>{menu(false);dialog.showModal();q.oninput();q.focus();q.select()}
 on('#search',open);on('[data-close]',b=>b.closest('dialog').close())
 for(const d of all('dialog'))d.addEventListener('click',e=>{
  if(e.target!==d)return
  const {top,bottom,left,right}=d.getBoundingClientRect()
  if(e.clientY<top||e.clientY>bottom||e.clientX<left||e.clientX>right)d.close()
 })
 if($('#results')){
  const year=$('#year'),cat=$('#cat'),f=$('#filter')
  for(const y of new Set(posts.map(p=>p[2].slice(0,4))))year.add(new Option(y+' 年',y))
  for(const c of new Set(posts.map(p=>p[3])))cat.add(new Option(c,c))
  let page=0
  function draw(){
   const rows=search(f.value).filter(p=>(!cat.value||cat.value===p[3])&&p[2].startsWith(year.value))
   const pages=Math.ceil(rows.length/12)
   $('#n').textContent=rows.length+' 篇文章'
   list($('#results'),rows.slice(page*12,page*12+12))
   $('#page').textContent=(pages?page+1:0)+' / '+pages
   $('#prev').disabled=page===0;$('#next').disabled=page+1>=pages
  }
  for(const el of [f,year,cat])el.oninput=()=>{page=0;draw()}
  on('#reset',()=>{year.value=cat.value=f.value='';page=0;draw()})
  on('#prev,#next',b=>{page+=b.id==='prev'?-1:1;draw();$('.controls').scrollIntoView()})
  draw()
 }
 const thumbs=all('[data-slide]'),cards=all('.screenlist button')
 const slides=thumbs.length?thumbs:cards
 let index=0,sequence=slides
 function zoom(on){
  viewer.classList.toggle('zoom',on)
  $('#zoom').textContent=on?'适应窗口':'放大查看'
  $('.scrollshot').scrollTo(0,0)
 }
 function show(n){
  index=(n+sequence.length)%sequence.length
  const b=sequence[index],im=b.querySelector('img'),project=b.closest('.work')?.querySelector('h2').innerText
  zoom(false)
  $('#full').src=im.src;$('#full').alt=im.alt
  const fraction=(index+1)+' / '+sequence.length
  $('#fullcap').textContent=[fraction,project,im.alt].filter(Boolean).join('　·　')
  all('[data-dir]').forEach(b=>b.hidden=sequence.length===1)
  if(thumbs.length){
   pressed('[data-slide]',b)
   $('#slide').src=im.src;$('#slide').alt=im.alt
   $('#fraction').textContent=fraction;$('#caption').textContent=im.alt
   $('#explain').textContent=b.dataset.note
   const list=$('.thumbs')
   list.scrollLeft=b.offsetLeft-thumbs[0].offsetLeft-list.offsetWidth/2+b.offsetWidth/2
  }
 }
 function view(n,group=slides){
  sequence=group
  show(n)
  viewer.showModal()
 }
 if(viewer){
  if(thumbs.length){
   show(0);on('[data-slide]',b=>show(+b.dataset.slide))
   on('#expand',()=>view(index))
   if(thumbs.length===1)$('.thumbs').hidden=true
  }
  on('[data-open]',b=>{
   const group=[...b.closest('.work').querySelectorAll('.screenlist button')]
   view(Math.max(0,group.indexOf(b)),group)
  })
  on('#showall',()=>view(0))
  on('[data-dir]',b=>show(index+Number(b.dataset.dir)))
  on('#full,#zoom',()=>zoom(!viewer.matches('.zoom')))
  let x=0,y=0
  for(const el of [$('#full'),$('#slide')].filter(Boolean)){
   el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
   el.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)&&!viewer.matches('.zoom'))show(index+(dx<0?1:-1))
   },{passive:true})
  }
 }
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   menu(false)
   if(dialog.open){e.preventDefault();dialog.close()}
   return
  }
  if(e.target.matches('input,select,textarea')||e.altKey||e.metaKey||e.ctrlKey||dialog.open)return
  if(e.key==='/'&&!viewer?.open){e.preventDefault();open()}
  if((viewer?.open||thumbs.length)&&['ArrowLeft','ArrowRight'].includes(e.key))show(index+(e.key==='ArrowLeft'?-1:1))
 })
})()

