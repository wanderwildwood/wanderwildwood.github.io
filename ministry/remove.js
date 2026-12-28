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
/* The turtle (turtle.js, on every page; at home in /ministry/pet/) grows calmer as you read. This browser remembers
   which Ministry pages you opened and finished; nothing is sent anywhere. */
(function(){
  var src=(document.currentScript||{}).src||'/ministry/remove.js';
  try{
    if(localStorage.getItem('ministry-removed')==='1')return;
    var p=location.pathname.replace(/index\.html$/,'');
    var v=JSON.parse(localStorage.getItem('ministryVisited')||'[]');
    if(!Array.isArray(v))v=[];
    if(v.indexOf(p)<0){v.push(p);localStorage.setItem('ministryVisited',JSON.stringify(v.slice(-100)))}
  }catch(e){}
  var s=document.createElement('script');s.src=src.replace(/remove\.js.*$/,'turtle.js');s.async=false;document.head.appendChild(s);
})();
/* The turtle reads one exhibit a day from 16 December 2026, midnight Eastern, nineteen in all. Lines marked data-turtle
   keep up with it; the text in the page is what shows without scripts. */
(function(){
  var START=Date.UTC(2026,11,16,5),DAY=864e5,N=19,done=Math.floor((Date.now()-START)/DAY);
  if(done<1)return;
  var W='one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  var O='first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth'.split(' ');
  var end=done>=N,d=new Date(START+Math.min(done,N)*DAY),jan=d.getUTCMonth()===0,day=d.getUTCDate();
  var date=day+(jan?' January':' December');
  var T=end?{
    inquiry:'Done. The turtle finished all nineteen exhibits on 4 January.',
    update:'The Ministry was still reading. Fixed on 4 January: the turtle has finished all nineteen exhibits.',
    press:'The turtle has finished all nineteen exhibits (4 January).'
  }:{
    inquiry:'In progress. The turtle has finished '+W[done-1]+' of the nineteen exhibits and is on the '+O[done]+'. It expects to finish on 4 January.',
    update:'The Ministry is still reading. It is on exhibit '+(done+1)+' of 19 ('+date+'). A fix is expected on 4 January.',
    press:'The turtle is on exhibit '+(done+1)+' ('+date+').'
  };
  T.date=day+(jan?' Jan':' Dec');
  function put(){document.querySelectorAll('[data-turtle]').forEach(function(e){var t=T[e.getAttribute('data-turtle')];if(t)e.textContent=t})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',put);else put();
})();
