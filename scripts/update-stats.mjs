import fs from 'node:fs/promises';
import { siLeetcode, siGeeksforgeeks } from 'simple-icons';
const get=async(url,options={})=>{const r=await fetch(url,{...options,signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('HTTP '+r.status);return r.json()};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const valid=n=>Number.isInteger(n)&&n>=0;
let failures=0;
let data={};try{data=JSON.parse(await fs.readFile('data/stats.json','utf8'))}catch{}
try{
 const r=await get('https://leetcode.com/graphql',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:'query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}} userCalendar{streak submissionCalendar totalActiveDays}}}',variables:{u:'sujal_codes'}})});
 const u=r.data?.matchedUser;const counts=Object.fromEntries(u.submitStatsGlobal.acSubmissionNum.map(x=>[x.difficulty,x.count]));if(!valid(counts.All))throw Error('Missing count');
 data.lc={total:counts.All,counts,calendar:JSON.parse(u.userCalendar.submissionCalendar),streak:u.userCalendar.streak,updated:new Date().toISOString()};
}catch(e){failures++;console.warn('LeetCode:',e.message)}
try{
 const r=await get('https://gfg-stats.tashif.codes/sujaljet6bnf/stats');const p=r.data;if(r.status!=='success'||!valid(p?.totalSolved))throw Error('Unrecognized GFG response');const counts=Object.fromEntries(Object.entries(p.byDifficulty??{}).filter(([,v])=>valid(v)).map(([k,v])=>[k[0].toUpperCase()+k.slice(1),v]));data.gfg={total:p.totalSolved,counts,updated:new Date().toISOString()};
}catch(e){failures++;console.warn('GFG:',e.message)}
await fs.mkdir('data',{recursive:true});await fs.writeFile('data/stats.json',JSON.stringify(data,null,2)+'\n');

const svg=(h,body)=>'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="'+h+'" viewBox="0 0 800 '+h+'"><rect width="800" height="'+h+'" rx="16" fill="#0d1117"/><g font-family="Arial,sans-serif" fill="#c9d1d9">'+body+'</g></svg>';
const txt=(x,y,s,size=16,color='#c9d1d9',anchor='start',weight='normal')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" text-anchor="'+anchor+'" font-weight="'+weight+'">'+esc(s)+'</text>';
const rect=(x,y,w,h,fill,rx=8)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'"/>';
const colors={School:'#8b949e',Basic:'#58a6ff',Easy:'#2dd4bf',Medium:'#fbbf24',Hard:'#f87171'};
const card=(x,name,color,d,icon)=>{
 const total=d?.total;const keys=(name==='LeetCode'?['Easy','Medium','Hard']:['School','Basic','Easy','Medium','Hard']).filter(k=>d?.counts?.[k]!==0);
 let out=rect(x,156,370,340,'#161b22',14)+'<path transform="translate('+(x+20)+' 176)" fill="'+color+'" d="'+icon.path+'"/>'+txt(x+56,195,name,21,'#f0f6fc','start','bold');
 const cx=x+185,cy=263,r=48,c=2*Math.PI*r;
 out+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="#30363d" stroke-width="7"/>';
 let offset=0;for(const k of keys){const n=d?.counts?.[k];if(valid(n)&&total>0){const len=Math.min(c-offset,c*n/total);if(len>0)out+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+colors[k]+'" stroke-width="7" stroke-dasharray="'+len+' '+(c-len)+'" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 '+cx+' '+cy+')"/>';offset+=Math.max(0,len)}}
 out+=txt(cx,270,valid(total)?total:'—',32,'#f0f6fc','middle','bold')+txt(cx,289,'Solved',12,'#8b949e','middle');
 keys.forEach((k,i)=>{const y=337+i*26,n=d?.counts?.[k];out+=txt(x+20,y,k,13,colors[k])+txt(x+350,y,valid(n)?n:'—',13,'#f0f6fc','end','bold')+rect(x+90,y-9,210,6,'#30363d',3);if(valid(n)&&total>0)out+=rect(x+90,y-9,210*Math.min(1,n/total),6,colors[k],3)});
 return out+txt(x+20,482,d?.updated?'Updated '+d.updated.slice(0,10):'Awaiting verified data',11,'#8b949e');
};
const both=valid(data.lc?.total)&&valid(data.gfg?.total),sum=both?data.lc.total+data.gfg.total:0;
let top=rect(20,16,760,126,'#161b22',14)+txt(400,42,'PROBLEMS SOLVED ACROSS PLATFORMS',13,'#8b949e','middle','bold')+txt(400,94,both?sum:'—',48,'#58a6ff','middle','bold')+rect(44,108,712,7,'#30363d',3);
if(sum>0){const w=712*data.lc.total/sum;top+=rect(44,108,w,7,'#ffa116',3)+rect(44+w,108,712-w,7,'#2fbc70',3)}
top+=txt(44,132,'LeetCode · '+(data.lc?.total??'—'),12,'#ffa116')+txt(756,132,'GFG · '+(data.gfg?.total??'—'),12,'#2fbc70','end');
const streak=rect(20,510,760,66,'#161b22',14)+txt(42,536,'CONSISTENCY',12,'#8b949e','start','bold')+txt(42,558,'LeetCode reported streak',15)+txt(756,552,(data.lc?.streak??'—')+' days',28,'#ffa116','end','bold');
await fs.writeFile('assets/coding-stats.svg',svg(592,top+card(20,'LeetCode','#ffa116',data.lc,siLeetcode)+card(410,'GeeksforGeeks','#2fbc70',data.gfg,siGeeksforgeeks)+streak));
const palette=['#21262d','#0e4429','#006d32','#26a641','#39d353'];
const end=new Date();end.setUTCHours(0,0,0,0);const start=new Date(end);start.setUTCDate(start.getUTCDate()-363);start.setUTCDate(start.getUTCDate()-start.getUTCDay());
let cells='',labels='',lastMonth=-1,active=0;
for(let t=start.getTime(),i=0;t<=end.getTime();t+=86400000,i++){const date=new Date(t),col=Math.floor(i/7),x=24+col*14.2,y=65+i%7*14;const n=Number(data.lc?.calendar?.[String(t/1000)]??0);if(n>0)active++;if(date.getUTCMonth()!==lastMonth&&i%7===0){lastMonth=date.getUTCMonth();labels+=txt(x,53,date.toLocaleString('en',{month:'short',timeZone:'UTC'}),10,'#8b949e')}cells+='<rect x="'+x+'" y="'+y+'" width="11" height="11" rx="2" fill="'+palette[Math.max(0,Math.min(4,Math.floor(n)||0))]+'"><title>'+date.toISOString().slice(0,10)+': '+n+' submissions</title></rect>'}
let legend=txt(626,181,'Less',10,'#8b949e');palette.forEach((c,i)=>legend+=rect(655+i*15,172,11,11,c,2));legend+=txt(735,181,'More',10,'#8b949e');
await fs.writeFile('assets/leetcode-heatmap.svg',svg(204,txt(24,30,'Consistency matters.',22,'#f0f6fc','start','bold')+(data.lc?.calendar?labels+cells+txt(24,181,active+' active days in displayed period',12,'#8b949e')+legend:txt(24,90,'Awaiting verified calendar data'))));
if(failures) { console.warn(failures+' platform refresh(es) failed; cached data retained'); process.exitCode=1; }
