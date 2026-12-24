/* ═══ Projektseiten 10/2026 ═══
   Rahmen bleibt die Sprache der Seite (Weiß, Raleway 100 Versal mit Grauverlauf, 9px-Labels).
   Inhalte zeigen die Sprache des jeweiligen Projekts (Georgia: Schwarz, Instrument Serif). */

const chapter=(no,name,extra)=>el('div','cs-chap','<span class="ov-lbl">'+no+' — '+name+'</span>'+(extra||''));
// Bilder und Videos bekommen data-src; geladen wird erst kurz bevor der Abschnitt (Klasse „lz“) ins Bild kommt
function img(src,cls){const i=document.createElement('img');i.dataset.src=src;i.alt='';i.decoding='async';if(cls)i.className=cls;return i;}
function vid(src,cls){const v=document.createElement('video');v.dataset.src=src;v.muted=v.loop=v.playsInline=true;v.preload='none';v.setAttribute('playsinline','');v.setAttribute('muted','');if(cls)v.className=cls;return v;}

/* Verteiler: welches Projekt welche Seite bekommt */
function buildProject(proj,face){
  if(proj.id==='georgia')return buildGeorgiaCase(proj,face);
  if(proj.id==='little-game')return buildEndlessZoom();
  if(proj.id==='dangerous-web')return buildDangerousWeb(proj);
  ovEl.appendChild(contentEl(proj,face));
  ovEl.appendChild(proj.id==='kalender'&&!RM?calendarStage(proj):mediaGrid(proj));
}

/* ── STANDARD: zweispaltiges Raster ────────────────────────────── */
function mediaGrid(proj){
  const grid=el('div','ov-grid'),wide=proj.id!=='grafik'&&proj.id!=='tiktok'&&proj.id!=='kalender';
  proj.media.forEach((m,i)=>{
    const item=el('div','ov-grid-item lz'+(i===0&&wide?' full':''));
    if(m.type==='video'){
      const v=vid(m.src);v.style.aspectRatio=m.ar;item.appendChild(v);
      if(proj.id==='tiktok'&&!isPhone()){v.src=v.dataset.src;delete v.dataset.src;v.autoplay=true;} // TikTok: am Rechner alle gleichzeitig (Wunsch O.), am Handy erst beim Hinscrollen
      if(m.sound)item.appendChild(muteBtn(v));
    }else{
      const p=document.createElement('img');p.width=m.w;p.height=m.h;p.loading='lazy';p.decoding='async'; // Maße vorab: nichts springt beim Laden
      if(m.t){p.srcset=m.t+' 640w, '+m.src+' '+Math.max(m.w,641)+'w';p.sizes='50vw';}
      p.src=m.src;item.appendChild(p);if(m.bg)item.style.background=m.bg;if(m.alt)p.alt=m.alt;
    }
    grid.appendChild(item);
  });
  return grid;
}

/* ── KALENDER: echtes Format, Blätter klappen beim Scrollen nach oben ── */
function calendarStage(proj){
  const pages=proj.media,stage=el('div','kc-stage lz'),st=el('div','kc-sticky'),cal=el('div','kc-cal'),cnt=el('div','kc-count');
  stage.style.height=(100+pages.length*45)+'vh';
  stage.appendChild(st);st.appendChild(cal);st.appendChild(cnt);cal.appendChild(el('div','kc-bind'));
  const els=pages.map((m,i)=>{const pg=el('div','kc-page');pg.style.zIndex=pages.length-i;pg.appendChild(img(m.src));cal.appendChild(pg);return pg;});
  ovScrollFns.push(()=>{
    const p=progressOf(stage)*(pages.length-1);let shown=0;
    els.forEach((pg,i)=>{
      const k=Math.min(1,Math.max(0,p-i));
      pg.style.transform='translateZ('+(-i*0.6)+'px) rotateX('+(k*178)+'deg)'; // im 3D-Raum zählt die Tiefe, nicht der z-index
      if(k<0.5&&!shown)shown=i+1;
    });
    cnt.textContent=String(shown||pages.length).padStart(2,'0')+' / '+String(pages.length).padStart(2,'0');
  });
  return stage;
}

/* ── GEORGIA BAR: Case in Kapiteln ─────────────────────────────── */
function brand(n){return 'assets/images/gb/brand/'+n+'.jpg';}
function gbImg(p){return img('assets/images/gb/'+p);}

// Wand mit driftenden Spalten (für Posts und RA)
function driftWall(items,cols,render,height){
  var wall=el('div','cs-wall lz');wall.style.height=(height||300)+'vh';
  var st=el('div','cs-wall-sticky');st.style.gridTemplateColumns='repeat('+cols+',1fr)';wall.appendChild(st);
  var colEls=[];for(var k=0;k<cols;k++){var ce=el('div','cs-col');st.appendChild(ce);colEls.push(ce);}
  items.forEach(function(it,i){colEls[i%cols].appendChild(render(it,i));});
  var speeds=colEls.map(function(_,i){return 0.55+((i*37)%5)*0.12;});
  ovScrollFns.push(function(){
    var p=progressOf(wall);
    colEls.forEach(function(ce,i){var max=Math.max(0,ce.scrollHeight-ovEl.clientHeight*0.9);ce.style.transform='translateY('+(-max*Math.min(1,p*speeds[i]*1.25))+'px)';});
  });
  return wall;
}

// Objekt mit Vorder- und Rückseite, dreht sich beim Scrollen (Karte)
function objectStage(front,back,ratio,cls,cap){
  var stg=el('div','ob-stage lz '+(cls||''));var sk=el('div','ob-sticky');stg.appendChild(sk);
  var obj=el('div','ob');obj.style.aspectRatio=ratio;
  var f=el('div','ob-face');f.appendChild(gbImg(front));var b=el('div','ob-face ob-back');b.appendChild(gbImg(back));
  var gl=el('div','ob-gloss');var gl2=el('div','ob-gloss');
  f.appendChild(gl);b.appendChild(gl2);
  ['ob-edge ob-r','ob-edge ob-l','ob-edge ob-t','ob-edge ob-bm'].forEach(function(c){obj.appendChild(el('div',c));});
  obj.appendChild(f);obj.appendChild(b);sk.appendChild(obj);
  var sh=el('div','ob-shadow');sk.appendChild(sh);
  if(cap)sk.appendChild(el('div','ob-cap',cap));
  ovScrollFns.push(function(){
    var p=progressOf(stg);var e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
    var ry=-28+e*208, rx=14-e*10, rz=-6+e*8, y=(1-e)*4;
    obj.style.transform='translateY('+y+'vh) rotateX('+rx+'deg) rotateY('+ry+'deg) rotateZ('+rz+'deg)';
    var g=((ry%360)+360)%360;var light=Math.cos(g*Math.PI/180);
    gl.style.background=gl2.style.background='linear-gradient('+(110+ry*.4)+'deg,rgba(255,255,255,0) 30%,rgba(255,255,255,'+(0.10+0.08*Math.abs(light))+') 50%,rgba(255,255,255,0) 70%)';
    sh.style.transform='translateX(-50%) scaleX('+(0.55+0.45*Math.abs(Math.cos(ry*Math.PI/180)))+')';
  });
  return stg;
}

function postcardStage(pairs){
  var stg=el('div','pc-stage lz');var sk=el('div','pc-sticky');stg.appendChild(sk);
  var objs=pairs.map(function(pr,i){
    var o=el('div','ob pc');o.style.aspectRatio='303.3/425.2';
    var f=el('div','ob-face');f.appendChild(gbImg(pr[0]));var b=el('div','ob-face ob-back');b.appendChild(gbImg(pr[1]));
    ['ob-edge ob-r','ob-edge ob-l','ob-edge ob-t','ob-edge ob-bm'].forEach(function(c){o.appendChild(el('div',c));});
    o.appendChild(f);o.appendChild(b);sk.appendChild(o);return o;});
  sk.appendChild(el('div','ob-cap','Postcards — A6, front / back'));
  ovScrollFns.push(function(){
    var p=progressOf(stg);var e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
    objs.forEach(function(o,i){var dir=i?-1:1;
      o.style.transform='translateY('+((i?-1:1)*(1-e)*6)+'vh) rotateX('+(10-e*6)+'deg) rotateY('+(dir*(-18+e*198))+'deg) rotateZ('+(dir*(-5+e*7))+'deg)';});
  });
  return stg;
}
function buildGeorgiaCase(proj,face){
  var weeks={};GB_WEEKS.forEach(function(p){weeks[p.w]=1;});
  var nWeeks=Object.keys(weeks).length;
  var c=contentEl(proj,face,'<div class="cs-stats">'
    +'<div><div class="tt-num" data-n="'+nWeeks+'">0</div><span class="ov-lbl">Weeks</span></div>'
    +'<div><div class="tt-num" data-n="'+GB_WEEKS.length+'">0</div><span class="ov-lbl">Line-up posts</span></div>'
    +'<div><div class="tt-num" data-n="76">0</div><span class="ov-lbl">Story films</span></div>'
    +'<div><div class="tt-num" data-n="39">0</div><span class="ov-lbl">RA events</span></div></div>');
  ovEl.appendChild(c);
  var wrap=el('div','cs-wrap');ovEl.appendChild(wrap);

  // 01 Identität aus den Originaldateien
  wrap.appendChild(chapter('01','Identity'));
  var id=el('div','id-grid lz');
  id.innerHTML='<div class="id-logo"><img data-src="assets/images/gb/id/logo.svg" alt="Georgia symbol"></div>'
    +'<div class="id-full"><img data-src="assets/images/gb/id/fulllogo.jpg" alt="Georgia Bar wordmark"></div>'
    +'<div class="id-coin"><img data-src="assets/images/gb/id/coin.svg" alt="Georgia coin"></div>'
    +'<div class="id-font"><img data-src="assets/images/gb/id/font.png" alt="Typeface"></div>'
    +'<div class="id-sym"><img data-src="'+brand('symbole')+'" alt="Pattern family"></div>'
    +'<div class="id-pal">'+[['#081c1a','Night green'],['#050533','Deep blue'],['#cf330f','Signal red'],['#f2ebe8','Bone']].map(function(c){return '<div style="background:'+c[0]+';color:'+(c[0]==='#f2ebe8'?'#2a2a2a':'#f2ebe8')+'"><span>'+c[1]+'</span><span>'+c[0].toUpperCase()+'</span></div>';}).join('')+'</div>';
  wrap.appendChild(id);
  var gr=el('div','id-grad lz');[1,2,3,4,5,6].forEach(function(n){var d=el('div');d.appendChild(gbImg('id/verlauf_'+n+'.jpg'));gr.appendChild(d);});
  wrap.appendChild(gr);

  // 02 Raum + Lichtwand
  wrap.appendChild(chapter('02','Space'));
  var rm=el('div','rm lz');['raum_01','raum_04','raum_05'].forEach(function(n,i){var f=el('div','rm-'+i);f.appendChild(gbImg('print/'+n+'.jpg'));rm.appendChild(f);});
  wrap.appendChild(rm);
  var lw=el('div','gb-wall lz');var lws=el('div','gb-wall-sticky');lw.appendChild(lws);
  lws.appendChild(vid('assets/images/gb/special/beautyful.mp4'));
  lws.appendChild(el('div','gb-wall-cap','<span>BEAUTYFUL</span><span>Animated light wall above the bar</span>'));
  wrap.appendChild(lw);

  // 03 Karte als Objekt
  wrap.appendChild(chapter('03','Menu','<p class="ov-desc cs-txt">A3, double-sided — cover and full drinks list.</p>'));
  wrap.appendChild(objectStage('karte/karte-1.jpg','karte/karte-2.jpg','1207.56/858.9','ob-karte','Georgia Bar — Menu 2026'));

  // 04 Print: Postkarten, Schild, Plakate, Merch
  wrap.appendChild(chapter('04','Print','<p class="ov-desc cs-txt">Postcards, signage and posters for the room.</p>'));
  wrap.appendChild(postcardStage([['print/pk_tattoo-1.jpg','print/pk_tattoo-2.jpg'],['print/pk_disco-1.jpg','print/pk_disco-2.jpg']]));
  var pr=el('div','pr-grid lz');
  pr.innerHTML='<figure class="pr-a"><img data-src="assets/images/gb/print/schild.jpg" alt=""><figcaption>Lost &amp; Found — poster</figcaption></figure>'
    +'<figure class="pr-b"><img data-src="assets/images/gb/print/schild_varianten.jpg" alt=""><figcaption>Lost &amp; Found — sign 20 × 20 cm</figcaption></figure>'
    +'<figure class="pr-c"><img data-src="assets/images/gb/print/plakat_amowia.jpg" alt=""><figcaption>Party poster</figcaption></figure>'
    +'<figure class="pr-d"><img data-src="assets/images/gb/print/plakat_varianten.jpg" alt=""><figcaption>Lost &amp; Found — material variants</figcaption></figure>';
  wrap.appendChild(pr);
  var mc=el('div','mc lz');['hoodie','caps','shirts','banner'].forEach(function(n){var f=el('div','mc-i mc-'+n);f.appendChild(img(brand(n)));mc.appendChild(f);});
  wrap.appendChild(mc);

  // 05 Wochensystem: Post-Wand, Stories mittendrin
  wrap.appendChild(chapter('05','The weekly system','<p class="ov-desc cs-txt">Every week the line-up becomes feed posts, stories and event flyers — one typographic system (D · M · Y, hour, address line), '+nWeeks+' weeks so far.</p>'));
  var items=[],si=0;GB_WEEKS.slice().reverse().forEach(function(p,i){if(i>0&&i%7===3&&si<GB_STORIES.length)items.push({story:GB_STORIES[si++]});items.push(p);});
  var cols=isPhone()?3:6;
  wrap.appendChild(driftWall(items,cols,function(p){
    var f=el('figure','cs-post'+(p.story?' cs-story':''));
    if(p.story){f.appendChild(vid(p.story));f.appendChild(el('figcaption','','Story <span>9:16</span>'));return f;}
    f.appendChild(img(p.s));
    f.appendChild(el('figcaption','',esc(p.n)+' <span>'+p.w.slice(8,10)+'.'+p.w.slice(5,7)+'</span>'));return f;
  },300));

  // 06 Resident Advisor: alle Flyer auf einmal, Spalten driften
  wrap.appendChild(chapter('06','Resident Advisor','<p class="ov-desc cs-txt">Every night gets its own event page — front and back flyer from the same system.</p>'));
  wrap.appendChild(driftWall(GB_RA,isPhone()?2:4,function(pair){
    var f=el('figure','cs-post ra-pair');
    pair.forEach(function(s){f.appendChild(img(s));});
    f.appendChild(el('figcaption','','Front / back'));return f;
  },260));

  // 07 Art Direction: nur gepostete
  wrap.appendChild(chapter('07','Art direction','<p class="ov-desc cs-txt">Posts without DJs — mood pieces from the room itself.</p>'));
  var art=el('div','cs-art lz');
  GB_ART.forEach(function(s,i){var f=el('div','cs-art-i ov-grid-item cs-a'+(i%5));f.appendChild(img(s));art.appendChild(f);});
  wrap.appendChild(art);

  // 08 Website als echte Aufnahme
  wrap.appendChild(chapter('08','Website','<p class="ov-desc cs-txt">Concept, design and build — <a href="https://www.georgiabar.de" target="_blank" rel="noopener noreferrer" style="color:inherit">georgiabar.de &#8599;</a></p>'));
  var ws=el('div','ws lz');
  ws.innerHTML='<div class="ws-desk"><div class="ws-bar"><i></i><i></i><i></i><span>georgiabar.de</span></div><video data-src="assets/images/gw/web_home.mp4" muted loop playsinline preload="none"></video></div>'
    +'<div class="ws-side"><div class="ws-ph"><video data-src="assets/images/gw/web_mob.mp4" muted loop playsinline preload="none"></video></div></div>'
    +'<div class="ws-art"><div class="ws-bar"><i></i><i></i><i></i><span>georgiabar.de/art</span></div><video data-src="assets/images/gw/web_art.mp4" muted loop playsinline preload="none"></video></div>';
  wrap.appendChild(ws);
}

/* ── DANGEROUS WEBSITE: Platzhalter, bis der Stand da ist ───────── */
function buildDangerousWeb(proj){
  ovEl.appendChild(contentEl(proj));
  ovEl.appendChild(el('div','dg-ph','<span class="ov-lbl">In progress</span><p class="ov-desc">Design and build ongoing. The case follows when the site is live.</p>'));
}

/* ── LITTLE GAME: Endless Zoom. Rad/Finger zoomt, es hört nie auf ── */
function buildEndlessZoom(){
  const list=[].concat(GB_ART,[1,2,3,4,5,6,7,8,9].map(i=>A+'little-game/little-game_0'+i+'.jpg'),GB_WEEKS.slice(-12).map(p=>p.s),
    PROJECTS.filter(p=>p.face==='pairs'||p.face==='slides').map(p=>p.still));
  const g=el('div','lg'),st=el('div','lg-zoom-st'),Z=4,POOL=5;
  g.appendChild(el('div','lg-bar','<span></span><span>Endless zoom</span><span></span>'));g.appendChild(st);ovEl.appendChild(g);
  st.appendChild(el('div','lg-hint on','scroll — it never ends'));
  const pool=Array.from({length:POOL},()=>{const d=el('div','lg-z'),im=new Image();im.alt='';d.appendChild(im);st.appendChild(d);return {d,im,k:null};});
  let t=0,v=0,aid=0,ty=null;
  st.addEventListener('wheel',e=>{e.preventDefault();v+=e.deltaY*0.0016;},{passive:false});
  st.addEventListener('touchstart',e=>{ty=e.touches[0].clientY;},{passive:true});
  st.addEventListener('touchmove',e=>{if(ty==null)return;const y=e.touches[0].clientY;v+=(ty-y)*0.006;ty=y;if(e.cancelable)e.preventDefault();},{passive:false});
  (function loop(){
    aid=requestAnimationFrame(loop);
    t+=v+(RM?0:0.0016);v*=0.9;
    const base=Math.floor(t);
    pool.forEach((p,j)=>{ // größere Zahl = tiefer: das nächste Bild sitzt im Rahmen des aktuellen
      const k=base-1+j,s=Math.pow(Z,t-k);
      if(p.k!==k){p.k=k;p.im.src=list[((k%list.length)+list.length)%list.length];}
      p.d.style.zIndex=10+j;p.d.style.visibility=(s>30||s<0.01)?'hidden':'visible';
      p.d.style.transform='translate(-50%,-50%) scale('+s+')';
    });
  })();
  cleanup=()=>cancelAnimationFrame(aid);
}
