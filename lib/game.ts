export type Bid={kind:number;r:number[]};
export type Player={id:string;name:string;count:number;cards:number[]};
export type Game={players:Player[];phase:'lobby'|'play'|'reveal'|'finished';turn:string;host:string;round:number;bid:Bid|null;bidder:string;log:string[];result:string;winner:string;rev:number};
export const names=['קלף גבוה','זוג','זוג וקלף גבוה','שני זוגות','שני זוגות וקלף גבוה','שלישייה','שלישייה וקלף גבוה','שלישייה וזוג','רביעייה','רביעייה וקלף גבוה'];
export const patterns=[[1],[2],[2,1],[2,2],[2,2,1],[3],[3,1],[3,2],[4],[4,1]];
export const rank=(n:number)=>({11:'J',12:'Q',13:'K',14:'A'}[n]||String(n));
export const label=(b:Bid)=>names[b.kind]+' · '+b.r.map(rank).join(' / ');
export function valid(b:Bid){return b&&Number.isInteger(b.kind)&&b.kind>=0&&b.kind<10&&Array.isArray(b.r)&&b.r.length===patterns[b.kind].length&&b.r.every(n=>Number.isInteger(n)&&n>=2&&n<=14)&&new Set(b.r).size===b.r.length&&(![3,4].includes(b.kind)||b.r[0]>b.r[1]);}
export function compare(a:Bid,b:Bid){if(a.kind!==b.kind)return a.kind-b.kind;for(let i=0;i<a.r.length;i++)if(a.r[i]!==b.r[i])return a.r[i]-b.r[i];return 0;}
export function exists(b:Bid,cards:number[]){return patterns[b.kind].every((count,i)=>cards.filter(c=>Math.floor(c/4)+2===b.r[i]).length>=count);}
export const empty=():Game=>({players:[],phase:'lobby',turn:'',host:'',round:0,bid:null,bidder:'',log:[],result:'',winner:'',rev:0});
function rand(n:number){const a=new Uint32Array(1),limit=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a);}while(a[0]>=limit);return a[0]%n;}
function deal(g:Game){let deck=Array.from({length:52},(_,i)=>i);for(let i=51;i>0;i--){const j=rand(i+1);[deck[i],deck[j]]=[deck[j],deck[i]];}g.players.forEach(p=>p.cards=deck.splice(0,p.count));g.round++;g.phase='play';g.bid=null;g.bidder='';g.result='';}
function next(g:Game,id:string){const start=g.players.findIndex(p=>p.id===id);for(let i=1;i<=g.players.length;i++){const p=g.players[(start+i)%g.players.length];if(p.count>0)return p.id;}return '';}
export function act(g:Game,id:string,a:any){const p=g.players.find(p=>p.id===id);const fail=(s:string):never=>{throw new Error(s)};
if(a.type==='join'){if(g.phase!=='lobby')fail('המשחק כבר התחיל. אפשר לצפות ולהצטרף למשחק הבא.');if(p)return g;if(g.players.length>=10)fail('השולחן מלא');const name=String(a.name||'').trim().slice(0,24);if(!name)fail('יש להזין כינוי');g.players.push({id,name,count:4,cards:[]});if(!g.host)g.host=id;}
else if(a.type==='leave'){if(!p)fail('אינך בשולחן');if(g.phase==='lobby'){g.players=g.players.filter(x=>x.id!==id);if(g.host===id)g.host=g.players[0]?.id||'';}else{fail('אפשר לצאת מהשולחן לאחר סיום המשחק.');}}
else if(a.type==='start'){if(id!==g.host||g.phase!=='lobby'||g.players.length<2)fail('רק מארח יכול להתחיל, עם שני שחקנים לפחות');g.players.forEach(p=>p.count=4);g.turn=g.host;deal(g);g.log=['המשחק התחיל'];}
else if(a.type==='bid'){if(g.phase!=='play'||g.turn!==id)fail('זה לא התור שלך');if(!valid(a.bid)||(g.bid&&compare(a.bid,g.bid)<=0))fail('יש לבחור הכרזה גבוהה מהקודמת, בערכים שונים');g.bid=a.bid;g.bidder=id;g.log.unshift(p!.name+': '+label(a.bid));g.turn=next(g,id);}
else if(a.type==='challenge'){if(g.phase!=='play'||g.turn!==id||!g.bid)fail('לא ניתן לקרוא שקרן כעת');const truth=exists(g.bid!,g.players.flatMap(p=>p.cards));const loser=g.players.find(p=>p.id===(truth?id:g.bidder))!;loser.count--;g.result=(truth?'ההכרזה נכונה! ':'ההכרזה הייתה שקר! ')+loser.name+' מאבד/ת קלף'+(loser.count===0?' ויוצא/ת מהמשחק.':'.');g.log.unshift(g.result);g.turn=loser.count>0?loser.id:next(g,loser.id);g.phase='reveal';const remaining=g.players.filter(p=>p.count>0);if(remaining.length===1){g.winner=remaining[0].name;g.phase='finished';}}
else if(a.type==='next'){if(!p||g.phase!=='reveal')fail('לא ניתן להתחיל סבב כעת');deal(g);}
else if(a.type==='reset'){if(id!==g.host||g.phase!=='finished')fail('רק המארח יכול לפתוח משחק חדש');g.phase='lobby';g.players.forEach(p=>{p.count=4;p.cards=[]});g.round=0;g.bid=null;g.winner='';g.result='';g.log=[];}
else fail('פעולה לא מוכרת');g.log=g.log.slice(0,30);g.rev++;return g;}
export function view(g:Game,id:string){return {...g,players:g.players.map(p=>({...p,cards:p.id===id||['reveal','finished'].includes(g.phase)?p.cards:[]}))};}
