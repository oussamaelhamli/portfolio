/* ═══ Archiv: frei verschiebbare Fläche. Noch Platzhalter, deshalb ist der Link im Menü versteckt und die Datei wird nicht geladen ═══ */
function openArchive(){
  fill('archive','Archive',function(){ovEl.innerHTML='<div id="arc-wrap"><div id="arc-canvas"></div></div>';});
  var canvas=document.getElementById('arc-canvas');

  // ── Placeholder items ──────────────────────────────────────────
  var items=[
    {type:'image', w:340, h:240, x:120,  y:80,  rot:-2,  label:'Image Placeholder'},
    {type:'image', w:220, h:300, x:520,  y:60,  rot:1.5, label:'Image Placeholder'},
    {type:'video', w:400, h:260, x:900,  y:120, rot:-1,  label:'Video Placeholder'},
    {type:'text',  w:280, h:'auto', x:200, y:380, rot:2,   text:'This is a text card. Notes, thoughts, captions — anything that doesn\'t need its own project.'},
    {type:'image', w:300, h:200, x:680,  y:400, rot:-3,  label:'Image Placeholder'},
    {type:'video', w:320, h:220, x:1100, y:380, rot:1,   label:'Video Placeholder'},
    {type:'image', w:260, h:360, x:1380, y:80,  rot:2,   label:'Image Placeholder'},
    {type:'text',  w:240, h:'auto', x:1000, y:620, rot:-1.5, text:'Another note. Archive items can be anything — sketches, experiments, works in progress.'},
    {type:'image', w:380, h:240, x:400,  y:640, rot:1,   label:'Image Placeholder'},
    {type:'video', w:360, h:240, x:1350, y:440, rot:-2,  label:'Video Placeholder'},
    {type:'image', w:200, h:280, x:80,   y:560, rot:-1,  label:'Image Placeholder'},
    {type:'text',  w:300, h:'auto', x:750, y:180, rot:0.5, text:'Oussama El Hamli — Archive. Collected works, side projects, and explorations.'},
  ];

  items.forEach(function(item){
    var el=document.createElement('div');
    el.className='arc-item arc-'+item.type;
    el.style.cssText='position:absolute;left:'+item.x+'px;top:'+item.y+'px;width:'+item.w+'px;transform:rotate('+item.rot+'deg);transform-origin:center center;';

    if(item.type==='image'){
      el.style.height=item.h+'px';
      el.innerHTML='<div style="width:100%;height:100%;background:#e8e8e8;display:flex;align-items:center;justify-content:center;"><span style="font-family:Raleway,sans-serif;font-size:10px;letter-spacing:.15em;text-transform:uppercase;color:#aaa;">'+item.label+'</span></div>';
    } else if(item.type==='video'){
      el.style.height=item.h+'px';
      el.innerHTML='<div style="width:100%;height:100%;background:#1a1a1a;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;">'
        +'<div style="width:0;height:0;border-style:solid;border-width:12px 0 12px 22px;border-color:transparent transparent transparent rgba(255,255,255,0.4);"></div>'
        +'<span style="font-family:Raleway,sans-serif;font-size:10px;letter-spacing:.15em;text-transform:uppercase;color:rgba(255,255,255,0.35);">'+item.label+'</span>'
        +'</div>';
    } else if(item.type==='text'){
      el.style.cssText+=';padding:24px 28px;background:#fff;box-shadow:0 2px 20px rgba(0,0,0,0.07);border:1px solid #ececec;';
      el.innerHTML='<p style="font-family:Raleway,sans-serif;font-size:13px;line-height:1.85;color:#555;font-weight:300;">'+item.text+'</p>';
    }
    canvas.appendChild(el);
  });

  // ── Pan & Zoom ──────────────────────────────────────────────────
  var tx=-300, ty=-100, scale=1;
  var minScale=0.1, maxScale=4;
  var dragging=false, startX, startY, startTx, startTy;

  function applyTransform(){
    canvas.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';
  }
  applyTransform();

  var wrap=document.getElementById('arc-wrap');

  wrap.addEventListener('wheel',function(e){
    e.preventDefault();
    var rect=wrap.getBoundingClientRect();
    var mx=e.clientX-rect.left;
    var my=e.clientY-rect.top;
    var delta=e.deltaY<0?1.1:0.9;
    var newScale=Math.min(maxScale,Math.max(minScale,scale*delta));
    // zoom toward mouse pointer
    tx=mx-(mx-tx)*(newScale/scale);
    ty=my-(my-ty)*(newScale/scale);
    scale=newScale;
    applyTransform();
  },{passive:false});

  var dragCard=null, dragOffX, dragOffY;

  wrap.addEventListener('mousedown',function(e){
    if(e.button!==0)return;
    var card=e.target.closest('.arc-item');
    if(card){
      // drag card
      dragCard=card;
      var cardX=parseFloat(card.style.left)||0;
      var cardY=parseFloat(card.style.top)||0;
      // mouse position in canvas space
      dragOffX=(e.clientX-tx)/scale - cardX;
      dragOffY=(e.clientY-ty)/scale - cardY;
      card.style.zIndex=999;
      card.style.transition='none';
      wrap.style.cursor='grabbing';
      e.stopPropagation();
    } else {
      // pan board
      dragging=true;
      startX=e.clientX; startY=e.clientY;
      startTx=tx; startTy=ty;
      wrap.style.cursor='grabbing';
    }
  });
  window.addEventListener('mousemove',function(e){
    if(dragCard){
      var newX=(e.clientX-tx)/scale - dragOffX;
      var newY=(e.clientY-ty)/scale - dragOffY;
      dragCard.style.left=newX+'px';
      dragCard.style.top=newY+'px';
    } else if(dragging){
      tx=startTx+(e.clientX-startX);
      ty=startTy+(e.clientY-startY);
      applyTransform();
    }
  });
  window.addEventListener('mouseup',function(){
    if(dragCard){dragCard.style.zIndex='';dragCard=null;}
    if(dragging){dragging=false;}
    wrap.style.cursor='grab';
  });

  // touch support
  var lastTouchDist=null, lastTouchMid=null;
  wrap.addEventListener('touchstart',function(e){
    if(e.touches.length===1){
      dragging=true;
      startX=e.touches[0].clientX; startY=e.touches[0].clientY;
      startTx=tx; startTy=ty;
    } else if(e.touches.length===2){
      dragging=false;
      var dx=e.touches[0].clientX-e.touches[1].clientX;
      var dy=e.touches[0].clientY-e.touches[1].clientY;
      lastTouchDist=Math.sqrt(dx*dx+dy*dy);
      lastTouchMid={x:(e.touches[0].clientX+e.touches[1].clientX)/2,y:(e.touches[0].clientY+e.touches[1].clientY)/2};
    }
  },{passive:true});
  wrap.addEventListener('touchmove',function(e){
    e.preventDefault();
    if(e.touches.length===1&&dragging){
      tx=startTx+(e.touches[0].clientX-startX);
      ty=startTy+(e.touches[0].clientY-startY);
      applyTransform();
    } else if(e.touches.length===2){
      var dx=e.touches[0].clientX-e.touches[1].clientX;
      var dy=e.touches[0].clientY-e.touches[1].clientY;
      var dist=Math.sqrt(dx*dx+dy*dy);
      if(lastTouchDist){
        var delta=dist/lastTouchDist;
        var newScale=Math.min(maxScale,Math.max(minScale,scale*delta));
        var rect=wrap.getBoundingClientRect();
        var mx=lastTouchMid.x-rect.left;
        var my=lastTouchMid.y-rect.top;
        tx=mx-(mx-tx)*(newScale/scale);
        ty=my-(my-ty)*(newScale/scale);
        scale=newScale;
        applyTransform();
      }
      lastTouchDist=dist;
    }
  },{passive:false});
  wrap.addEventListener('touchend',function(){dragging=false;lastTouchDist=null;});
}
