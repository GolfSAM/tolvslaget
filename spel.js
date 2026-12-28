// Äldre telefoner och paddor saknar de här.
if(typeof structuredClone==="undefined")window.structuredClone=x=>JSON.parse(JSON.stringify(x));
if(![].at)Array.prototype.at=function(i){return this[i<0?this.length+i:i]};
{
// ---------- Läge. Med en kod i adressen är det riktig fest, annars provläge med låtsasgäster.
const ADRESS=window.TOLV_ADRESS||"https://blzibvpdiaesmddxwvwd.supabase.co",NYCKEL="sb_publishable_QIio1pv7N8yyoiqNxtpN_g_g3c7-v1h"; // Får synas. Festkoderna får det aldrig.
const ls={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del:k=>{try{localStorage.removeItem(k)}catch{}}};
const HAR_FEST=typeof FEST!=="undefined",hk=location.hash.slice(1),okkod=k=>/^([a-f0-9]{12}|[a-f0-9]{32})$/.test(k||"");
if(HAR_FEST&&okkod(hk)&&!(okkod(ls.get("tolv.kod"))&&ls.get("tolv.kod").length===32&&hk.length===12&&ls.get("tolv.gast")===hk))ls.set("tolv.kod",hk);
const tv=/^tv[a-f0-9]{12}$/.test(hk);
const kod=tv&&HAR_FEST?hk.slice(2):HAR_FEST&&hk!=="prova"&&okkod(ls.get("tolv.kod"))?ls.get("tolv.kod"):"",demo=!kod,utanKod=demo&&HAR_FEST&&hk!=="prova";
const Q=demo?PROV:FEST;
addEventListener("hashchange",()=>location.reload());

// ---------- Regler: ren funktion. Alla telefoner spelar upp samma händelser och får samma läge.
const G={
 vem:{n:"Vem i rummet?",s:"Rösta på en av er",r:"Tryck på den du tror att flest väljer. Ibland finns ett rätt svar, eftersom någon här har skrivit det själv.",c:"var(--pink)",f:1},
 tal:{n:"0–100",s:"Gissa en udda siffra",r:"Svaret är alltid ett tal mellan 0 och 100. Närmast får mest.",c:"var(--yel)"},
 fore:{n:"Före eller efter?",s:"Hände det innan någon här föddes?",r:"Du får en händelse och en person i rummet. Hände det före eller efter att personen föddes?",c:"var(--blue)"},
 samma:{n:"Samma tanke",s:"Säg samma sak samtidigt, i par",r:"Appen lottar par. När det är er tur räknar telefonen ner och ni säger ert svar högt samtidigt.",c:"var(--ora)",f:1},
 gho:{n:"Granne, husvagn, öde ö",s:"Känner du din partner?",r:"Appen lottar par. Ni får tre namn. Välj vem som blir din granne, vem du tar med på husvagnssemester och vem som hamnar på en öde ö. Gissa sedan hur din partner valde.",c:"var(--mint)"},
 ord:{n:"Ordet på bordet",s:"Förklara så många ord du hinner",r:"Appen lottar par. Den ena förklarar orden utan att säga dem, den andra gissar. Ni har 60 sekunder och byter sedan roller. Ni andra lyssnar efter fusk.",c:"var(--lila)"},
 bild:{n:"Vem är det?",s:"Känn igen den förvridna selfien",r:"En selfie från någon i rummet blir långsamt tydligare. Tryck på rätt namn så fort du vet. Du har bara en gissning.",c:"var(--ice)"}};
const TID=60000,KLAR=24000,VAL=["Granne","Husvagn","Öde ö"];
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fresh=()=>({players:{},order:[],host:null,phase:"lobby",game:null,res:[],used:{},met:{},best:4,promise:null});
const inn=S=>S.game?S.order.filter(p=>S.game.in[p]===true):[];
const kids=S=>inn(S).filter(p=>!S.players[p].adult);
const take=(S,key,pool,n,r,id=x=>x)=>{let l=pool.filter(x=>!S.used[key+id(x)]);if(l.length<n){pool.forEach(x=>delete S.used[key+id(x)]);l=pool}return mix(l,r).slice(0,n)};
// Barn lottas ihop med vuxna. Bland tolv lottningar väljs den där flest får en ny partner.
function lotta(S,P,r){let bast,min=1e9;for(let n=0;n<12;n++){const m=mix(P,r),k=m.filter(p=>!S.players[p].adult),a=m.filter(p=>S.players[p].adult),l=[];
  while(k.length&&a.length)l.push([k.pop(),a.pop()]);const x=[...k,...a];while(x.length>1)l.push(x.splice(0,2));if(x.length)l.at(-1).push(x[0]);
  const v=l.reduce((s,q)=>s+q.reduce((t,p)=>t+q.filter(o=>o!==p).reduce((u,o)=>u+(S.met[p+o]||0),0),0),0);if(v<min){min=v;bast=mix(l,r)}}
 bast.forEach(q=>q.forEach(p=>q.forEach(o=>{if(o!==p)S.met[p+o]=(S.met[p+o]||0)+1})));return bast}
const partner=(g,p)=>{const q=g.pairs.find(q=>q.includes(p));return q&&q[(q.indexOf(p)+1)%q.length]};
const hinder=S=>{const g=S.game,P=inn(S),L=S.players;return g.f&&kids(S).length?`${kids(S).map(p=>L[p].name).join(", ")} är barn. Välj nivån Alla eller låt barnen vila.`:P.length<2?"Minst två måste vara med.":g.key==="fore"&&!P.some(p=>L[p].year)?"Minst en måste ha skrivit sitt födelseår.":g.key==="bild"&&(P.length<3||P.filter(p=>L[p].pic).length<2)?"Minst tre måste vara med, och minst två av dem behöver en selfie. Den läggs till under Ställning, Ändra mina uppgifter.":""};
function build(S,seed){
 const g=S.game,r=rng(seed),P=inn(S);g.i=0;g.ans={};g.pts={};P.forEach(p=>g.pts[p]=0);
 if(g.key==="vem"){
  const facts=mix(P.filter(p=>S.players[p].fact&&!S.used["fakta"+p]),r).slice(0,2).map(p=>({t:S.players[p].fact,who:p}));
  const q=take(S,"vem",g.f?Q.vemF:Q.vem,8,r).map(t=>({t}));
  g.qs=[...q.splice(0,5-facts.length)];facts.forEach((f,k)=>g.qs.splice(1+k*2,0,f));g.spare=q}
 if(g.key==="tal"){const q=take(S,"tal",Q.tal,8,r,x=>x[0]).map(([t,a,x])=>({t,a,x}));g.qs=q.splice(0,5);g.spare=q}
 if(g.key==="fore"){
  const sub=mix(P.filter(p=>S.players[p].year),r),seen={},mk=k=>{const who=sub[k%sub.length],y=S.players[who].year;
   const l=mix(Q.fore.filter(e=>e[1]!==y&&!seen[e[0]]),r),after=r()<.5;
   // Nära födelseåret är svårast. Vidga först när de nära händelserna är slut.
   const ok=e=>!S.used["fore"+e[0]],D=e=>Math.abs(e[1]-y),side=e=>(e[1]>y)===after;
   const e=[[3,1],[3,0],[6,1],[6,0]].map(([d,s])=>l.find(e=>ok(e)&&D(e)<=d&&(!s||side(e)))).find(Boolean)||l.sort((a,b)=>!ok(a)-!ok(b)||D(a)-D(b))[0];
   seen[e[0]]=1;return{t:e[0],y:e[1],who,a:e[1]<y?"före":"efter"}};
  g.qs=[0,1,2,3,4].map(mk);g.spare=[5,6,7].map(mk)}
 if(g.key==="samma"){const pairs=lotta(S,P,r);
  const c=take(S,"samma",g.f?Q.sammaF:Q.samma,pairs.length*2+3,r);
  g.pairs=pairs;g.qs=c.slice(0,pairs.length*2).map((t,k)=>({t,pair:pairs[k%pairs.length]}));g.spare=c.slice(pairs.length*2).map(t=>({t}))}
 if(g.key==="gho"){g.pairs=lotta(S,P,r);const q=take(S,"gho",Q.gho,5,r,x=>x.join()).map(x=>({t:x.join(),tre:x}));g.qs=q.splice(0,3);g.spare=q}
 if(g.key==="ord"){g.pairs=lotta(S,P,r);const n=g.pairs.length*2,per=Math.min(16,Math.floor(Q.ord.length/n)),w=take(S,"ord",Q.ord,n*per,r);
  g.qs=[...Array(n)].map((_,k)=>{const pair=g.pairs[k%g.pairs.length];return{t:"tur"+k,pair,exp:pair[k<g.pairs.length?0:1],w:w.slice(k*per,k*per+per)}});g.spare=[]}
 if(g.key==="bild"){g.qs=mix(P.filter(p=>S.players[p].pic),r).slice(0,6).map((who,k)=>({t:"bild",who,fx:(k+Math.floor(r()*4))%4}));g.spare=[]}
 ny(S);S.phase="play"}
const ny=S=>{const g=S.game;Object.assign(g,{ans:{},tider:{},count3:0,t0:0,w:0,ok:0,sagda:[]});mark(S)};
const mark=S=>{const g=S.game,q=g.qs[g.i];if(["ord","bild"].includes(g.key))return;S.used[q.who&&g.key==="vem"?"fakta"+q.who:g.key+q.t]=1};
const add=(g,p,n)=>{g.got[p]=n;g.pts[p]=Math.min(10,(g.pts[p]||0)+n)};
function reveal(S){
 const g=S.game,q=g.qs[g.i],A=g.ans,ps=Object.keys(A);g.got={};S.phase="reveal";
 if(g.key==="vem"){const c={};ps.forEach(p=>c[A[p]]=(c[A[p]]||0)+1);g.count=c;
  if(q.who){const right=ps.filter(p=>p!==q.who&&A[p]===q.who),oth=ps.filter(p=>p!==q.who);right.forEach(p=>add(g,p,2));g.fooled=oth.length>0&&right.length<oth.length/2;if(g.fooled&&q.who in A)add(g,q.who,2)}
  else{const m=Math.max(0,...Object.values(c));g.top=m>1?Object.keys(c).filter(k=>c[k]===m):[];ps.forEach(p=>g.top.includes(A[p])&&add(g,p,2))}}
 if(g.key==="tal"){const d=[...new Set(ps.map(p=>Math.abs(A[p]-q.a)))].sort((a,b)=>a-b);ps.forEach(p=>{const x=Math.abs(A[p]-q.a);add(g,p,x===0?3:x===d[0]?2:x===d[1]?1:0)})}
 if(g.key==="fore")ps.forEach(p=>A[p]===q.a&&add(g,p,2));
 if(g.key==="gho")ps.forEach(p=>{const o=A[partner(g,p)];if(o)add(g,p,A[p].g.filter((x,i)=>x===o.m[i]).length)});
 if(g.key==="ord")q.pair.forEach(p=>add(g,p,g.ok));
 if(g.key==="bild"){const ratt=ps.filter(p=>A[p]===q.who);ratt.forEach(p=>add(g,p,sek(g,p)<8?3:sek(g,p)<16?2:1));g.fooled=ps.length>0&&ratt.length<ps.length/2;if(g.fooled)add(g,q.who,2)}}
const sek=(g,p)=>g.t0>0&&g.tider[p]?Math.max(0,(g.tider[p]-g.t0)/1000):0;
const svarar=S=>inn(S).filter(p=>!(S.game.key==="bild"&&S.game.qs[S.game.i].who===p));
const full=S=>{if(S.phase!=="play")return;const g=S.game,P=svarar(S);if(!["samma","ord"].includes(g.key)&&P.length&&P.every(p=>p in g.ans))reveal(S)};
const LEDER=new Set("open lvl dbl start show swap count judge next lobby ext del best final reset kick".split(" "));
function step(S,e){
 const g=S.game,k=e.k;
 if(LEDER.has(k)&&!e.led)return S;
 if(k==="reset"){for(const x in S)delete S[x];return Object.assign(S,fresh())}
 if(k==="kick"&&S.phase==="lobby"&&e.p!==S.host){S.order=S.order.filter(p=>p!==e.p);delete S.players[e.p]}
 if(k==="join"){if(!S.players[e.p])S.order.push(e.p);S.players[e.p]={...e.d};if(e.led)S.host=e.p}
 if(k==="open"&&S.phase==="lobby"){S.game={key:e.g,f:0,in:{}};S.phase="ask"}
 if(k==="lvl"&&S.phase==="ask")g.f=e.f;
 if(k==="dbl"&&S.phase==="ask")g.dbl=e.v;
 if(k==="opt"&&g&&S.players[e.p]&&!(g.pairs&&S.phase!=="ask")){g.in[e.p]=e.v;if(e.v&&g.pts)g.pts[e.p]??=0;full(S)}
 if(k==="start"&&S.phase==="ask"&&!hinder(S)){build(S,e.seed);g.t0=g.key==="bild"?e.at||-1:0}
 if(k==="ans"&&S.phase==="play"&&e.i===g.i&&g.in[e.p]&&!(e.p in g.ans)&&svarar(S).includes(e.p)){g.ans[e.p]=e.v;g.tider[e.p]=e.at;full(S)}
 if(k==="show"&&S.phase==="play"&&e.i===g.i&&g.key!=="samma")reveal(S);
 if(S.phase==="play"&&g.key==="ord"&&e.i===g.i){const q=g.qs[g.i],far=e.p===q.exp||e.led;
  if(k==="go"&&far&&g.t0<=0)g.t0=e.at||-1;
  if(k==="word"&&e.p===q.exp&&e.n===g.w&&g.t0&&(!e.at||g.t0<0||e.at<g.t0+TID+2500)){const w=q.w[g.w++];S.used["ord"+w]=1;g.sagda.push([w,e.v]);if(e.v)g.ok++;if(g.w>=q.w.length)reveal(S)}
  if(k==="end"&&far&&g.t0)reveal(S)}
 if(k==="swap"&&S.phase==="play"&&e.i===g.i&&g.spare.length){g.qs[g.i]={...(g.qs[g.i].pair?g.qs[g.i]:{}),...g.spare.shift()};ny(S)}
 if(k==="count"&&S.phase==="play"&&e.i===g.i)g.count3=e.at||1;
 if(k==="judge"&&S.phase==="play"&&e.i===g.i){g.got={};g.same=e.v;if(e.v)g.qs[g.i].pair.forEach(p=>add(g,p,5));S.phase="reveal"}
 if(k==="next"&&S.phase==="reveal"&&e.i===g.i){if(g.i+1<g.qs.length){g.i++;ny(S);if(g.key==="bild")g.t0=e.at||-1;S.phase="play"}else{if(g.dbl)for(const p in g.pts)g.pts[p]*=2;S.res.push({id:e.id,n:G[g.key].n,pts:g.pts,fin:g.dbl?1:0});S.phase="done"}}
 if(k==="lobby"){S.phase="lobby";S.game=null}
 if(k==="ext"){const o=S.res.find(r=>r.id===e.id);if(o)Object.assign(o,{n:e.n,pts:e.pts});else S.res.push({id:e.id,n:e.n,pts:e.pts,ext:1})}
 if(k==="del")S.res=S.res.filter(r=>r.id!==e.id);
 if(k==="best")S.best=e.v;
 if(k==="final"&&S.phase==="lobby"){S.phase="final";S.promise=null}
 if(k==="promise"&&S.phase==="final")S.promise={by:e.p,to:e.to,t:e.t};
 return S}
const table=S=>{const t=S.order.map(p=>({p,v:[...S.res.filter(r=>!r.fin).map(r=>r.pts[p]||0).sort((a,b)=>b-a).slice(0,S.best),...S.res.filter(r=>r.fin).map(r=>r.pts[p]||0)].reduce((a,b)=>a+b,0)})).sort((a,b)=>b.v-a.v);t.forEach((x,i)=>x.pl=i&&t[i-1].v===x.v?t[i-1].pl:i+1);return t};

// ---------- Sändning. Provläget sparar i mobilen. På festen går allt via databasen, som bestämmer ordningen.
const uid=()=>Math.random().toString(36).slice(2,9)+Math.random().toString(36).slice(2,6);
let me=ls.get(demo?"tolv.prov.me":"tolv.me")||uid();if(tv)me="tv";const spara=()=>tv||ls.set(demo?"tolv.prov.me":"tolv.me",me);spara();
let log=demo?ls.get("tolv.prov")||[]:[],bas=log.reduce(step,fresh()),S=bas,vantar=[],sedan=0,led=demo,gast="",klar=demo,fel="",skev=0,bastRtt=1e9,igang=0,timer;
const nu=()=>Date.now()+skev;
const raknaOm=()=>{S=vantar.length?vantar.reduce(step,structuredClone(bas)):bas};
function send(e){
 if(demo){e={...e,led:!/^bot/.test(e.p||""),at:Date.now()};if(e.k==="reset")log=[];log.push(e);ls.set("tolv.prov",log);step(S,e);draw();bots();return}
 vantar.push({...e,eid:uid(),led});raknaOm();draw();synk()}
async function synk(){
 if(demo||igang)return;igang=1;clearTimeout(timer);const mina=vantar.slice(0,40),t0=Date.now(),av=new AbortController(),stopp=setTimeout(()=>av.abort(),8000);let vila=900;
 try{
  const r=await fetch(ADRESS+"/rest/v1/rpc/tolvslaget_synk",{method:"POST",signal:av.signal,headers:{apikey:NYCKEL,"Content-Type":"application/json"},body:JSON.stringify({p_kod:kod,p_sedan:sedan,p_nya:mina.map(({led,...e})=>e)})});
  const j=await r.json();if(!r.ok)throw Error(j.message||r.status);
  const rtt=Date.now()-t0;if(rtt<=bastRtt){bastRtt=rtt;skev=j.nu-(t0+Date.now())/2}else bastRtt+=5;led=j.led;if(j.gast){gast=j.gast;ls.set("tolv.gast",gast)}
  const sant=new Set(mina.map(e=>e.eid));vantar=vantar.filter(e=>!sant.has(e.eid));
  if(j.nya.length){bas=structuredClone(bas);j.nya.forEach(e=>{step(bas,e);sedan=e.nr})}
  const forsta=!klar;klar=true;const hade=fel;fel="";if(j.nya.length||mina.length||forsta||hade){raknaOm();draw()}
  if(vantar.length)vila=0;
 }catch(e){vila=2000;const f=/FEL_KOD/.test(e.message)?"Länken gäller inte. Be om en ny av den som leder.":"Ingen kontakt. Försöker igen.";if(f!==fel){fel=f;draw()}}
 clearTimeout(stopp);igang=0;timer=setTimeout(synk,document.hidden?8000:vila)}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)synk()});addEventListener("online",synk);

// ---------- Låtsasgäster
const B=[["Anna",1,1988,"Har vunnit en tävling i kräftätning"],["Erik",1,1986,"Har fastnat i en hiss i fyra timmar"],["Lotta",1,1992,"Kan spela dragspel"],["Johan",1,1990,"Har aldrig sett Star Wars"],["Nils",0,2018,"Har ätit en myra med flit"]].map((b,i)=>({id:"bot"+i,d:{name:b[0],adult:!!b[1],year:b[2],fact:b[3]}}));
// Ritade ansikten, så att Vem är det? går att prova.
const ansikte=n=>{const c=document.createElement("canvas"),x=c.getContext("2d");c.width=c.height=240;const o=(f,X,Y,a,b)=>{x.fillStyle=f;x.beginPath();x.ellipse(X,Y,a,b,0,0,7);x.fill()};
 x.fillStyle=["#8fd3f4","#ffd23f","#ff9ec0","#8fe0c0","#ff8f55"][n];x.fillRect(0,0,240,240);const h=["#6b3a1e","#2b1a14","#e8b64c","#a33b1b","#4a2a18"][n],sk=["#f3c9a5","#e0a981","#f7d8bd","#c98d63","#f3c9a5"][n];
 if(n%2===0)o(h,120,130,88,100);else o(h,120,92,78,66);o(n%2?"#3b0a1e":"#c4122f",120,262,96,62);o(sk,120,128,62,76);o(h,120,66,64,[26,20,30,14,28][n]);[92,148].forEach(X=>{o("#fff",X,118,14,10);o("#3b0a1e",X,118,6,7)});
 if(n===1||n===3)o(h,120,186,40,20);if(n===1){x.strokeStyle="#3b0a1e";x.lineWidth=5;[92,148].forEach(X=>{x.beginPath();x.arc(X,118,20,0,7);x.stroke()})}o(sk,120,142,9,14);x.strokeStyle="#8a1c2c";x.lineWidth=7;x.lineCap="round";x.beginPath();x.arc(120,152,24,.4,2.7);x.stroke();return c.toDataURL("image/jpeg",.8)};
const busy={};
const later=(key,ms,f)=>{if(busy[key])return;busy[key]=1;setTimeout(()=>{delete busy[key];f()},ms)};
function bots(){if(!demo)return;const g=S.game;
 B.forEach((b,n)=>{if(!S.players[b.id])return;const p=b.id,w=700+Math.random()*2600;
  if(S.phase==="ask"&&!(p in g.in))later("o"+p,w,()=>S.phase==="ask"&&S.game&&!(p in S.game.in)&&send({k:"opt",p,v:!!b.d.adult||!S.game.f}));
  if(S.phase==="play"&&g.key==="ord"&&g.qs[g.i].exp===p){const i=g.i;if(!g.t0)later("g"+i,2500,()=>S.phase==="play"&&S.game?.i===i&&send({k:"go",p,i}));else later("w"+i+"_"+g.w,3500+Math.random()*3000,()=>{const h=S.game;if(S.phase==="play"&&h?.key==="ord"&&h.i===i)send({k:"word",p,i,n:h.w,v:Math.random()<.8})})}
  if(S.phase==="play"&&!["samma","ord"].includes(g.key)&&svarar(S).includes(p)&&!(p in g.ans)){const i=g.i;later("a"+p+i+g.key+g.qs[i].t,g.key==="bild"?4000+Math.random()*12000:w,()=>{const G2=S.game;if(S.phase!=="play"||!G2||G2.i!==i||p in G2.ans||G2.key!==g.key)return;const q=G2.qs[i],P=inn(S);
   const v=G2.key==="gho"?{m:mix([0,1,2],Math.random),g:mix([0,1,2],Math.random)}:G2.key==="bild"?(Math.random()<.65?q.who:P[Math.floor(Math.random()*P.length)]):G2.key==="vem"?(q.who&&Math.random()<.4?q.who:P[Math.random()<.45?i%P.length:Math.floor(Math.random()*P.length)]):G2.key==="tal"?Math.max(0,Math.min(100,Math.round(q.a+(Math.random()-.5)*50))):Math.random()<.65?q.a:q.a==="före"?"efter":"före";send({k:"ans",p,i,v})})}});
 if(S.phase==="final"&&!S.promise){const w=table(S).filter(x=>x.pl===1);if(w.every(x=>x.p.startsWith("bot")))later("pr",2500,()=>!S.promise&&S.phase==="final"&&send({k:"promise",p:w[0].p,to:me,t:LOFTEN[2]}))}}

// ---------- Skärmar
// Android kan stänga sidan medan kameran är öppen. Utkastet sparas så att namnet finns kvar.
const utkast={get:()=>{try{return JSON.parse(sessionStorage.getItem("tolv.utkast"))}catch{return null}},set:d=>{try{sessionStorage.setItem("tolv.utkast",JSON.stringify(d))}catch{}}};
const ui={view:"",d:utkast.get()||{adult:true},ext:null,slid:50};
const $=i=>document.getElementById(i),esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt()+";");
const cols=["#ff9ec0","#ffd23f","#8fd3f4","#ff8f55","#e4f4fb"];
const nm=p=>esc(S.players[p]?.name),okpic=s=>/^data:image\/jpeg;base64,[\w+/=]+$/.test(s||"");
const av=(p,c="")=>{const x=S.players[p]||{};return okpic(x.pic)?`<img class="av ${c}" src="${x.pic}" alt="">`:`<span class="av ${c}" style="--c:${cols[(S.order.indexOf(p)+5)%5]}" aria-hidden="true">${esc((x.name||"?")[0].toUpperCase())}</span>`};
const KRONA='<svg aria-hidden="true" viewBox="0 0 80 46"><path d="M6 42L2 12l18 14L40 2l20 24 18-14-4 30z" fill="#f0cd74" stroke="#8a6018" stroke-width="2" stroke-linejoin="round"/><circle cx="40" cy="30" r="4" fill="#c4122f"/><circle cx="22" cy="33" r="3" fill="#fff"/><circle cx="58" cy="33" r="3" fill="#fff"/></svg>';
// Den som leder bär krona hela kvällen.
const kung=p=>{const t=table(S);return t[0]?.v>0&&t.find(x=>x.p===p)?.pl===1};
const avk=(p,c="")=>kung(p)?`<span class="kr">${av(p,c)}${KRONA}</span>`:av(p,c);
// Samma omdöme på alla skärmar: valet styrs av vem det gäller och vilken omgång det är.
const ord1=(lista,nyckel)=>{let h=7;for(const c of nyckel)h=(h*31+c.charCodeAt())>>>0;return lista[h%lista.length]};
const omdome=(p,vann,k)=>vann?ord1(JURY.vinst,k+p):S.players[p]?.adult?JURY.resten[(ord1([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14],k)+S.order.indexOf(p))%JURY.resten.length]:ord1(JURY.barn,k+p);
const brev=(topp,inne)=>`<div class="brev"><div>${topp?`<p>${topp}</p>`:""}${inne}</div></div>`;
const bast=g=>{const m=Math.max(0,...Object.values(g.got||{}));return m?Object.keys(g.got).filter(p=>g.got[p]===m&&S.players[p]):[]};
const hyllning=(t,ps)=>ps.length?`<div class="brev vin"><div><p>${t}</p><div class="crowd">${ps.map(p=>av(p,(ps.length>4?"":"md")+" pop")).join("")}</div></div></div>`:"";
const pall=t=>t.length<3||!t[0].v?"":`<div class="pall">${[1,0,2].map(i=>`<div class="p${i+1}">${i?av(t[i].p):avk(t[i].p)}<b>${nm(t[i].p)}</b><i><span>${t[i].pl}</span>${t[i].v} poäng</i></div>`).join("")}</div>`;
const who=(p,x="")=>`<div class="who">${av(p,"sm")}<span>${nm(p)}${x}</span></div>`;
const join=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" och "+a.at(-1);
const btn=(a,t,c="",v="",x="")=>`<button type="button" class="${c}" data-a="${a}" data-v="${esc(v)}" ${x}>${t}</button>`;
const host=()=>S.host===me&&led;
const clock=()=>{const m=Math.min(59,20+S.res.length*5);return`<svg class="clock" viewBox="-110 -110 220 220" role="img" aria-label="Klockan närmar sig midnatt"><defs><linearGradient id="gu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a6f22"/><stop offset=".45" stop-color="#f6dd8f"/><stop offset=".7" stop-color="#c8963a"/><stop offset="1" stop-color="#fff1bd"/></linearGradient></defs><circle r="106" fill="url(#gu)"/><circle r="90" fill="#0d0b0e"/><circle r="84" fill="none" stroke="#c9ced6" stroke-width="1.5"/>${[...Array(11)].map((_,i)=>`<circle cx="${(66*Math.sin((i+1)*Math.PI/6)).toFixed(1)}" cy="${(-66*Math.cos((i+1)*Math.PI/6)).toFixed(1)}" r="${(i+1)%3?3:4.5}" fill="#e9c46a"/>`).join("")}<path d="M0-80l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" fill="#e9c46a"/><path d="M0 6V-40" stroke="#fff" stroke-width="10" stroke-linecap="round" transform="rotate(${330+m/2})"/><path d="M0 8V-60" stroke="#d9a441" stroke-width="7" stroke-linecap="round" transform="rotate(${m*6})"/><circle r="9" fill="#fff"/></svg>`};
const got=()=>{const g=S.game;if(!g.in[me])return"";const n=g.got[me]||0,k=g.key+g.i+me,b=!S.players[me].adult;return`<p class="pts pop" role="status">${n?`+${n} poäng. ${ord1(b?JURY.barn:JURY.ratt,k)}`:`Inga poäng. ${ord1(b?JURY.felBarn:JURY.fel,k)}`}</p>`};

function vJoin(){const d=ui.d;return`<h1>${ui.edit?"Dina uppgifter":"Välkommen till Tolvslaget"}</h1>
<label>Vad heter du?<input type="text" id="name" maxlength="14" autocomplete="given-name" value="${esc(d.name)}"></label>
<div class="seg" role="group" aria-label="Ålder">${btn("adult","Vuxen","","1",`aria-pressed="${!!d.adult}"`)}${btn("adult","Barn","","",`aria-pressed="${!d.adult}"`)}</div>
<div class="row">${okpic(d.pic)?`<img class="av xl" src="${d.pic}" alt="Din selfie">`:""}<div class="fill list">${btn("pic",d.pic?"Ta en ny selfie":"Ta en selfie")}<small>Frivilligt. Bilden visas för de andra i spelet.</small></div><input type="file" id="file" accept="image/*" capture="user" hidden></div>
<label>Födelseår<input type="number" id="year" inputmode="numeric" placeholder="Till exempel 1985" value="${esc(d.year)}"><small>Används i Före eller efter? Lämna tomt om du inte vill visa det.</small></label>
<label>Något oväntat om dig<input type="text" id="fact" maxlength="80" placeholder="Har …" value="${esc(d.fact)}"><small>De andra får gissa vem som skrev det. Barnen kan också läsa det.</small></label>
${ui.err?`<p class="pts" role="alert">${ui.err}</p>`:""}${ui.err&&ui.dup&&!ui.edit?btn("take","Det är jag, fortsätt som "+nm(ui.dup),"",ui.dup):""}${btn("join",ui.edit?"Spara":"Gå med","go")}`}

const lank=()=>location.origin+location.pathname+"#"+gast;
const vInv=()=>{const q=qrcode(0,"M");q.addData(lank());q.make();return`<h1>Bjud in gästerna</h1><p>Låt dem rikta mobilkameran mot koden. De behöver inget konto.</p><div class="qr">${q.createSvgTag({cellSize:6,margin:18,scalable:true})}</div>${btn("share",ui.kop?"Länken är kopierad":"Skicka länken i stället")}<details><summary>Visa på tv</summary><p>Öppna länken på en dator eller surfplatta och casta skärmen. Tv:n visar frågor, bilder och ställning, men aldrig hemliga ord.</p><p style="overflow-wrap:anywhere;user-select:all;margin-top:8px"><b>${lank().replace("#","#tv")}</b></p></details><div class="crowd">${S.order.map(p=>who(p)).join("")}</div>`};
const vGuests=()=>`<h1>Gästerna</h1><p>Ta bort någon som har gått med två gånger eller gått hem.</p><div class="list">${S.order.map(p=>`<div class="row">${av(p)}<b class="fill">${nm(p)}</b>${p===S.host?"Leder":btn("kick","Ta bort","",p,S.phase==="lobby"?"":"disabled")}</div>`).join("")}</div>`;
const vStart=()=>`<div class="mid">${clock()}<h1>Tolvslaget</h1><p style="font-size:20px">Skanna QR-koden på festen för att gå med.</p><a href="#prova">Prova med låtsasgäster</a></div>`;
const vLadda=()=>`<div class="mid">${clock()}<h1>${fel?esc(fel):"Hämtar festen"}</h1></div>`;
// ---------- Tv: egna vyer som fyller hela skärmen. Visar aldrig hemliga ord.
const gubbar=(l,g)=>`<div class="gubbar">${l.map(p=>`<div class="${g&&!(p in g.ans)?"vant":""}">${avk(p,"md")}<span>${nm(p)}</span></div>`).join("")}</div>`;
const tvQr=c=>{const q=qrcode(0,"M");q.addData(location.origin+location.pathname+"#"+kod);q.make();return`<div class="qr ${c}">${q.createSvgTag({cellSize:6,margin:18,scalable:true})}</div>`};
function tvVy(){const g=S.game,q=g?.qs?.[g.i],nr=q&&`Uppdrag ${g.i+1} av ${g.qs.length}`,F=S.phase;
 if(F==="lobby"){const t=table(S),pl=pall(t),rad=x=>`<div class="row"><span class="num" style="width:1.4em">${x.pl}</span>${avk(x.p)}<b class="fill">${nm(x.p)}</b><span class="num">${x.v}</span></div>`;
  if(!S.res.length)return`<div class="tvr"><div class="mitt">${clock()}<h1>Du är kallad.</h1><p>Rikta mobilkameran mot koden. Juryn väntar.</p></div>${tvQr("")}</div>${S.order.length?gubbar(S.order):""}`;
  return`<div class="tvr"><div class="mitt" style="justify-items:stretch"><h1>Ställningen</h1>${pl||`<div class="list">${t.map(rad).join("")}</div>`}</div>${pl&&t.length>3?`<div class="list">${t.slice(3).map(rad).join("")}</div>`:""}<div class="row">${tvQr("liten").replace('class="qr','style="margin:0" class="qr')}<p><b>Nästa uppdrag kommer strax.</b><br>Skanna för att hoppa in.</p></div></div>`}
 if(F==="ask")return`<div class="tvr"><div class="mitt"><h1>${G[g.key].n}</h1><p>${G[g.key].r}</p></div>${g.dbl?`<div class="pts">Final! Den här leken ger dubbla poäng.</div>`:""}${inn(S).length?gubbar(inn(S)):"<h2>Vem vågar vara med? Svara i telefonen.</h2>"}</div>`;
 if(F==="play"){
  if(g.key==="samma")return`<div class="tvm">${g.count3?"":gubbar(q.pair)}${brev(nr,`<h1>${esc(q.t)}</h1>`)}${g.count3?`<div class="big tick" id="tick"></div>`:"<p>Titta på varandra. Säg svaret högt när det står NU.</p>"}</div>`;
  if(g.key==="ord"){const g2=q.pair.filter(p=>p!==q.exp);return`<div class="tvr"><div class="mitt">${gubbar(q.pair)}<h1>${nm(q.exp)} förklarar för ${join(g2.map(nm))}</h1></div><div class="tvm">${g.t0?`<span class="num" id="tid"></span><h1>${g.ok} rätt</h1>`:"<h2>Gör er redo.</h2><p>Ni andra lyssnar efter fusk.</p>"}</div></div>`}
  if(g.key==="gho")return`<div class="tvm">${brev(nr,`<h1>${join(q.tre.map(esc))}</h1>`)}<p>Vem blir granne, vem får följa med i husvagnen och vem hamnar på en öde ö?</p>${gubbar(svarar(S),g)}</div>`;
  if(g.key==="bild")return`<div class="tvr"><div class="mitt"><canvas id="bild" width="240" height="240"></canvas></div><div class="tvm"><h1>Vem är det?</h1><p>${nr}</p>${gubbar(svarar(S),g)}</div></div>`;
  return`<div class="tvm">${vPlay()}${gubbar(svarar(S),g)}</div>`}
 if(F==="reveal"){
  if(g.key==="samma")return`<div class="tvm">${vReveal()}</div>`;
  if(g.key==="ord")return`<div class="tvr"><div class="mitt">${gubbar(q.pair)}<h1>${g.ok} rätt</h1><p>${g.ok?`${join(q.pair.map(nm))} får ${g.ok} poäng var.`:"Juryn sökte efter ord. Det gjorde ni också."}</p></div><div class="tvord">${g.sagda.map(([w,v])=>`<div class="row"><b class="fill">${esc(w)}</b><span>${v?"Rätt":"Pass"}</span></div>`).join("")}</div></div>`;
  if(g.key==="gho")return`<div class="tvm">${hyllning(`Kände sin partner bäst, ${Math.max(0,...Object.values(g.got))} av 3`,bast(g))}</div><div class="tvpar">${g.pairs.map(x=>`<div><div class="duo tre">${x.filter(p=>A(g,p)).map(p=>`<div class="kort"><div class="who">${av(p,"sm")}<span>${nm(p)}</span></div>${VAL.map((v,i)=>`<div><small>${v}</small><br><b>${esc(q.tre[g.ans[p].m[i]])}</b></div>`).join("")}</div>`).join("")}</div></div>`).join("")}</div>`;
  if(g.key==="tal"){const l=Object.keys(g.ans).sort((a,b)=>Math.abs(g.ans[a]-q.a)-Math.abs(g.ans[b]-q.a));return`<div class="tvm"><p><b>${esc(q.t)}</b></p><div class="big pop">${q.a}</div>${q.x?`<p>${esc(q.x)}</p>`:""}${hyllning(l.length&&g.ans[l[0]]===q.a?"Exakt rätt, +3 poäng":"Närmast, +2 poäng",bast(g))}<div class="gubbar">${l.map(p=>`<div>${av(p,"md")}<span>${nm(p)}</span><span class="num">${g.ans[p]}</span></div>`).join("")}</div></div>`}
  return`<div class="tvr">${vReveal()}</div>`}
 if(F==="done")return`<div class="tvr">${vDone()}</div>`;
 if(S.promise)return vFinal();
 const t=table(S),w=t.filter(x=>x.pl===1).map(x=>x.p),pl=pall(t);
 return`<div class="tvr"><div class="mitt" style="justify-items:stretch"><h1>Kvällens mästare</h1>${pl||gubbar(w)}<p><b>${join(w.map(nm))}.</b> ${omdome(w[0],1,"final")} ${join(w.map(nm))} delar nu ut ett nyårslöfte.</p></div><div class="list">${t.filter(x=>!w.includes(x.p)).map(x=>`<div class="row"><span class="num" style="width:1.4em">${x.pl}</span>${av(x.p)}<div class="fill"><b>${nm(x.p)}</b><span class="jury">${omdome(x.p,0,"final")}</span></div><span class="num">${x.v}</span></div>`).join("")}</div></div>`}
const A=(g,p)=>g.ans[p];
let tvLjud=0;const tvBar=()=>document.fullscreenElement?"":btn("tvljud",tvLjud?"Ljud på tv:n: på":"Ljud på tv:n: av")+btn("hel","Helskärm");
// Krymper texten tills allt får plats på tv:n.
function passa(){if(!tv)return;const m=$("main");let e=Math.min(innerWidth*.0205,innerHeight*.0365);const lag=e*.45;m.style.setProperty("--e",e+"px");while(e>lag&&(m.scrollHeight>m.clientHeight+1||m.scrollWidth>m.clientWidth+1)){e*=.95;m.style.setProperty("--e",e+"px")}}
if(tv){addEventListener("resize",passa);document.fonts?.ready.then(passa);document.fonts?.addEventListener?.("loadingdone",passa);document.addEventListener("fullscreenchange",()=>draw());
 const vaken=()=>navigator.wakeLock?.request("screen").catch(()=>{});vaken();document.addEventListener("visibilitychange",()=>document.hidden||vaken())}

function vLobby(){const first=!S.res.length;return`${clock()}
<div class="list" style="text-align:center;justify-items:center"><h1>${host()?"Nästa uppdrag?":"Juryn förbereder sig"}</h1>${host()?"":`<p>${S.host?nm(S.host):"Ledaren"} väljer nästa uppdrag. Lägg undan telefonen så länge.</p>`}<div class="crowd" style="justify-content:center">${S.order.map(p=>avk(p,"")).join("")}</div></div>
${host()?`${first&&!demo?btn("inv","Bjud in gästerna","go"):""}<div class="lekar">${Object.entries(G).map(([k,g])=>btn("open",g.n,"",k,`style="background:${g.c}"`)).join("")}</div>
<div class="list">${demo||first?"":btn("inv","Bjud in gästerna","go")}${btn("ext","Lägg in poäng från annan tävling","linje")}${first?"":btn("final","Kora kvällens mästare","linje")}</div>`:""}`}

function vAsk(){const g=S.game,m=G[g.key],a=g.in[me];return`<div class="mid"><h1>${m.n}</h1><p style="font-size:20px">${m.r}</p>
${tv?"":`<div class="seg" role="group" aria-label="Vill du vara med?">${btn("opt","Jag är med","","1",`aria-pressed="${a===true}"`)}${btn("opt","Jag vilar","","",`aria-pressed="${a===false}"`)}</div>`}
${host()&&m.f?`<div class="list"><b>Nivå</b><div class="seg" role="group" aria-label="Nivå">${btn("lvl","Alla","","",`aria-pressed="${!g.f}"`)}${btn("lvl","Lite fräckare","","1",`aria-pressed="${!!g.f}"`)}</div></div>`:""}
${host()?`<div class="list"><b>Räknas som</b><div class="seg" role="group" aria-label="Räknas som">${btn("dbl","Vanlig lek","","",`aria-pressed="${!g.dbl}"`)}${btn("dbl","Final, dubbelt","","1",`aria-pressed="${!!g.dbl}"`)}</div></div>`:g.dbl?`<p class="pts">Final! Den här leken ger dubbla poäng.</p>`:""}
<div class="list"><b>Med hittills</b><div class="crowd">${inn(S).map(p=>who(p)).join("")||"Ingen än"}</div></div></div>`}

function vPlay(){const g=S.game,q=g.qs[g.i],m=g.in[me],mine=g.ans[me];
 if(g.key==="samma"){const my=q.pair.includes(me),names=join(q.pair.map(nm));
  return`<div class="mid"><div class="crowd">${q.pair.map(p=>av(p)).join("")}</div><h2>${my?`Din tur med ${join(q.pair.filter(p=>p!==me).map(nm))}`:`${names} tänker`}</h2>${brev(`Uppdrag ${g.i+1} av ${g.qs.length}`,`<h1>${esc(q.t)}</h1>`)}${g.count3?`<div class="big tick" id="tick" aria-live="assertive"></div>`:`<p>${my?"Titta på varandra, inte på telefonen. Säg svaret högt när det står NU.":"Lyssna noga. Ni andra avgör om det var samma svar."}</p>`}</div>`}
 if(g.key==="ord"){const my=q.exp===me,g2=q.pair.filter(p=>p!==q.exp),klocka=`<div class="row"><span class="num" id="tid" style="font-size:44px"></span><span class="fill"></span><span class="num">${g.ok} rätt</span></div>`;
  if(!g.t0)return`<div class="mid"><div class="crowd">${q.pair.map(p=>av(p)).join("")}</div><h1>${my?"Du förklarar":`${nm(q.exp)} förklarar`}</h1><p style="font-size:20px">${my?`${join(g2.map(nm))} gissar. Säg inte ordet eller delar av det.`:g2.includes(me)?"Du gissar. Lägg ner telefonen och titta upp.":`${join(g2.map(nm))} gissar. Lyssna efter fusk.`}</p>${my?btn("go","Starta min minut","go"):""}</div>`;
  return my?`${klocka}<div class="ordet"><h1>${esc(q.w[g.w])}</h1></div><div class="duo">${btn("word","Rätt","ratt","1")}${btn("word","Pass","","")}</div>`:`<div class="mid" style="text-align:center"><div class="big stortid" id="tid" role="timer"></div><div class="crowd" style="justify-content:center">${q.pair.map(p=>av(p,"md")).join("")}</div><h1>${nm(q.exp)} förklarar för ${join(g2.map(p=>p===me?"dig":nm(p)))}</h1><p class="num">${g.ok} rätt</p></div>`}
 if(g.key==="gho"){const G3=ui.gho?.i===g.i&&ui.gho.t===q.t?ui.gho:ui.gho={i:g.i,t:q.t,m:[],g:[]},pa=m&&partner(g,me),own=G3.m.length<3,l=own?G3.m:G3.g,n=l.length;
  if(!m)return`<div class="mid"><h1>${join(q.tre.map(esc))}</h1><p style="font-size:20px">Vem blir granne, vem får följa med i husvagnen och vem hamnar på en öde ö?</p></div>`;
  if(mine!==undefined)return`<div class="mid"><h1>Svaret är låst</h1><p style="font-size:20px">Lägg ner telefonen. Snart ser ni hur väl ni känner varandra.</p></div>`;
  const fr=own?["Vem vill du ha som granne?","Vem tar du med på husvagnssemester?"]:[`Vem valde ${nm(pa)} som granne?`,`Vem tog ${nm(pa)} med i husvagnen?`];
  return`<div class="mid"><div class="who">${av(own?me:pa)}<span>${own?"Dina egna val":`Gissa vad ${nm(pa)} valde`}</span></div>${brev(`Uppdrag ${g.i+1} av ${g.qs.length}`,`<h1>${fr[n]}</h1>`)}<div class="list">${q.tre.map((x,i)=>l.includes(i)?"":btn("gho",esc(x),"stor",i)).join("")}</div><p>${n?"Den som blir kvar hamnar på en öde ö.":""}</p>${G3.m.length||n?btn("ghonoll","Börja om med valen","txt"):""}</div>`}
 if(g.key==="bild"){const du=q.who===me,kan=m&&!du&&mine===undefined;return`<canvas id="bild" width="240" height="240" data-x="0"></canvas>${du?"<h2>Det är du! Håll masken.</h2><p>Du får 2 poäng om du lurar mer än hälften.</p>":mine!==undefined?`<h2>Du gissade ${nm(mine)}</h2><p>Titta på bilden och på varandra.</p>`:kan?`<div class="names tat">${inn(S).filter(p=>p!==me).map(p=>btn("ans",av(p,"sm").replace(/<img[^>]*>/,"")+`<span>${nm(p)}</span>`,"",p)).join("")}</div>`:"<h1>Vem är det?</h1>"}`}
 const nr=`Uppdrag ${g.i+1} av ${g.qs.length}`,head=g.key==="fore"?brev(nr,`<h1>${esc(q.t)}</h1><div class="who">${av(q.who)}<span>Före eller efter att ${q.who===me?"du":nm(q.who)} föddes?</span></div>`):g.key==="vem"&&q.who?brev("Vem av er skrev det här?",`<h1>”${esc(q.t)}”</h1>`):brev(nr,`<h1>${esc(q.t)}</h1>`);
 if(tv)return`<div class="mid">${head}</div>`;
 if(!m)return`<div class="mid">${head}<p>Du vilar i den här leken.</p>${btn("opt","Hoppa in","","1")}</div>`;
 if(mine!==undefined)return`<div class="mid"><h1>Svaret är låst</h1><p style="font-size:20px">Du svarade ${g.key==="vem"?nm(mine):esc(mine)}. Lägg ner telefonen tills alla är klara.</p></div>`;
 if(g.key==="vem")return head+`<div class="names ${inn(S).length>6?"manga":""}">${inn(S).map(p=>btn("ans",av(p)+`<span>${nm(p)}${p===me?" (du)":""}</span>`,"",p)).join("")}</div>`;
 if(g.key==="tal")return`<div class="mid">${head}<div class="slide"><div class="big" id="val">${ui.slid}</div><input type="range" id="slid" min="0" max="100" value="${ui.slid}" aria-label="Din gissning"><div class="row">${btn("nud","Minus 1","fill","-1")}${btn("nud","Plus 1","fill","1")}</div>${btn("lock","Lås svaret","go")}</div></div>`;
 return`<div class="mid">${head}<div class="duo">${btn("ans","Före","","före")}${btn("ans","Efter","","efter")}</div></div>`}

function vReveal(){const g=S.game,q=g.qs[g.i],A=g.ans;
 if(g.key==="samma")return`<div class="mid"><div class="crowd">${q.pair.map(p=>av(p,"xl pop")).join("")}</div><h1>${g.same?"Samma tanke!":"Helt olika"}</h1><p style="font-size:20px">${g.same?`${join(q.pair.map(nm))} får 5 poäng var.`:"Juryn kräver en förklaring. Hur tänkte ni?"}</p></div>`;
 if(g.key==="vem"){const c=g.count,l=Object.keys(c).sort((a,b)=>c[b]-c[a]),v=q.who?[q.who]:g.top;
  return`<div class="mitt"><p><b>${esc(q.t)}</b></p>${v.length?`<div class="crowd" style="justify-content:center">${v.slice(0,3).map(p=>av(p,v.length>1?"md pop":"xl pop")).join("")}</div><h1>${q.who?"Det var ":""}${join(v.map(nm))}</h1>`:"<h1>Ni är helt oeniga</h1>"}${q.who?`<p>${g.fooled?`${nm(q.who)} lurade de flesta och får 2 poäng.`:"De flesta kom på det."}</p>`:""}</div>${hyllning("De här hade rätt, +2 poäng",q.who&&g.fooled?bast(g).filter(p=>p!==q.who):bast(g))}
<div class="list">${l.map(p=>`<div class="row">${who(p)}<span class="fill"></span><div class="svarat" aria-label="${c[p]} röster">${Object.keys(A).filter(x=>A[x]===p).map(x=>av(x,"sm")).join("")}</div><span class="num">${c[p]}</span></div>`).join("")}</div>${got()}`}
 if(g.key==="tal"){const l=Object.keys(A).sort((a,b)=>Math.abs(A[a]-q.a)-Math.abs(A[b]-q.a));
  return`<div class="mitt"><p><b>${esc(q.t)}</b></p><div class="big pop" style="font-size:100px;line-height:1">${q.a}</div>${q.x?`<p>${esc(q.x)}</p>`:""}</div>${hyllning(l.length&&A[l[0]]===q.a?"Exakt rätt, +3 poäng":"Närmast, +2 poäng",bast(g))}${got()}<div class="list">${l.map(p=>`<div><div class="row"><b class="fill">${nm(p)} gissade ${A[p]}</b><span>${g.got[p]?`+${g.got[p]}`:""}</span></div><div class="line"><i style="left:${q.a}%"></i>${av(p,"sm").replace('class="av sm"',`class="av sm" data-x="${A[p]}"`)}</div></div>`).join("")}</div>`}
 if(g.key==="ord")return`<div class="row">${q.pair.map(p=>av(p,"pop")).join("")}<h1>${g.ok} rätt</h1></div><p>${g.ok?`${join(q.pair.map(nm))} får ${g.ok} poäng var.`:"Juryn sökte efter ord. Det gjorde ni också."}</p><div class="list">${g.sagda.map(([w,v])=>`<div class="row"><b class="fill">${esc(w)}</b><span>${v?"Rätt":"Pass"}</span></div>`).join("")}</div>`;
 if(g.key==="gho"){const rad=p=>`<div class="kort"><div class="who">${av(p,"sm")}<span>${nm(p)}</span></div>${VAL.map((v,i)=>`<div><small>${v}</small><br><b>${esc(q.tre[A[p].m[i]])}</b></div>`).join("")}</div>`,mitt=g.pairs.find(x=>x.includes(me)),l=[...g.pairs].sort((a,b)=>(b===mitt)-(a===mitt));
  return`<h1>Så valde ni</h1>${hyllning(`Kände sin partner bäst, ${Math.max(0,...Object.values(g.got))} av 3`,bast(g))}${got()}${l.map(x=>`<div class="list"><div class="duo tre">${x.filter(p=>A[p]).map(rad).join("")}</div><p>${x.filter(p=>A[p]&&A[partner(g,p)]).map(p=>`${nm(p)} gissade ${g.got[p]||0} av 3 rätt om ${nm(partner(g,p))}.`).join(" ")}</p></div>`).join("")}`}
 if(g.key==="bild")return`<div class="mitt">${av(q.who,"xl pop")}<h1>Det var ${nm(q.who)}</h1></div>${hyllning("Snabbast ögon",bast(g).filter(p=>p!==q.who))}${g.fooled?`<p>${nm(q.who)} lurade de flesta och får 2 poäng.</p>`:""}<div class="list">${Object.keys(A).sort((a,b)=>(g.got[b]||0)-(g.got[a]||0)||g.tider[a]-g.tider[b]).map(p=>`<div class="row">${av(p,"sm")}<b class="fill">${nm(p)} gissade ${nm(A[p])}</b><span>${g.got[p]?`${Math.round(sek(g,p))} s, +${g.got[p]}`:""}</span></div>`).join("")}</div>${got()}`;
 const side=s=>`<div class="${q.a===s?"ok":""}"><h2>${s==="före"?"Före":"Efter"}</h2>${Object.keys(A).filter(p=>A[p]===s).map(p=>who(p)).join("")||"Ingen"}</div>`;
 return`<div class="mitt"><p><b>${esc(q.t)}</b></p><h1 class="pop">${q.y}, ${q.a} ${nm(q.who)}</h1><p>${nm(q.who)} föddes ${S.players[q.who].year}, ${Math.abs(q.y-S.players[q.who].year)} år ${q.a==="före"?"senare":"tidigare"}.</p></div>${hyllning("De här hade rätt, +2 poäng",bast(g))}<div class="duo">${side("före")}${side("efter")}</div>${got()}`}

function vDone(){const g=S.game,k=S.res.at(-1)?.id||"",l=Object.entries(g.pts).filter(([p])=>S.players[p]).sort((a,b)=>b[1]-a[1]),m=l[0]?.[1]||0,w=l.filter(x=>m&&x[1]===m).map(x=>x[0]);
 return`<div class="mitt"><p><b>${G[g.key].n}${g.dbl?" (final, dubbla poäng)":""}</b></p>${w.length?`<div class="crowd" style="justify-content:center">${w.slice(0,4).map(p=>av(p,w.length>1?"md pop":"xl pop")).join("")}</div><h1>${join(w.map(nm))}</h1><p style="font-size:19px">${m} poäng. ${omdome(w[0],1,k)}</p>`:"<h1>Ingen vann</h1><p>Juryn går ut och tar luft.</p>"}</div>
<div class="list">${l.filter(([p])=>!w.includes(p)).map(([p,v])=>`<div class="row">${av(p)}<div class="fill"><b>${nm(p)}</b><span class="jury">${omdome(p,0,k)}</span></div><span class="num">${v}</span></div>`).join("")}</div>`}

function vScore(){const t=table(S);return`<h1>Ställningen</h1><p>${S.best>50?"Alla tävlingar räknas.":`Dina ${S.best} bästa tävlingar räknas, så det går bra att vila.`}${S.res.some(r=>r.fin)?" Finalen räknas alltid.":""}</p>${pall(t)}
<div class="list">${(pall(t)?t.slice(3):t).map(x=>`<div class="row"><span class="num" style="width:28px">${x.pl}</span>${av(x.p)}<b class="fill">${nm(x.p)}${x.p===me?" (du)":""}</b><span class="num">${x.v}</span></div>`).join("")}</div>
${S.res.length?`<h2>Tävlingar</h2><div class="list">${S.res.map(r=>{const m=Math.max(...Object.values(r.pts),0),w=Object.keys(r.pts).filter(p=>m&&r.pts[p]===m);return`<div class="row"><div class="fill"><b>${esc(r.n)}${r.fin?", final":""}</b><br><small>${w.length?`${join(w.map(nm))}, ${m} poäng`:"Inga poäng"}</small></div>${host()?btn("edit","Ändra","",r.id):""}</div>`}).join("")}</div>`:""}
${host()?`<div class="list"><b>Så många tävlingar räknas</b><div class="seg" role="group">${[[4,"4 bästa"],[6,"6 bästa"],[99,"Alla"]].map(([v,n])=>btn("best",n,"",v,`aria-pressed="${S.best===v}"`)).join("")}</div>${btn("ext","Lägg in poäng från annan tävling","linje")}<b>Ljud från den här telefonen</b><div class="seg" role="group">${btn("ljud","På","","1",`aria-pressed="${ljudPa}"`)}${btn("ljud","Av","","",`aria-pressed="${!ljudPa}"`)}</div></div>`:""}
<div>${btn("me","Ändra mina uppgifter","txt")}${ui.sure?`<br>Alla namn, bilder och poäng raderas. ${btn("wipe","Ja, börja om")}`:host()?btn("guests","Hantera gästerna","txt")+btn("sure","Börja om från början","txt"):""}</div>`}

function vExt(){const x=ui.ext;return`<h1>${x.old?"Ändra poäng":"Poäng från en annan tävling"}</h1><label>Vad heter tävlingen?<input type="text" id="extn" maxlength="30" placeholder="Till exempel Flaskpricken" value="${esc(x.n)}"></label>
<p>Tryck på namnen i den ordning de kom. Ettan får 10, sedan 7, 5, 3 och 1. Justera med plus och minus, till exempel om ett lag vann.</p>
<div class="list">${S.order.map(p=>`<div class="row">${btn("rank",av(p,"sm")+`<span>${nm(p)}</span>`,"fill",p,`style="display:flex;align-items:center;gap:10px" ${x.ord.includes(p)?"disabled":""}`)}<div class="step">${btn("dec","−","",p,`aria-label="Minska ${nm(p)}"`)}<span class="num">${x.pts[p]||0}</span>${btn("inc","+","",p,`aria-label="Öka ${nm(p)}"`)}</div></div>`).join("")}</div>
${ui.err?`<p class="pts" role="alert">${ui.err}</p>`:""}${btn("extsave","Spara poängen","go")}<div>${btn("extzero","Nollställ","txt")}${x.old?btn("extdel","Ta bort tävlingen","txt"):""}</div>`}

function vFinal(){const t=table(S),w=t.filter(x=>x.pl===1).map(x=>x.p),my=w.includes(me),P=S.promise;
 if(P)return`<div class="mid" style="text-align:center;justify-items:center">${av(P.to,"xl pop")}<p>${nm(P.to)} lovar inför det nya året:</p><h1>${esc(P.t)}</h1><p>Utdelat av ${nm(P.by)}. Skål på det!</p></div>`;
 const pl=pall(t);return`<div class="mitt"><h1>Kvällens mästare</h1>${pl?"":`<div class="crowd">${w.map(p=>av(p,"xl pop")).join("")}</div>`}</div>${pl}<div class="mitt"><p style="font-size:19px"><b>${join(w.map(nm))}.</b> ${omdome(w[0],1,"final")} Med ${t[0].v} poäng följer makten att dela ut ett nyårslöfte.</p></div>
${my?`<h2>Vem ska få löftet?</h2><div class="names">${S.order.filter(p=>p!==me).map(p=>btn("to",av(p)+`<span>${nm(p)}</span>`,"",p,`aria-pressed="${ui.to===p}"`)).join("")}</div>
<label>Vad ska personen lova?<textarea id="lofte" rows="2" maxlength="120">${esc(ui.lofte)}</textarea></label>${btn("tip","Ge mig ett förslag")}${ui.err?`<p class="pts" role="alert">${ui.err}</p>`:""}${btn("promise","Dela ut löftet","go")}`:`<p style="text-align:center">${join(w.map(nm))} överväger vem som behöver bättra sig.</p>`}
<div class="list">${t.filter(x=>!w.includes(x.p)).map(x=>`<div class="row"><span class="num" style="width:28px">${x.pl}</span>${av(x.p)}<div class="fill"><b>${nm(x.p)}</b><span class="jury">${omdome(x.p,0,"final")}</span></div><span class="num">${x.v}</span></div>`).join("")}</div>`}

function vBar(){if(ui.view||!S.players[me])return"";const g=S.game,h=host();
 if(S.phase==="ask"){if(!h)return"";const n=inn(S).length,bad=esc(hinder(S));return`${bad?`<p>${bad}</p>`:""}${btn("start",`Starta med ${n}`,"go","",bad?"disabled":"")}${btn("lobby","Välj en annan lek","txt")}`}
 if(S.phase==="play"){if(g.key==="samma")return h?(g.count3?`<div class="duo">${btn("judge","Samma","go","1")}${btn("judge","Olika","go","")}</div>`:btn("count","Räkna ner","go"))+`<div>${btn("swap","Byt fråga","txt")}${btn("lobby","Avbryt leken","txt")}</div>`:"";
  if(g.key==="ord")return h?`<div>${g.t0?btn("end","Avsluta turen","txt"):g.qs[g.i].exp===me?"":btn("go","Starta minuten åt dem","txt")}${btn("lobby","Avbryt leken","txt")}</div>`:"";
  const w=svarar(S).filter(p=>!(p in g.ans));return`<p>${w.length>3?(Object.keys(g.ans).length?`<span class="svarat"><span>Har svarat</span><span>${Object.keys(g.ans).map(p=>av(p,"sm")).join("")}</span></span>`:"Ingen har svarat än"):`Väntar på ${join(w.map(p=>p===me?"dig":nm(p)))}`}</p>${h?`<div>${btn("show","Visa svaret nu","txt")}${g.spare.length?btn("swap","Byt fråga","txt"):""}${btn("lobby","Avbryt leken","txt")}</div>`:""}`}
 if(S.phase==="reveal")return h?btn("next",g.i+1<g.qs.length?"Nästa uppdrag":"Visa juryns utslag","go"):"";
 if(S.phase==="done")return h?btn("lobby","Klar","go"):"";
 if(S.phase==="final")return h?btn("lobby","Tillbaka","txt"):"";return""}

const last={};let scr="",tk;
const put=(id,h)=>{if(last[id]===h)return false;last[id]=h;$(id).innerHTML=h;return true};
function draw(){
 if(tv)document.body.classList.add("tv");
 const inGame=klar&&!utanKod&&(tv||S.players[me]),g=S.game,play=inGame&&!ui.view&&g;
 if(play)document.body.dataset.g=g.key;else delete document.body.dataset.g;
 const not=fel&&klar?fel:demo&&inGame?"Provläge: låtsasgästerna svarar själva.":"";$("demo").textContent=not;$("demo").style.display=not?"":"none";
 const pts=inGame&&!tv?table(S).find(x=>x.p===me).v:0;
 put("top",inGame&&!tv?`<div class="who">${avk(me,"")}<span>${nm(me)}, ${pts} poäng</span></div>${ui.view?btn("back","Tillbaka","pill"):btn("score","Ställning","pill")}`:"");
 const f=document.activeElement?.id;
 const h=utanKod?vStart():!klar?vLadda():tv?tvVy():!inGame||ui.view==="me"?vJoin():ui.view==="score"?vScore():ui.view==="ext"?vExt():ui.view==="inv"?vInv():ui.view==="guests"?vGuests():({lobby:vLobby,ask:vAsk,play:vPlay,reveal:vReveal,done:vDone,final:vFinal})[S.phase]();
 if(put("main",h)&&f&&$(f)?.matches("input,textarea"))$(f).focus();
 document.querySelectorAll("[data-x]").forEach(e=>e.style.left=e.dataset.x+"%");
 put("bar",tv?tvBar():vBar());if(tv)passa();fira();
 const now=[!!inGame,ui.view,S.phase,g?.key,g?.i,g?.qs?.[g.i]?.t].join();if(now!==scr){scr=now;$("main").scrollTop=0}
 clearInterval(tk);
 if($("tid")){const i=g.i,t=()=>{const e=$("tid");if(!e)return clearInterval(tk);const v=g.t0<0?TID:Math.max(0,g.t0+TID-nu());const s=Math.ceil(v/1000);if(e.textContent!==s+" s"){e.textContent=s+" s";e.classList.toggle("snart",s<=10);if(s>0&&s<=5&&g.t0>0)lat("tick")}
   if(v<=0&&S.phase==="play"&&S.game.i===i){clearInterval(tk);const x=g.qs[i].exp;if(x===me||demo)send({k:"end",p:x,i})}};tk=setInterval(t,200);t()}
 if($("bild")){const q=g.qs[g.i],c=$("bild"),x=c.getContext("2d",{willReadFrequently:true}),im=new Image();im.onload=()=>{if($("bild")!==c)return;x.drawImage(im,0,0,240,240);const src=x.getImageData(0,0,240,240),ut=x.createImageData(240,240);
   clearInterval(tk);const t=()=>{if($("bild")!==c)return clearInterval(tk);const s=g.t0<0?1:Math.min(1,Math.max(0,1-(nu()-g.t0)/KLAR));vrid(src.data,ut.data,s,q.fx);x.putImageData(ut,0,0);if(!s)clearInterval(tk)};tk=setInterval(t,90);t()};im.src=S.players[q.who]?.pic||""}
 if($("tick")){const t=()=>{const n=g.count3===1?3:3-Math.floor((nu()-g.count3-1200)/1000),e=$("tick");if(!e)return clearInterval(tk);const s=n>0?String(Math.min(3,n)):"NU!";if(e.textContent!==s){e.textContent=s;if(g.count3!==1)lat(n>0?"tick":"nu");e.classList.remove("pop");void e.offsetWidth;e.classList.add("pop")}if(n<=0)clearInterval(tk)};tk=setInterval(t,80);t()}}

// ---------- Konfetti. Ligger ovanpå, stoppar inga tryck och tar aldrig extra tid.
let kf=0;const tyst=()=>{cancelAnimationFrame(kf);const c=$("konf");c.width=c.width};
function konfetti(n){const c=$("konf"),x=c.getContext("2d");cancelAnimationFrame(kf);if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;const W=c.width=innerWidth,H=c.height=innerHeight,F=["#c8963a","#f6dd8f","#fff","#c9ced6","#e9c46a","#17141a"];
 const b=[...Array(n)].map((_,i)=>({x:Math.random()*W,y:-20-Math.random()*H*.5,v:H*(.45+Math.random()*.4),s:(Math.random()-.5)*80,r:Math.random()*6,w:(5+Math.random()*5)*(tv?2:1),f:F[i%6],st:i%6===0})),t0=performance.now();
 const t=now=>{const s=(now-t0)/1000;x.clearRect(0,0,W,H);if(s>2.6)return;x.globalAlpha=Math.min(1,(2.6-s)*2);for(const p of b){x.save();x.translate(p.x+p.s*s,p.y+p.v*s);x.rotate(p.r+s*4);x.fillStyle=p.f;if(p.st){x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?3:10;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.fill()}else x.fillRect(-p.w/2,-p.w,p.w,p.w*2*Math.abs(Math.cos(s*5+p.r)));x.restore()}kf=requestAnimationFrame(t)};kf=requestAnimationFrame(t)}
// ---------- Ljud, bara från ledarens telefon.
let ljudPa=ls.get("tolv.ljud")!==0,ac;
const ton=(f,t,l,v=.16,typ="triangle")=>{const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=typ;o.frequency.value=f;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.015);g.gain.exponentialRampToValueAtTime(.001,n+l);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+l+.05)};
const LJUD={tick:()=>ton(660,0,.12),nu:()=>[784,988,1175].forEach(f=>ton(f,0,.5)),ratt:()=>[523,659,784,1047].forEach((f,i)=>ton(f,i*.07,.3)),fel:()=>[330,262].forEach((f,i)=>ton(f,i*.16,.3)),slut:()=>[440,440,330].forEach((f,i)=>ton(f,i*.18,.3,.18,"square")),vinst:()=>{[392,392,392,523].forEach((f,i)=>ton(f,[0,.14,.28,.42][i],i<3?.13:.5));[659,784,1047].forEach(f=>ton(f,.95,1.1))}};
const lat=n=>{if(!(tv?tvLjud:host()&&ljudPa)||!ac||ac.state!=="running")return;LJUD[n]()};
document.addEventListener("pointerdown",()=>{if(!led&&!tv)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}});
let scen="";function fira(){const g=S.game,k=[S.phase,g?.key,g?.i,S.phase==="reveal"||S.phase==="play"?g?.qs?.[g.i]?.t:"",!!S.promise].join();if(k===scen)return;const forst=!scen;scen=k;tyst();if(forst)return;
 if(S.phase==="reveal"){const bra=g.key==="samma"?g.same:g.key==="ord"?g.ok:bast(g).length;if(bra)konfetti(70);lat(g.key==="ord"?"slut":bra?"ratt":"fel")}
 if(S.phase==="done"||S.phase==="final"){konfetti(S.phase==="final"?200:130);lat("vinst")}}

// Förvrider bilden. s går från 1 (oigenkännlig) till 0 (klar).
function vrid(a,b,s,fx){const N=240,k=1+Math.round(s*46);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let X=x,Y=y;
  if(fx===0){const dx=x-120,dy=y-120,d=Math.hypot(dx,dy)/150,v=s*11*(1-d)*(1-d)*(d<1),c=Math.cos(v),n=Math.sin(v);X=120+dx*c-dy*n;Y=120+dx*n+dy*c}
  else if(fx===1){X=x-x%k+k/2;Y=y-y%k+k/2}
  else if(fx===2){X=x+s*52*Math.sin(y/13+s*6);Y=y+s*52*Math.sin(x/11)}
  else{const i=x/40|0,j=y/40|0;X=x+s*40*((i*3+j*5)%6-i)*1;Y=y+s*40*((i*5+j*1+2)%6-j)}
  X=Math.max(0,Math.min(239,X|0));Y=Math.max(0,Math.min(239,Y|0));const o=(y*N+x)*4,p=(Y*N+X)*4;b[o]=a[p];b[o+1]=a[p+1];b[o+2]=a[p+2];b[o+3]=255}}

const viaImg=f=>new Promise((ok,nej)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=nej;i.src=URL.createObjectURL(f)});
const go=v=>{tyst();ui.view=v;ui.err="";ui.sure=0;draw()};
const act={
 adult:v=>{ui.d.adult=!!v;if(!ui.edit)utkast.set(ui.d);draw()},pic:()=>$("file").click(),
 join(){const d=ui.d,y=+d.year,n=(d.name||"").trim();ui.dup=S.order.find(p=>p!==me&&S.players[p].name.toLowerCase()===n.toLowerCase());ui.err=!n?"Skriv ditt namn för att gå med.":d.year&&!(y>1919&&y<2027)?"Skriv födelseåret med fyra siffror, till exempel 1985.":ui.dup?"Det finns redan någon med det namnet. Lägg till en bokstav om ni är två.":"";
  if(ui.err)return draw();const neu=!S.players[me];ui.edit=0;ui.view="";send({k:"join",p:me,d:{name:n,adult:d.adult,pic:d.pic||"",year:y||0,fact:(d.fact||"").trim()}});if(neu&&demo)B.forEach(b=>S.players[b.id]||send({k:"join",p:b.id,d:{...b.d,pic:ansikte(+b.id.slice(3))}}))},
 score:()=>go("score"),back:()=>go(["score","inv"].includes(ui.view)?"":ui.view==="ext"&&!ui.ext.old?"":"score"),me:()=>{ui.d={...S.players[me],year:S.players[me].year||""};ui.edit=1;go("me")},
 sure:()=>{ui.sure=1;draw()},wipe:()=>{ui.d={adult:true};utkast.set(null);ui.sure=0;ui.view="";send({k:"reset"})},
 inv:()=>go("inv"),guests:()=>go("guests"),kick:p=>send({k:"kick",p}),take:p=>{me=p;spara();ui.err=ui.dup="";ui.edit=0;ui.view="";draw()},
 share:async()=>{const url=lank();try{if(navigator.share)await navigator.share({title:"Tolvslaget",url});else{await navigator.clipboard.writeText(url);ui.kop=1;draw()}}catch{}},
 open:g=>send({k:"open",g}),dbl:v=>send({k:"dbl",v:v?1:0}),go:()=>send({k:"go",p:me,i:S.game.i}),end:()=>send({k:"end",p:me,i:S.game.i}),word:v=>send({k:"word",p:me,i:S.game.i,n:S.game.w,v:!!v}),
 ghonoll:()=>{ui.gho=null;draw()},gho(v){const x=ui.gho,l=x.m.length<3?x.m:x.g;l.push(+v);if(l.length===2)l.push(3-l[0]-l[1]);x.g.length===3?send({k:"ans",p:me,i:S.game.i,v:{m:x.m,g:x.g}}):draw()},
 lvl:v=>send({k:"lvl",f:v?1:0}),opt:v=>send({k:"opt",p:me,v:!!v}),start:()=>{ui.slid=50;send({k:"start",seed:Math.random()*2**31|0})},
 ans:v=>send({k:"ans",p:me,i:S.game.i,v}),lock:()=>{const v=ui.slid;ui.slid=50;send({k:"ans",p:me,i:S.game.i,v})},
 nud:v=>{ui.slid=Math.max(0,Math.min(100,ui.slid+ +v));$("slid").value=ui.slid;$("val").textContent=ui.slid},
 show:()=>send({k:"show",i:S.game.i}),swap:()=>send({k:"swap",i:S.game.i}),count:()=>send({k:"count",i:S.game.i,}),judge:v=>send({k:"judge",i:S.game.i,v:!!v}),
 next:()=>{ui.slid=50;send({k:"next",i:S.game.i,id:uid()})},lobby:()=>send({k:"lobby"}),final:()=>{ui.to=ui.lofte="";send({k:"final"})},
 ljud:v=>{ljudPa=!!v;ls.set("tolv.ljud",v?1:0);draw();if(v)lat("ratt")},
 tvljud:()=>{tvLjud=!tvLjud;draw();setTimeout(()=>lat("ratt"),200)},hel:()=>document.documentElement.requestFullscreen?.().catch(()=>{}),
 best:v=>send({k:"best",v:+v}),
 ext:()=>{ui.ext={id:uid(),n:"",pts:{},ord:[]};go("ext")},edit:id=>{const r=S.res.find(r=>r.id===id);ui.ext={id,n:r.n,pts:{...r.pts},ord:[],old:1};go("ext")},
 rank:p=>{const x=ui.ext;x.pts[p]=[10,7,5,3][x.ord.length]??1;x.ord.push(p);draw()},inc:p=>{ui.ext.pts[p]=Math.min(10,(ui.ext.pts[p]||0)+1);draw()},dec:p=>{ui.ext.pts[p]=Math.max(0,(ui.ext.pts[p]||0)-1);draw()},
 extzero:()=>{ui.ext.pts={};ui.ext.ord=[];draw()},extdel:()=>{send({k:"del",id:ui.ext.id});go("score")},
 extsave(){const x=ui.ext;if(!x.n.trim()){ui.err="Skriv vad tävlingen heter.";return draw()}send({k:"ext",id:x.id,n:x.n.trim(),pts:x.pts});go("score")},
 to:p=>{ui.to=p;draw()},tip:()=>{const l=LOFTEN.filter(x=>x!==ui.lofte);ui.lofte=l[Math.random()*l.length|0];draw()},
 promise(){ui.err=!ui.to?"Välj vem som ska få löftet.":!(ui.lofte||"").trim()?"Skriv ett löfte eller ta ett förslag.":"";ui.err?draw():send({k:"promise",p:me,to:ui.to,t:ui.lofte.trim()})}};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b&&!b.disabled)act[b.dataset.a](b.dataset.v)});
// Sparar utkast utan att rita om fältet som någon skriver i.
document.addEventListener("input",e=>{const t=e.target,v=t.value;if(["name","year","fact"].includes(t.id)){ui.d[t.id]=v;if(!ui.edit)utkast.set(ui.d)}if(t.id==="extn")ui.ext.n=v;if(t.id==="lofte")ui.lofte=v;if(t.id==="slid"){ui.slid=+v;$("val").textContent=v}});
document.addEventListener("change",async e=>{if(e.target.id!=="file"||!e.target.files[0])return;try{const fil=e.target.files[0],b=window.createImageBitmap?await createImageBitmap(fil).catch(()=>viaImg(fil)):await viaImg(fil),s=Math.min(b.width,b.height),c=document.createElement("canvas");c.width=c.height=240;c.getContext("2d").drawImage(b,(b.width-s)/2,(b.height-s)/2,s,s,0,0,240,240);ui.d.pic=c.toDataURL("image/jpeg",.75);ui.err="";if(!ui.edit)utkast.set(ui.d)}catch{ui.err="Bilden gick inte att läsa. Prova en annan."}draw()});
draw();bots();synk();
}
