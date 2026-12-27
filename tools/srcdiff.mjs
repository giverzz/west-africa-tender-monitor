// 对比两次来源快照的可见文本行：node tools/srcdiff.mjs <旧目录> <新目录>
import fs from 'node:fs';
const [a,b]=process.argv.slice(2);
const t=f=>new Set(fs.readFileSync(f,'utf8').replace(/<(script|style)[\s\S]*?<\/\1>/gi,'').replace(/<[^>]+>/g,'\n').split('\n').map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean));
for(const f of fs.readdirSync(b).filter(f=>f.endsWith('.html'))){ if(!fs.existsSync(`${a}/${f}`)){console.log('##',f,'无旧快照',fs.statSync(`${b}/${f}`).size);continue}
 const o=t(`${a}/${f}`),n=[...t(`${b}/${f}`)].filter(x=>!o.has(x)); console.log('##',f,'新增行',n.length); for(const x of n.slice(0,12))console.log('   +',x.slice(0,220)); }
