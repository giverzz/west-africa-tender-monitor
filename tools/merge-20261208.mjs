import fs from 'fs';
const f='data/master.json';const m=JSON.parse(fs.readFileSync(f,'utf8'));
const now=new Date().toISOString();const today='2026-12-08';
const started=process.argv[2];
// 1.5
m.items=m.items.filter(i=>i.id!=='88733ab19167'); // 诊所家具采购，非工程
for(const i of m.items){
 if(i.id==='91c125cb3191'){Object.assign(i,{title:'巴托尔（Battor）市场24间锁式商铺、厕所、钻孔水井、电气安装及收费亭/岗亭建设',location:'加纳沃尔特大区北通古区（Battor）',scope:'建设1栋2层24间锁式商铺，含8个厕位、1口钻孔水井、电气安装、1个收费站和1个保安岗亭（属地方政府市场基础设施，规模小）。',sectors:['建筑基础设施'],action:'登录 GHANEPS 下载招标文件，核实资格、保证金与工程量；属国内竞争性招标，外资承包商需确认是否可参与。',risk:'来自 GHANEPS 官方列表，工程范围依据标题整理，金额未披露，需以招标文件为准。',verified_at:today,verified_note:'2026-12-08 复核原标题并整理中文信息'});delete i.auto_ingested;}
 if(i.id==='18f0c806f584'){Object.assign(i,{title:'沃尔特大区 Keta 高中及 Dzodze-Penyi 高中校舍建设与修缮（STARR-J 项目）',location:'加纳沃尔特大区',scope:'世界银行资助 STARR-J 项目下 20 所高中校舍升级（10 个标包）中的本标包：Keta SHTS 与 Dzodze-Penyi SHS 的校舍建设与修缮。',sectors:['建筑基础设施'],action:'下载招标文件，核实本标包（UPG-L9）工程量、资格要求和投标保证金；截止时间按公告为 GMT 2027-01-14 10:00。',risk:'世行资助国内竞争性招标，需满足资格与本地经验要求；金额未披露。',verified_at:today,verified_note:'2026-12-08 复核世行原公告并整理中文信息'});delete i.auto_ingested;}
}
const set=(kw,status,note)=>{for(const s of m.sources){if((s.name||'').includes(kw)){s.status=status;s.checked_at=now;s.note=note;}}};
set('GHANEPS','访问失败','本机 2026-12-08 抓取两次均返回 HTTP 503；当日云端 GitHub Actions（07:30 UTC）已读取并新增，既有记录保持原样。');
set('世界银行 Business','已核验并更新','wb-fetch 读取加纳/多哥/尼日利亚各 80 条，工程类候选 12 条，其中 10 条已收录；新增候选 2 条（尼日利亚 AGILE 计算机/数码设备采购）属 IT 设备，已排除。');
set('世界银行 Procurement','已核验并更新','同 Business Opportunities，由 wb-fetch 覆盖，无新增工程类公告。');
set('DGMarket','未获授权','2026-12-08 ego 浏览器访问 DGMarket 出现安全验证页面，未读取、不绕过；保留既有 DGMarket 记录及核验日期。');
m.meta.dgmarket_authorized=false;
m.meta.last_run={started_at:started,finished_at:now,result:'失败',note:'GHANEPS 本机抓取返回 503（云端 07:30 UTC 已成功读取 GHANEPS 与世界银行）；世界银行本机读取成功；DGMarket 遇安全验证未读取；其余来源本次未逐条筛查，保持原状态。已复核云端自动收录 3 条（翻译 2 条、删除 1 条非工程）。'};
fs.writeFileSync(f,JSON.stringify(m,null,2));
