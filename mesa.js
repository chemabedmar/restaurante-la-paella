// Mesa giratoria de arroces — portada
(function(){
  var DISHES=[
    {img:'senyoret',kicker:'Arroz del',name:'Senyoret',desc:'Todo el marisco pelado y limpio sobre un arroz fino y seco. Para disfrutarlo sin mancharse las manos.',chips:['Gamba pelada','Sepia','Fumet de roca'],
      garnish:[['gamba','Gamba roja',-.60,-.34,.30,-18],['sepia','Sepia',.60,-.30,.27,14],['ajo','',.62,.34,.19,-8]]},
    {img:'banda',kicker:'Arroz',name:'A banda',desc:'Arroz marinero cocido en caldo de pescado de roca, con su alioli aparte, como se ha hecho siempre en la costa alicantina.',chips:['Pescado de roca','Ñora','Alioli casero'],
      garnish:[['nora','Ñora',-.60,-.32,.24,-12],['alioli','Alioli',.61,-.28,.26,0],['ajo','',.60,.36,.19,10]]},
    {img:'marisco',kicker:'Paella de',name:'Marisco',desc:'Gamba roja, cigala y mejillón sobre un arroz con todo el sabor del mar. La que pide la mesa entera.',chips:['Gamba roja','Cigala','Mejillón'],
      garnish:[['mejillon','Mejillón',-.61,-.30,.28,-14],['limon','Limón',.60,-.32,.24,18],['gamba','',.63,.34,.26,-30]]},
    {img:'conejo',kicker:'Arroz con',name:'Conejo y caracoles',desc:'El arroz de la montaña alicantina: conejo dorado, caracoles serranos y una rama de romero.',chips:['Conejo','Caracoles','Romero'],
      garnish:[['romero','Romero',-.60,-.32,.28,20],['caracol','Caracol serrano',.60,-.30,.21,-6],['ajo','',.62,.36,.19,8]]},
    {img:'negro',kicker:'Arroz',name:'Negro',desc:'Sepia y su tinta, un arroz intenso y brillante que se termina con una cucharada de alioli.',chips:['Sepia','Tinta de calamar','Alioli'],
      garnish:[['sepia','Sepia',-.60,-.32,.28,-16],['alioli','Alioli',.61,-.28,.25,0],['limon','',.62,.36,.21,24]]}
  ];
  var N=DISHES.length, STEP=Math.PI*2/N;
  var hero=document.getElementById('mg-hero'); if(!hero) return; var stage=document.getElementById('mg-stage'),
      table=document.getElementById('mg-table'), light=document.getElementById('mg-light');
  var reduce=window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var G={}, pos=0, vel=0, target=0, active=-1, dragging=false, raf=0;

  /* --- elementos --- */
  var dishEls=DISHES.map(function(d,k){
    var el=document.createElement('div'); el.className='mg-dish';
    var im=new Image(); im.src='img/mesa/'+d.img+'.webp'; im.alt=d.kicker+' '+d.name; im.draggable=false;
    el.appendChild(im); stage.appendChild(el); el.dataset.k=k; return el;
  });
  var garnEls=[];
  DISHES.forEach(function(d,k){
    d.garnish.forEach(function(g,gi){
      var el=document.createElement('div'); el.className='mg-garnish '+['a','b','c'][gi%3];
      var im=new Image(); im.src='img/mesa/i-'+g[0]+'.webp'; im.alt=''; el.appendChild(im);
      if(g[1]){var s=document.createElement('span'); s.textContent=g[1]; el.appendChild(s);}
      hero.appendChild(el); garnEls.push({el:el,k:k,g:g});
    });
  });
  var dots=document.getElementById('mg-dots');
  DISHES.forEach(function(d,k){
    var b=document.createElement('button'); b.type='button'; b.setAttribute('aria-label',d.kicker+' '+d.name);
    b.addEventListener('click',function(){goTo(k);}); dots.appendChild(b);
  });

  /* --- madera de la mesa --- */
  (function wood(){
    var c=document.getElementById('mg-wood'), x=c.getContext('2d'), S=c.width, R=S/2, P=16, seed=7;
    function rnd(){seed=(seed*16807)%2147483647; return (seed-1)/2147483646;}
    x.translate(R,R);
    for(var i=0;i<P;i++){
      var a0=i/P*Math.PI*2, a1=(i+1)/P*Math.PI*2, mid=(a0+a1)/2;
      x.save(); x.beginPath(); x.moveTo(0,0); x.arc(0,0,R,a0,a1); x.closePath(); x.clip();
      var l=21+rnd()*9, h=14+rnd()*9;
      var gr=x.createRadialGradient(0,0,R*.05,0,0,R);
      gr.addColorStop(0,'hsl('+h+',52%,'+(l+7)+'%)'); gr.addColorStop(1,'hsl('+h+',55%,'+(l-3)+'%)');
      x.fillStyle=gr; x.fillRect(-R,-R,S,S);
      x.rotate(mid);
      for(var j=0;j<90;j++){
        var y=(rnd()-.5)*R*.46, w=rnd()*2.2+.4, dark=rnd()>.35;
        x.strokeStyle=dark?'rgba(30,10,4,'+(.05+rnd()*.16)+')':'rgba(255,190,130,'+(.03+rnd()*.07)+')';
        x.lineWidth=w; x.beginPath(); x.moveTo(0,y);
        var amp=rnd()*7, ph=rnd()*6;
        for(var t=0;t<=R;t+=40){x.lineTo(t,y+Math.sin(t/90+ph)*amp);}
        x.stroke();
      }
      x.restore();
      x.strokeStyle='rgba(18,6,2,.55)'; x.lineWidth=2.5; x.beginPath(); x.moveTo(0,0); x.lineTo(Math.cos(a0)*R,Math.sin(a0)*R); x.stroke();
    }
    x.strokeStyle='rgba(20,7,3,.8)'; x.lineWidth=26; x.beginPath(); x.arc(0,0,R-13,0,7); x.stroke();
    x.strokeStyle='rgba(255,200,140,.16)'; x.lineWidth=3; x.beginPath(); x.arc(0,0,R-28,0,7); x.stroke();
    x.strokeStyle='rgba(18,6,2,.4)'; x.lineWidth=2; x.beginPath(); x.arc(0,0,R*.36,0,7); x.stroke();
  })();

  /* --- geometría --- */
  function layout(){
    var W=hero.clientWidth, H=hero.clientHeight, m=W<=820;
    if(m){ G={m:true,cx:W*.5, cy:Math.max(H+W*.14, 350+W*.92), r:W*.60, phi:-Math.PI/2}; G.d=G.r*1.06; G.R=G.r*1.6; }
    else { var r=Math.min(H*.54, W*.33); G={m:false,cx:W*.69, cy:H*1.02, r:r, phi:-100*Math.PI/180, d:r*1.0, R:r*1.52}; }
    var sz=G.R*2+'px';
    [table,light].forEach(function(e){e.style.width=sz; e.style.height=sz;});
    light.style.transform='translate('+(G.cx-G.R)+'px,'+(G.cy-G.R)+'px)';
    dishEls.forEach(function(e){e.style.width=G.d+'px'; e.style.height=G.d+'px';});
    var fx=G.cx+Math.cos(G.phi)*G.r, fy=G.cy+Math.sin(G.phi)*G.r, k=G.m?.82:1;
    garnEls.forEach(function(o){
      var w=G.d*o.g[4]; o.el.style.width=w+'px';
      o.el.style.transform='translate('+(fx+o.g[2]*k*G.d-w/2)+'px,'+(fy+o.g[3]*G.d-w/2)+'px) rotate('+o.g[5]+'deg)';
    });
    render();
  }
  function wrap(v){v=((v%N)+N)%N; return v>N/2? v-N : v;}
  function render(){
    table.style.transform='translate('+(G.cx-G.R)+'px,'+(G.cy-G.R)+'px) rotate('+(-pos*STEP)+'rad)';
    for(var k=0;k<N;k++){
      var off=wrap(k-pos), a=G.phi+off*STEP, s=1-.2*Math.min(1,Math.abs(off));
      var x=G.cx+Math.cos(a)*G.r-G.d/2, y=G.cy+Math.sin(a)*G.r-G.d/2;
      dishEls[k].style.transform='translate('+x+'px,'+y+'px) rotate('+(off*STEP)+'rad) scale('+s+')';
      dishEls[k].style.zIndex=Math.abs(off)<.5?2:1;
    }
    var near=Math.round(pos), idx=((near%N)+N)%N, settled=Math.abs(pos-near)<.1;
    if(idx!==active){active=idx; setCopy(idx);}
    garnEls.forEach(function(o){o.el.classList.toggle('on', settled && o.k===idx);});
  }

  /* --- texto --- */
  var swap=document.getElementById('mg-swap'), swapT=0, first=true;
  function fill(i){
    var d=DISHES[i];
    document.getElementById('mg-kicker').textContent=d.kicker;
    document.getElementById('mg-name').textContent=d.name;
    document.getElementById('mg-desc').textContent=d.desc;
    var ul=document.getElementById('mg-chips'); ul.textContent='';
    d.chips.forEach(function(c){var li=document.createElement('li'); li.textContent=c; ul.appendChild(li);});
  }
  function setCopy(i){
    document.getElementById('mg-num').textContent=('0'+(i+1)).slice(-2);
    Array.prototype.forEach.call(dots.children,function(b,k){b.setAttribute('aria-current',k===i?'true':'false');});
    if(first||reduce){first=false; fill(i); return;}
    clearTimeout(swapT); swap.classList.add('out');
    swapT=setTimeout(function(){fill(i); swap.classList.remove('out');},200);
  }

  /* --- movimiento --- */
  var last=0;
  function tick(t){
    var dt=Math.min(.04,(t-last)/1000||.016); last=t;
    if(!dragging){
      var acc=(target-pos)*110 - vel*19; vel+=acc*dt; pos+=vel*dt;
      if(Math.abs(target-pos)<.0006 && Math.abs(vel)<.004){pos=target; vel=0; render(); raf=0; return;}
    }
    render(); raf=requestAnimationFrame(tick);
  }
  function wake(){ if(!raf){last=performance.now(); raf=requestAnimationFrame(tick);} }
  function goTo(k){ var cur=Math.round(target); target=cur+wrap(k-cur); settle(); }
  function step(n){ target=Math.round(target)+n; settle(); }
  function settle(){ if(reduce){pos=target; vel=0; render();} else wake(); }

  var pid=null, a0=0, moved=0, lastT=0, downEl=null, sx=0, sy=0;
  function ang(e){var b=hero.getBoundingClientRect(); return Math.atan2(e.clientY-b.top-G.cy, e.clientX-b.left-G.cx);}
  stage.addEventListener('pointerdown',function(e){
    if(e.button) return; pid=e.pointerId; dragging=true; moved=0; vel=0; a0=ang(e); lastT=performance.now();
    sx=e.clientX; sy=e.clientY; downEl=e.target.closest? e.target.closest('.mg-dish') : null;
    stage.setPointerCapture(pid); stage.classList.add('dragging'); wake();
  });
  stage.addEventListener('pointermove',function(e){
    if(!dragging||e.pointerId!==pid) return;
    var a=ang(e), da=a-a0; if(da>Math.PI) da-=Math.PI*2; if(da<-Math.PI) da+=Math.PI*2; a0=a;
    var dp=-da/STEP*1.3, now=performance.now(), dt=Math.max(.008,(now-lastT)/1000); lastT=now;
    pos+=dp; vel=vel*.6+(dp/dt)*.4; moved=Math.max(moved, Math.hypot(e.clientX-sx,e.clientY-sy));
  });
  function up(e){
    if(!dragging||e.pointerId!==pid) return; dragging=false; stage.classList.remove('dragging');
    if(moved<6 && downEl){ target=Math.round(pos); goTo(+downEl.dataset.k); return; }
    if(performance.now()-lastT>120) vel=0;
    var throwTo=pos+Math.max(-1.6,Math.min(1.6,vel*.22));
    target=Math.round(throwTo); settle();
  }
  stage.addEventListener('pointerup',up); stage.addEventListener('pointercancel',up);
  document.getElementById('mg-prev').addEventListener('click',function(){step(-1);});
  document.getElementById('mg-next').addEventListener('click',function(){step(1);});
  window.addEventListener('keydown',function(e){ if(window.scrollY>hero.offsetHeight) return; if(e.key==='ArrowRight') step(1); else if(e.key==='ArrowLeft') step(-1); });
  var wheelLock=0;
  hero.addEventListener('wheel',function(e){
    var d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY, now=Date.now();
    if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)||Math.abs(d)<12||now-wheelLock<420) return; wheelLock=now; step(d>0?1:-1);
  },{passive:true});
  window.addEventListener('resize',layout);
  layout();
})();
