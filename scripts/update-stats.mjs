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
const txt=(x,y,s,size=16,color='#c9d1d9')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'">'+esc(s)+'</text>';
const card=(x,name,color,d,logo)=>'<rect x="'+x+'" y="112" width="370" height="280" rx="12" fill="#161b22" stroke="#30363d"/>'+logo+txt(x+58,145,name,20,color)+txt(x+22,202,d?.total??'Unavailable',38,'#f0f6fc')+txt(x+22,225,'Problems solved',14)+(name==='GeeksforGeeks'?['School','Basic','Easy','Medium','Hard']:['Easy','Medium','Hard']).map((k,i)=>txt(x+22,254+i*22,k+': '+(d?.counts?.[k]??'—'),14)).join('')+txt(x+22,380,d?.updated?'Updated '+d.updated.slice(0,10):'Awaiting verified data',12,'#8b949e');
const logo=(x,icon,color)=>'<path transform="translate('+x+' 125)" fill="'+color+'" d="'+icon.path+'"/>';
const lcLogo=logo(40,siLeetcode,'#ffa116');
const gfgLogo=logo(430,siGeeksforgeeks,'#2fbc70');
const both=valid(data.lc?.total)&&valid(data.gfg?.total);
await fs.writeFile('assets/coding-stats.svg',svg(430,txt(24,32,'PROBLEMS SOLVED ACROSS PLATFORMS',14,'#8b949e')+txt(24,80,both?data.lc.total+data.gfg.total:'Awaiting both platforms',both?42:24,'#58a6ff')+card(20,'LeetCode','#ffa116',data.lc,lcLogo)+card(410,'GeeksforGeeks','#2fbc70',data.gfg,gfgLogo)+txt(24,415,'LeetCode streak: '+(data.lc?.streak??'—')+' days',14)));
let cells='';const end=new Date();end.setUTCHours(0,0,0,0);const start=new Date(end);start.setUTCDate(start.getUTCDate()-363);for(let i=0;i<364;i++){const t=start.getTime()+i*86400000;const n=data.lc?.calendar?.[String(t/1000)]??0;cells+='<rect x="'+(20+Math.floor(i/7)*14.6)+'" y="'+(55+i%7*14)+'" width="11" height="11" rx="2" fill="'+['#21262d','#0e4429','#006d32','#26a641','#39d353'][Math.min(4,n)]+'"/>'}
await fs.writeFile('assets/leetcode-heatmap.svg',svg(180,txt(20,30,'LeetCode activity · last 364 days',20,'#58a6ff')+(data.lc?.calendar?cells:txt(20,85,'Awaiting verified calendar data'))+txt(20,165,data.lc?.updated?'Last successful refresh: '+data.lc.updated.slice(0,10):'No data fetched yet',12,'#8b949e')));

if(failures) { console.warn(failures+' platform refresh(es) failed; cached data retained'); process.exitCode=1; }
