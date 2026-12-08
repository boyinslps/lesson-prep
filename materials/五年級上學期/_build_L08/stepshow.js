// ===== 步驟圖元件 =====
// 標記：<div class="ss" data-ss data-imgs='[{"src":"..","cap":".."}]' data-video="..mp4">（內部由 StepShow 自己畫）
window.StepShow=(function(){
  var last=null,ov=null,ovImg,ovCnt,ovL,ovR,ovSt=null;
  function vis(el){return el.offsetParent!==null;}
  function ensureOv(){
    if(ov)return;
    ov=document.createElement('div');ov.className='ssov';ov.style.display='none';
    ovImg=document.createElement('img');ovL=document.createElement('button');ovR=document.createElement('button');ovCnt=document.createElement('div');
    ovL.className='l';ovL.textContent='←';ovL.type='button';ovL.setAttribute('aria-label','上一張');
    ovR.className='r';ovR.textContent='→';ovR.type='button';ovR.setAttribute('aria-label','下一張');ovCnt.className='cnt';
    ov.appendChild(ovImg);ov.appendChild(ovL);ov.appendChild(ovR);ov.appendChild(ovCnt);document.body.appendChild(ov);
    ov.onclick=function(){closeOv();};
    ovL.onclick=function(e){e.stopPropagation();if(ovSt)ovSt.go(ovSt.i-1);};
    ovR.onclick=function(e){e.stopPropagation();if(ovSt)ovSt.go(ovSt.i+1);};
  }
  function paintOv(){if(!ovSt)return;var it=ovSt.imgs[ovSt.i];ovImg.src=it.src;ovImg.alt=it.cap||'';ovCnt.textContent='第 '+(ovSt.i+1)+'／'+ovSt.imgs.length+' 張';ovL.disabled=ovSt.i===0;ovR.disabled=ovSt.i===ovSt.imgs.length-1;}
  function openOv(st){ensureOv();ovSt=st;paintOv();ov.style.display='flex';}
  function closeOv(){if(ov){ov.style.display='none';}ovSt=null;}
  function playVideo(src){
    var o=document.createElement('div');o.className='ssov';
    var v=document.createElement('video');v.src=src;v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;
    o.appendChild(v);document.body.appendChild(o);
    function key(e){if(e.key==='Escape')done();}
    function done(){document.removeEventListener('keydown',key);o.remove();}
    o.onclick=done;document.addEventListener('keydown',key);
    var p=v.play();if(p&&p.catch)p.catch(function(){});
  }
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function build(el){
    if(el.__ss)return;
    var imgs;try{imgs=JSON.parse(el.getAttribute('data-imgs')||'[]');}catch(e){imgs=[];}
    if(!imgs.length)return;
    var h='<div class="ss-stage"><img class="ss-img" alt=""><span class="ss-hint">點一下放大</span></div>'+
      '<div class="ss-bar"><button type="button" class="ss-prev">← 上一張</button><span class="ss-count"></span>'+
      '<button type="button" class="ss-next">下一張 →</button>'+
      (el.dataset.video?'<button type="button" class="ss-anim">看動畫</button>':'')+'</div>';
    if(imgs.length>1)h+='<div class="ss-thumbs">'+imgs.map(function(it,k){return '<button type="button" class="ss-th" aria-label="第 '+(k+1)+' 張"><img src="'+esc(it.src)+'" alt="" loading="lazy"><span>'+(k+1)+'</span></button>';}).join('')+'</div>';
    el.innerHTML=h;
    var st={el:el,imgs:imgs,i:0},img=el.querySelector('.ss-img'),cnt=el.querySelector('.ss-count'),
        pv=el.querySelector('.ss-prev'),nx=el.querySelector('.ss-next'),ths=[].slice.call(el.querySelectorAll('.ss-th'));
    st.go=function(i){
      st.i=Math.max(0,Math.min(imgs.length-1,i));var it=imgs[st.i];
      img.src=it.src;img.alt=it.cap||'步驟圖';img.title=it.cap||'';
      cnt.textContent='第 '+(st.i+1)+'／'+imgs.length+' 張';
      ths.forEach(function(t,k){t.classList.toggle('on',k===st.i);});
      pv.disabled=st.i===0;nx.disabled=st.i===imgs.length-1;
      if(ovSt===st)paintOv();
    };
    pv.onclick=function(){last=st;st.go(st.i-1);};
    nx.onclick=function(){last=st;st.go(st.i+1);};
    ths.forEach(function(t,k){t.onclick=function(){last=st;st.go(k);};});
    img.onclick=function(){last=st;openOv(st);};
    var an=el.querySelector('.ss-anim');if(an)an.onclick=function(){playVideo(el.dataset.video);};
    el.addEventListener('pointerdown',function(){last=st;});
    el.__ss=st;st.go(0);
  }
  function init(root){[].forEach.call((root||document).querySelectorAll('[data-ss]'),build);}
  function target(){
    if(last&&vis(last.el))return last;
    var best=null,bd=1e9,mid=innerHeight/2;
    [].forEach.call(document.querySelectorAll('[data-ss]'),function(el){
      if(!el.__ss||!vis(el))return;var r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
      var d=Math.abs((r.top+r.bottom)/2-mid);if(d<bd){bd=d;best=el.__ss;}
    });
    return best;
  }
  document.addEventListener('keydown',function(e){
    if(ov&&ov.style.display!=='none'&&ovSt){
      if(e.key==='Escape')closeOv();
      else if(e.key==='ArrowLeft'){ovSt.go(ovSt.i-1);e.preventDefault();}
      else if(e.key==='ArrowRight'){ovSt.go(ovSt.i+1);e.preventDefault();}
      return;
    }
    var t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT')return;
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    var st=target();if(!st)return;
    st.go(st.i+(e.key==='ArrowRight'?1:-1));e.preventDefault();
  });
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){init();});else init();
  return {init:init};
})();
