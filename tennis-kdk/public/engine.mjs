export const EVENTS=['남복','여복','혼복','단식'];
export const size=e=>e==='단식'?2:4;
export const minutes=t=>{const m=/^(\d{1,2}):(\d{2})$/.exec(t);if(!m||+m[1]>23||+m[2]>59)throw Error('시간 형식은 HH:MM입니다.');return +m[1]*60 + +m[2]};
export const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
const pair=(a,b)=>[a,b].sort().join('|');
const shuffle=(a,r)=>[...a].sort(()=>r()-.5);
const people=m=>[...m.a,...m.b];
function rng(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32}}
function relations(a,b){return {partners:[...(a.length===2?[pair(...a),pair(...b)]:[])],opponents:a.flatMap(x=>b.map(y=>pair(x,y)))}}
function plan(input){
 const {players,courts,games,matchMinutes,restMinutes,rallyMinutes=0,finalStart,finalMinutes=35}=input;
 if(!Number.isInteger(games)||games<1||games>10||!Number.isInteger(matchMinutes)||matchMinutes<5||!Number.isInteger(restMinutes)||restMinutes<0||!Number.isInteger(rallyMinutes)||rallyMinutes<0||!Number.isInteger(finalMinutes)||finalMinutes<5)throw Error('경기 수·경기 시간·휴식 시간 설정을 확인하세요.');
 if(!players.length||!courts.length)throw Error('참가자와 코트를 입력하세요.');
 if(players.some(p=>!p.id||p.id.includes('|')||!p.name||!['M','F'].includes(p.sex)||!p.events.length||p.events.some(e=>!EVENTS.includes(e))))throw Error('참가자 ID·이름·성별·종목을 확인하세요.');
 if(new Set(players.map(p=>p.id)).size!==players.length)throw Error('선수 고유 ID가 중복됩니다.');
 if(new Set(courts.map(c=>c.name)).size!==courts.length)throw Error('코트 이름이 중복됩니다.');
 const groups=Object.fromEntries(EVENTS.map(e=>[e,players.filter(p=>p.events.includes(e))]));
 const need={};
 for(const [e,g] of Object.entries(groups)){
  if(!g.length){need[e]=0;continue}
  if(g.length<size(e)||g.length*games%size(e))throw Error(e+': 모든 참가자가 정확히 '+games+'경기를 치르려면 인원 또는 경기 수를 변경해야 합니다.');
  if(e==='남복'&&g.some(p=>p.sex!=='M')||e==='여복'&&g.some(p=>p.sex!=='F'))throw Error(e+': 성별 구성이 맞지 않습니다.');
  if(e==='혼복'&&g.filter(p=>p.sex==='M').length!==g.filter(p=>p.sex==='F').length)throw Error('혼복에서 동일 경기 수를 배정하려면 남녀 인원이 같아야 합니다.');
  need[e]=g.length*games/size(e);
 }
 const limit=finalStart?minutes(finalStart)-restMinutes:1440,slots=[];
 for(const c of courts){const s=minutes(c.start),end=minutes(c.end);if(end<=s||!c.events.length||c.events.some(e=>!EVENTS.includes(e)))throw Error(c.name+': 예약 시간·사용 종목을 확인하세요.');for(let t=s+rallyMinutes;t+matchMinutes<=Math.min(end,limit);t+=matchMinutes)slots.push({court:c.name,start:t,end:t+matchMinutes,events:c.events})}
 slots.sort((a,b)=>a.start-b.start||a.events.length-b.events.length||a.court.localeCompare(b.court));
 const total=Object.values(need).reduce((a,b)=>a+b,0);
 if(total>slots.length)throw Error('예선 '+total+'경기에 필요한 코트 슬롯이 '+(total-slots.length)+'개 부족합니다.');
 for(const e of EVENTS)if(need[e]>slots.filter(s=>s.events.includes(e)).length)throw Error(e+' 사용 가능 코트 슬롯이 부족합니다.');
 let finals=[];
 if(finalStart){const finalTime=minutes(finalStart);const finalSlots=courts.filter(c=>minutes(c.start)<=finalTime&&minutes(c.end)>=finalTime+finalMinutes);for(const e of EVENTS.filter(e=>need[e])){const c=finalSlots.find(c=>c.events.includes(e)&&!finals.some(f=>f.court===c.name));if(!c)throw Error('동시 결승 코트가 부족합니다. 결승 시간 또는 코트 구성을 변경하세요.');finals.push({event:e,court:c.name,start:finalTime,end:finalTime+finalMinutes,a:e==='단식'?['1위']:['1위','2위'],b:e==='단식'?['2위']:['3위','4위']})}}
 return {groups,need,slots,finals,total};
}
function direct(input,p,r,deadline) {
 const counts={...p.need}, slots=p.slots, groups=Object.fromEntries(EVENTS.map(e=>[e,[]]));
 const future=slots.map((s,i)=>Object.fromEntries(EVENTS.map(e=>[e,slots.slice(i).filter(t=>t.events.includes(e)).length])));
 function solveGroups(){
  const out=[], partners=new Set(),opponents=new Set(), times=new Map();
  for(const e of EVENTS.slice().sort((a,b)=>p.groups[a].length/(size(a)||1)-p.groups[b].length/(size(b)||1))){
   const es=groups[e],g=p.groups[e],left=new Map(g.map(x=>[x.id,input.games]));if(!es.length)continue;
   let nodes=0;
   function dfs(i){
    if(i===es.length)return [...left.values()].every(n=>n===0);
    if(++nodes>3500||performance.now()>deadline)return false;
    const s=es[i],available=g.filter(x=>left.get(x.id)>0&&(times.get(x.id)||[]).every(m=>s.start-m.end>=input.restMinutes||m.start-s.end>=input.restMinutes));
    if(available.length<size(e))return false;
    // Prune players who cannot fit their remaining games even ignoring other players.
    for(const x of g){let n=0,end=-Infinity;for(const t of es.slice(i)){if(t.start-end<input.restMinutes||(times.get(x.id)||[]).some(m=>!(t.start-m.end>=input.restMinutes||m.start-t.end>=input.restMinutes)))continue;n++;end=t.end}if(n<left.get(x.id))return false;}
    const candidates=[];
    function combos(a,k,pick=[]){if(k===0){let choices=e==='단식'?[[[pick[0]],[pick[1]]]]:[[[pick[0],pick[1]],[pick[2],pick[3]]],[[pick[0],pick[2]],[pick[1],pick[3]]],[[pick[0],pick[3]],[pick[1],pick[2]]]];for(const [aa,bb] of choices){if(e==='혼복'&&[aa,bb].some(t=>t[0].sex===t[1].sex))continue;const a=aa.map(x=>x.id),b=bb.map(x=>x.id),rel=relations(a,b);if(rel.partners.some(x=>partners.has(x))||rel.opponents.some(x=>opponents.has(x)))continue;const repeated=rel.partners.filter(x=>opponents.has(x)).length+rel.opponents.filter(x=>partners.has(x)).length;let score=pick.reduce((sum,x)=>sum+left.get(x.id)*20,0)-repeated*4+r()*15;candidates.push({a,b,rel,score});}return;}for(let j=0;j<=a.length-k;j++)combos(a.slice(j+1),k-1,[...pick,a[j]])}
    combos(available,size(e));candidates.sort((a,b)=>b.score-a.score);
    for(const c of candidates.slice(0,100)){const m={event:e,a:c.a,b:c.b,court:s.court,start:s.start,end:s.end},ps=people(m);for(const id of ps){left.set(id,left.get(id)-1);if(!times.has(id))times.set(id,[]);times.get(id).push(m)}for(const key of c.rel.partners)partners.add(key);for(const key of c.rel.opponents)opponents.add(key);out.push(m);if(dfs(i+1))return true;out.pop();for(const id of ps){left.set(id,left.get(id)+1);times.get(id).pop()}for(const key of c.rel.partners)partners.delete(key);for(const key of c.rel.opponents)opponents.delete(key)}
    return false;
   }
   if(!dfs(0))return null;
  }
  return out.sort((a,b)=>a.start-b.start||a.court.localeCompare(b.court));
 }
 function alloc(i){const remaining=Object.values(counts).reduce((a,b)=>a+b,0);if(!remaining)return solveGroups();if(i>=slots.length||remaining>slots.length-i||performance.now()>deadline)return null;if(EVENTS.some(e=>counts[e]>future[i][e]))return null;const s=slots[i],required=EVENTS.filter(e=>counts[e]&&future[i][e]===counts[e]&&s.events.includes(e));if(required.length>1)return null;for(const e of shuffle(s.events.filter(e=>counts[e]&&(!required.length||required.includes(e))),r)){counts[e]--;groups[e].push(s);const x=alloc(i+1);if(x)return x;groups[e].pop();counts[e]++;}if(!required.length&&remaining<slots.length-i)return alloc(i+1);return null}
 return alloc(0);
}
export function validate(input,matches){
 const errors=[],pm=new Set(),om=new Set(),counts=new Map(),usedCourt=new Set(),intervals=new Map(),playerMap=new Map(input.players.map(p=>[p.id,p])),slotSet=new Set(plan(input).slots.map(s=>s.court+'|'+s.start+'|'+s.end));
 for(const m of matches){
  const ps=people(m),expected=size(m.event);
  if(!EVENTS.includes(m.event)||ps.length!==expected||m.a.length!==expected/2||m.b.length!==expected/2||new Set(ps).size!==ps.length)errors.push('잘못된 팀 구성');
  if(!slotSet.has(m.court+'|'+m.start+'|'+m.end)||!input.courts.find(c=>c.name===m.court)?.events.includes(m.event))errors.push('코트 예약/종목 위반');
  const k=m.court+'|'+m.start;if(usedCourt.has(k))errors.push('코트 중복');usedCourt.add(k);
  const teamSex=team=>team.map(id=>playerMap.get(id)?.sex);
  if(m.event==='남복'&&teamSex(ps).some(s=>s!=='M')||m.event==='여복'&&teamSex(ps).some(s=>s!=='F')||m.event==='혼복'&&[m.a,m.b].some(t=>teamSex(t).sort().join('')!=='FM'))errors.push('성별 구성 위반');
  for(const id of ps){if(!playerMap.get(id)?.events.includes(m.event))errors.push('등록 종목 위반: '+id);const key=id+'|'+m.event;counts.set(key,(counts.get(key)||0)+1);if(!intervals.has(id))intervals.set(id,[]);intervals.get(id).push(m);}
  const rel=relations(m.a,m.b);for(const p of rel.partners){if(pm.has(p))errors.push('파트너 중복: '+p);pm.add(p)}for(const p of rel.opponents){if(om.has(p))errors.push('상대 중복: '+p);om.add(p)}
 }
 const stats=input.players.map(p=>{const times=(intervals.get(p.id)||[]).sort((a,b)=>a.start-b.start);let gaps=times.slice(1).map((m,i)=>m.start-times[i].end);if(gaps.some(g=>g<input.restMinutes))errors.push('시간 중복/휴식 위반: '+p.id);for(const e of p.events)if(counts.get(p.id+'|'+e)!==input.games)errors.push('경기 수 위반: '+p.id+' '+e);return {id:p.id,name:p.name,total:times.length,minRest:gaps.length?Math.min(...gaps):null,times:times.map(m=>clock(m.start))}});
 return {ok:errors.length===0,errors,stats};
}
function allocatePreferred(p,input,r){
 const picked=[],left={...p.need},available=p.slots.slice();
 for(const e of EVENTS){const dedicated=shuffle(available.filter(s=>s.events.length===1&&s.events[0]===e),r).slice(0,left[e]);picked.push(...dedicated);left[e]-=dedicated.length}
 let shared=available.filter(s=>s.events.length>1);
 for(const e of EVENTS.slice().sort((a,b)=>p.groups[a].length-p.groups[b].length)){
  while(left[e]>0){
   const opts=shared.filter(s=>s.events.includes(e)).map(s=>{const near=picked.filter(t=>t.events[0]===e&&Math.abs(t.start-s.start)<input.matchMinutes+input.restMinutes).length;return {s,score:near*5+r()*8}}).sort((a,b)=>a.score-b.score);
   if(!opts.length)return null;const slot=opts[0].s;picked.push({...slot,events:[e]});shared=shared.filter(s=>s!==slot);left[e]--;
  }
 }
 return {...p,slots:picked.sort((a,b)=>a.start-b.start||a.court.localeCompare(b.court))};
}
export function generate(input,{timeMs=9000,seed=Date.now()}={}){
 const p=plan(input),r=rng(seed>>>0),deadline=performance.now()+timeMs;let attempts=0;
 while(performance.now()<deadline){attempts++;const chosen=allocatePreferred(p,input,r);const result=direct(input,chosen||p,r,Math.min(deadline,performance.now()+350));if(result){const v=validate(input,result);if(v.ok)return {status:'verified',matches:result,finals:p.finals,validation:v,attempts,needed:p.total,available:p.slots.length};}}
 return {status:'unknown',attempts,needed:p.total,available:p.slots.length,message:'제한 시간 안에 모든 조건을 충족하는 대진표를 찾지 못했습니다. 불가능이 확정된 것은 아닙니다. 다시 생성하거나 경기 시간·코트 수·휴식 조건을 조정하세요.'};
}
export function example(){const players=[];for(const [prefix,sex,event,n] of [['M','M','남복',16],['W','F','여복',12],['S','M','단식',6]])for(let i=1;i<=n;i++)players.push({id:prefix+String(i).padStart(2,'0'),name:prefix+String(i).padStart(2,'0'),sex,events:[event]});
 return {name:'테니스블라썸 KDK',players,courts:[{name:'실내 1',start:'12:00',end:'18:00',events:['남복']},{name:'실내 2',start:'12:00',end:'18:00',events:['여복']},{name:'실내 3',start:'12:00',end:'18:00',events:EVENTS},{name:'야외 A',start:'12:00',end:'16:00',events:['단식']}],games:3,matchMinutes:30,restMinutes:20,rallyMinutes:0,finalStart:'17:20',finalMinutes:35};
}
export {plan,rng};
export {direct};
