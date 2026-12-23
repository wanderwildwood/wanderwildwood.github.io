/* Your turtle, on every Ministry page. It carries a level, and the level comes level as you read.
   remove.js loads this file; /ministry/pet/ uses the same sums. Everything stays in this browser:
   which pages you opened and finished, and the turtle's name. Nothing is sent anywhere. */
(function(){
if(window.MinistryTurtle)return;
var A=[
["start/","Don’t start here","The one-breath summary of the whole project."],
["inquiry/","The Turtle Inquiry","Findings, company statements and recommendations."],
["tone/","The Tone Audit","Every sharp word in the thread, counted, with no names."],
["timeline/","The Long Line","A timeline of the app store on a calm phone."],
["quiet/","The Quiet Phone Guide","Seven steps to a quieter Kompakt."],
["journal/v1n4/","Journal 1(4): Does Asking Work?","Forty-eight requests, and what became of them."],
["journal/","Journal 1(1): Where the Friction Lives","Two kinds of owner, one calm phone."],
["journal/v1n2/","Journal 1(2): Asking Twice","When owners asked, and how the company answered."],
["journal/v1n3/","Journal 1(3): Radar, Doors and Certificates","Roadmap record, other phones, certificate and catalogue."],
["white-paper/","White Paper No. 1: A Middle Way","Keeps two questions apart, and sides with nobody."],
["bombshell/","The Thread, Unread","The bombshell: who clicked what in the thread, counted."],
["reply/","The Point-by-Point Reply","The Ministry’s own reply to the bombshell. It mostly agrees."],
["museum/","The Museum of Promises","What was said, and what has arrived, in glass cases."],
["shadow/","The Shadow Report","One watch, weighed against forty-nine forum posts."],
["wiki/","Calmipedia","The turtle spirit level encyclopedia."],
["reading-notes/","The Turtle’s Reading Notes","One note for each exhibit, one exhibit a day."],
["roadmap/","The Ministry’s Own Roadmap","The Ministry’s promises, scored by its own Journal."],
["foi/","Freedom of Information","Requests to the turtle, redacted with lettuce."],
["peace-talks/","The Lettuce Accords","Both owners’ best cases, at one table."],
["treaty/","Treaty of Calm and Reviews","Signed by both Parties. In force on 4 January."],
["design-bureau/","The Design Bureau","Four drawings of a store you can remove, and one rejected."],
["english/","The School of Slow English","No translation. It corrects only the Ministry."],
["length/","The Length Audit","How long everything is, including this."],
["certified/","The Certification","The Ministry inspects itself, and fails attention."],
["manifesto/","The Turtle Manifesto","What standing with the turtle means."],
["card/","The Laminated Card","The Tone Audit’s six steps, pocket-sized."],
["bubble/","The Bubble Arrives","A lost bubble, found at 0.0°."],
["conference/programme/","Conference Programme","Tracks, panels, a poster hall and a lettuce dinner."]];
var ROOT="/ministry/",ENOUGH=7,TILT=15;
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function norm(x){x=x.split("#")[0].split("?")[0].replace(/index\.html$/,"");return x.slice(-1)==="/"?x:x+"/"}
function list(k){var v;try{v=JSON.parse(get(k)||"[]")}catch(e){}return Array.isArray(v)?v.filter(function(x){return typeof x==="string"}).map(norm):[]}
/* Pages opened before the turtle could tell opening from finishing count as finished: it never goes backwards. */
if(get("ministryRead")===null)set("ministryRead",JSON.stringify(list("ministryVisited").filter(function(p){return p!==norm(location.pathname)})));
function state(){
  var seen=list("ministryVisited"),read=list("ministryRead"),ex={};
  try{ex=JSON.parse(get("ministryPetExternal")||"{}")||{}}catch(e){}
  var inv=ex.investigation===true,aud=ex.audit===true,L=Math.min(3,Math.max(0,parseInt(get("ministryPetLettuce"),10)||0));
  var done=0,opened=0;
  A.forEach(function(a){var p=ROOT+a[0];if(read.indexOf(p)>=0)done++;else if(seen.indexOf(p)>=0)opened++});
  var both=inv&&aud,full=both&&done>=ENOUGH;
  var sc=done*5+opened+(inv?25:0)+(aud?25:0)+L*2;
  sc=full?100:Math.min(sc,88);
  return {score:sc,stage:full?3:sc<20?0:sc<45?1:2,angle:TILT*(100-sc)/100,done:done,opened:opened,full:full,both:both,enough:done>=ENOUGH,
    investigation:inv,audit:aud,lettuce:L,name:(get("ministryPetName")||"").slice(0,24).trim(),
    has:function(p){return read.indexOf(ROOT+p)>=0?2:seen.indexOf(ROOT+p)>=0?1:0},
    next:A.filter(function(a){return read.indexOf(ROOT+a[0])<0&&ROOT+a[0]!==norm(location.pathname)})[0]||null};
}
function deg(a){return a.toFixed(1)+"°"}
/* A level seen from the side: the tube turns about the top of the shell, and the bubble goes to the high end. */
function level(x,y,s,a){return '<g transform="translate('+x+' '+y+') rotate('+a.toFixed(2)+') scale('+s+')" stroke="var(--ink,#14200f)" stroke-width="3" stroke-linejoin="round">'+
  '<rect x="-44" y="-25" width="88" height="22" rx="11" fill="var(--paper,#fff)"/><path d="M-13-25v22M13-25v22" fill="none"/>'+
  '<circle cx="'+(-24*a/TILT).toFixed(1)+'" cy="-14" r="6.5" fill="#fcd50e"/></g>'}
window.MinistryTurtle={articles:A,root:ROOT,state:state,deg:deg,level:level,enough:ENOUGH};
var here=norm(location.pathname),PET=ROOT+"pet/";

/* An article is finished when you reach the end of it, after a few seconds on the page. */
function finishing(changed){
  if(!A.some(function(a){return ROOT+a[0]===here})||list("ministryRead").indexOf(here)>=0)return;
  var main=document.querySelector("main")||document.body,secs=0,tick;
  function check(){
    if(!document.hidden)secs++;
    if(secs<8||main.getBoundingClientRect().bottom>innerHeight+160)return;
    clearInterval(tick);
    var r=list("ministryRead"),was=state();if(r.indexOf(here)<0)r.push(here);
    set("ministryRead",JSON.stringify(r.slice(-100)));changed(was,state());
  }
  tick=setInterval(check,1000);
}

function face(s){
  if(s===0)return '<circle cx="99" cy="57" r="2.6" fill="var(--ink,#14200f)" stroke="none"/><path d="M93 49l9-3M92 67c3-3 7-3 10 0"/><path d="M111 43c3 5 1 8-2 8s-5-3-2-8z" fill="#6ab0e8" stroke-width="1.5"/>';
  if(s===1)return '<circle cx="99" cy="58" r="2.6" fill="var(--ink,#14200f)" stroke="none"/><path d="M91 67c4 2 8 2 12 0"/>';
  if(s===2)return '<path d="M95 58q4-4 8 0M90 66c5 6 10 6 15 0"/>';
  return '<path d="M94 58q4 3 8 0M92 67c4 2 7 2 10 0"/><path d="M100 77c4-8 13-9 19-4-1 7-9 12-16 9z" fill="#5da03c" stroke-width="2"/><g fill="var(--ink,#14200f)" stroke="none" font-family="Departure Mono,monospace"><text x="106" y="38" font-size="13">z</text><text x="114" y="28" font-size="10">z</text></g>';
}
function draw(st){return '<svg viewBox="0 0 128 92" aria-hidden="true" fill="none" stroke="var(--ink,#14200f)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+
  '<path d="M14 66l-9 4"/><rect x="26" y="74" width="13" height="11" rx="4" fill="#a8cf86"/><rect x="66" y="74" width="13" height="11" rx="4" fill="#a8cf86"/><circle cx="96" cy="61" r="13" fill="#a8cf86"/>'+
  '<ellipse cx="53" cy="59" rx="41" ry="21" fill="#8ab86a"/><path d="M53 38v42M28 59h50"/>'+face(st.stage)+level(53,38,.8,st.angle)+'</svg>'}
var LOOK=["anxious, and pacing","settling","calm","asleep, with a lettuce"];

function start(){
  if(here===PET){finishing(function(){});return}
  if(get("ministryPetHome")==="1"){finishing(function(){});return}
  var css=document.createElement("style");
  css.textContent='body{padding-bottom:96px}'+
  '#mturtle{position:fixed;right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));z-index:50;font:16px/1.45 Georgia,serif;color:var(--ink,#14200f);display:flex;flex-direction:column;align-items:flex-end;gap:8px;pointer-events:none}'+
  '#mturtle>*{pointer-events:auto}'+
  '#mturtle button{font:14px/1.2 "Departure Mono",ui-monospace,monospace;color:var(--ink,#14200f);background:var(--paper,#fff);border:2px solid var(--ink,#14200f);cursor:pointer;min-height:44px;padding:8px 12px;border-radius:0}'+
  '#mturtle .mt{padding:4px 8px 5px;width:96px;text-align:center}#mturtle .mt svg{display:block;width:100%;height:auto}'+
  '#mturtle button:focus-visible,#mturtle a:focus-visible{outline:3px solid #fcd50e;outline-offset:2px}'+
  '#mturtle .mtc{box-sizing:border-box;width:min(300px,calc(100vw - 20px));max-height:calc(100vh - 130px);overflow:auto;background:var(--paper,#fff);border:2px solid var(--ink,#14200f);padding:12px 14px}'+
  '#mturtle .mtc[hidden]{display:none}#mturtle .mtc p{margin:0 0 10px;font-size:16px;overflow-wrap:anywhere}#mturtle .mtc b{font:400 16px "Departure Mono",ui-monospace,monospace}'+
  '#mturtle .mtc a{color:inherit;display:block;padding:10px 0;text-underline-offset:3px}'+
  '#mturtle .mtc button{width:100%;margin-top:6px}'+
  '#mturtle .mtn{background:#fcd50e;color:#14200f;border:2px solid var(--ink,#14200f);padding:6px 10px;max-width:220px;font-size:15px}#mturtle .mtn:empty{display:none}'+
  '@media print{#mturtle{display:none!important}body{padding-bottom:0}}';
  document.head.appendChild(css);
  var box=document.createElement("aside");box.id="mturtle";box.setAttribute("aria-label","Your turtle");
  box.innerHTML='<div class="mtc" id="mtcard" hidden></div><div class="mtn" role="status"></div><button type="button" class="mt" aria-expanded="false" aria-controls="mtcard"></button>';
  document.body.appendChild(box);
  var card=box.children[0],note=box.children[1],btn=box.children[2],t;
  function el(tag,text,href){var e=document.createElement(tag);e.textContent=text;if(href)e.href=href;return e}
  function render(){
    var st=state(),who=st.name||"Your turtle";
    btn.innerHTML=draw(st)+"<span></span>";btn.lastChild.textContent=deg(st.angle);
    btn.setAttribute("aria-label",who+" is "+LOOK[st.stage]+". Its level reads "+deg(st.angle)+".");
    card.textContent="";
    var p=document.createElement("p");p.appendChild(el("b",who+": "+deg(st.angle)));p.appendChild(document.createElement("br"));
    p.appendChild(document.createTextNode(st.full?"Asleep, and perfectly level. You have read both sides. Please walk softly.":
      "It is "+LOOK[st.stage]+". You have finished "+st.done+(st.done===1?" article":" articles")+". Each one you read to the end brings the level closer to 0.0°."));
    card.appendChild(p);
    if(!st.full){
      if(st.next)card.appendChild(el("a","Read to it: "+st.next[1],ROOT+st.next[0]));
      if(!st.both&&(st.enough||!st.next))card.appendChild(el("a","It would like to hear both sides, too",PET+"#ext"));
    }
    card.appendChild(el("a",st.name?"Visit "+st.name+" at home":"Adopt it, and give it a name",PET));
    var h=el("button","Send it home");h.type="button";
    h.onclick=function(){set("ministryPetHome","1");box.remove();css.remove()};
    card.appendChild(h);
  }
  function open(o){card.hidden=!o;btn.setAttribute("aria-expanded",String(o));if(o)note.textContent=""}
  btn.onclick=function(){open(card.hidden)};
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!card.hidden){open(false);btn.focus()}});
  document.addEventListener("click",function(e){if(!card.hidden&&!box.contains(e.target)&&e.target!==box)open(false)});
  addEventListener("storage",render);addEventListener("pageshow",render);
  render();
  finishing(function(a,b){
    render();if(!card.hidden)return;
    note.textContent=b.full&&!a.full?"0.0°. It has gone to sleep.":a.angle-b.angle>.04?(a.angle-b.angle).toFixed(1)+"° calmer. It heard every word.":"It heard every word.";
    clearTimeout(t);t=setTimeout(function(){note.textContent=""},7000);
  });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
