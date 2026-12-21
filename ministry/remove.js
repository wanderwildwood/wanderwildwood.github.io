/* The Ministry can be removed. Set from /ministry/bombshell/; applies to every Ministry page in this browser. */
(function(){
  var gone=false;try{gone=localStorage.getItem('ministry-removed')==='1'}catch(e){}
  if(!gone)return;
  document.documentElement.style.visibility='hidden';
  document.addEventListener('DOMContentLoaded',function(){
    document.title='Ministry of Calm (removed)';
    document.body.innerHTML='<main style="max-width:640px;margin:15vh auto;padding:0 20px;font:18px/1.6 Georgia,serif">'+
      '<p style="font-family:ui-monospace,monospace;font-size:14px">Ministry of Calm</p>'+
      '<h1 style="font-family:ui-monospace,monospace;font-weight:400;font-size:30px;line-height:1.2">You have removed the Ministry.</h1>'+
      '<p>It has respected that, and will stay removed in this browser, through every update. Nothing else has changed.</p>'+
      '<p><a href="https://mudita.review/">Read the investigation</a></p>'+
      '<p><button type="button" id="reinstall" style="font:16px ui-monospace,monospace;min-height:44px;padding:10px 18px;cursor:pointer">Reinstall the Ministry</button></p></main>';
    document.getElementById('reinstall').onclick=function(){try{localStorage.removeItem('ministry-removed')}catch(e){}location.reload()};
    document.documentElement.style.visibility='';
  });
})();
/* The turtle pet (/ministry/pet/) grows calmer as you read. This browser remembers which Ministry pages you opened; nothing is sent anywhere. */
(function(){
  try{
    var p=location.pathname.replace(/index\.html$/,'');
    var v=JSON.parse(localStorage.getItem('ministryVisited')||'[]');
    if(!Array.isArray(v))v=[];
    if(v.indexOf(p)<0){v.push(p);localStorage.setItem('ministryVisited',JSON.stringify(v.slice(-100)))}
  }catch(e){}
})();
/* Ministry 2.0: the Department Store shelf. Hidden or removed from /ministry/update/; every page keeps working either way. */
(function(){
  document.addEventListener('DOMContentLoaded',function(){
    try{
      var gone=false,st='';
      try{gone=localStorage.getItem('ministry-removed')==='1';st=localStorage.getItem('ministry-store')||''}catch(e){}
      if(gone||st==='hidden'||st==='removed')return;
      if(/\/ministry\/update\/?(index\.html)?$/.test(location.pathname))return;
      var base=(function(){var s=document.querySelector('script[src$="remove.js"]');return s?s.getAttribute('src').replace(/remove\.js$/,''):'/ministry/'})();
      var css=document.createElement('style');
      css.textContent='#dept-store{position:fixed;right:12px;bottom:12px;z-index:50;max-width:340px;background:#fcd50e;color:#14200f;border:2px solid #14200f;box-shadow:3px 3px 0 #14200f;padding:8px 10px;color-scheme:light;font:12px/1.5 "Departure Mono",ui-monospace,monospace}'+
      '#dept-store b{font-weight:400;display:block;color:#14200f}#dept-store a{color:#1c4000;text-decoration:underline;white-space:nowrap}#dept-store .ds-l{display:flex;flex-wrap:wrap;gap:2px 10px}'+
      '#dept-store .ds-b{margin-top:6px}#dept-store button{font:12px "Departure Mono",ui-monospace,monospace;min-height:32px;padding:4px 10px;margin-right:6px;cursor:pointer;background:#fffbe0;color:#14200f;border:2px solid #14200f}'+
      '@media(max-width:600px){#dept-store{left:0;right:0;bottom:0;max-width:none;border-width:2px 0 0;box-shadow:none;padding:4px 10px;font-size:11px;display:flex;align-items:center;gap:8px}#dept-store b{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#dept-store .ds-l{display:none}#dept-store .ds-b{margin-top:0;white-space:nowrap}#dept-store button{min-height:30px;padding:2px 8px;margin-right:4px}}';
      document.head.appendChild(css);
      var d=[['design-bureau','Design Bureau'],['pm','PM'],['forecast','Forecast'],['museum','Museum'],['pet','Pet'],['ladders','Ladders'],['budget','Budget'],['peace-talks','Peace talks']];
      var n=document.createElement('nav');n.id='dept-store';n.setAttribute('aria-label','Department Store');
      n.innerHTML='<b>Department Store (preinstalled, for your convenience)</b><div class="ds-l">'+d.map(function(x){return '<a href="'+base+x[0]+'/">'+x[1]+'</a>'}).join('')+'</div>'+
        '<div class="ds-b"><button type="button" id="ds-hide">Hide</button><button type="button" id="ds-rm">Remove</button><a href="'+base+'update/">About</a></div>';
      document.body.appendChild(n);
      var pad=document.body.style.paddingBottom;
      function fit(){document.body.style.paddingBottom=window.matchMedia('(max-width:600px)').matches?n.offsetHeight+'px':pad}
      fit();window.addEventListener('resize',fit);
      function done(v){try{localStorage.setItem('ministry-store',v)}catch(e){}n.parentNode&&n.parentNode.removeChild(n);document.body.style.paddingBottom=pad;window.removeEventListener('resize',fit)}
      document.getElementById('ds-hide').onclick=function(){done('hidden')};
      document.getElementById('ds-rm').onclick=function(){done('removed')};
    }catch(e){}
  });
})();
