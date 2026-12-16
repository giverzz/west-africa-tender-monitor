import fs from 'fs';
const p='data/master.json';const m=JSON.parse(fs.readFileSync(p,'utf8'));
const now=new Date().toISOString();const today='2026-12-16';
const tr={
 e3ca4e192ec6:{title:'曼蓬-阿散蒂 Kofiase 综合诊所一层续建与竣工（I-B 期）',sectors:['建筑基础设施'],location:'加纳阿散蒂区曼蓬 Kofiase',scope:'Kofiase 综合诊所一层的续建与竣工工程（I-B 期），国内竞争性招标。',risk:'区县级小型土建工程，倾向本地承包商；金额未披露，以招标文件为准。'},
 '6402b46eb3e0':{title:'Woraso-B 2 间幼儿园教室楼及附属设施、1 口机井建设',sectors:['建筑基础设施','水利灌溉'],location:'加纳阿散蒂区曼蓬市（Woraso-B）',scope:'建设 2 间幼儿园教室楼及附属设施，并配 1 口机械化水井，国内竞争性招标。',risk:'区县级小型土建工程，倾向本地承包商；金额未披露，以招标文件为准。'},
 '7e882d506804':{title:'Bunuso 小学 6 间教室楼及附属设施、1 口机井建设',sectors:['建筑基础设施','水利灌溉'],location:'加纳阿散蒂区曼蓬市（Bunuso）',scope:'建设 1 栋 6 间教室楼及附属设施，并配 1 口机械化水井，国内竞争性招标。',risk:'区县级小型土建工程，倾向本地承包商；金额未披露，以招标文件为准。'}};
let upd=0;
for(const i of m.items){const t=tr[i.id];if(!t)continue;Object.assign(i,t,{action:'登录 GHANEPS 下载招标文件，核实资格、保证金与工程量；截止 '+i.deadline+'。',verified_at:today,verified_note:'2026-12-16 依 GHANEPS 官方列表条目翻译复核（未下载招标文件）'});delete i.auto_ingested;upd++;}
const S=(k,status,note)=>{const s=m.sources.find(x=>x.name.includes(k));if(s){s.status=status;s.checked_at=now;s.note=note;}};
S('GHANEPS','已核验并更新','读取 8 页共 80 条；云端已自动收录 3 条加纳区县级土建招标，本机完成中文翻译复核。');
S('世界银行 Business','已核验无新增','wb-fetch 读取：GH/TG/NG 各 80 条，候选 12 条，其中 10 条已收录，2 条为 AGILE 项目 IT 设备采购，非工程范围，未收录。');
S('世界银行 Procurement','已核验无新增','同上，新增 0。');
S('DGMarket','未获授权','2026-12-16 ego 浏览器访问 DGMarket 出现安全验证页，按规则未绕过、未输入任何信息；既有 DGMarket 记录保持原核验日期。');
m.meta.dgmarket_authorized=false;
m.meta.last_run={started_at:'2026-12-16T08:02:16Z',finished_at:now,result:'成功',runner:'本机任务',note:`GHANEPS 与世界银行读取成功；翻译复核 ${upd} 条自动收录记录；DGMarket 遇安全验证未读取；其余来源本次未逐条筛查，记录保持原样。`};
m.meta.last_success_at=now;
fs.writeFileSync(p,JSON.stringify(m,null,1));console.log('upd',upd);
