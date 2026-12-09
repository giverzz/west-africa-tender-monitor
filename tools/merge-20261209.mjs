import fs from 'fs';import crypto from 'crypto';
const f='data/master.json';const m=JSON.parse(fs.readFileSync(f,'utf8'));
const g=JSON.parse(fs.readFileSync('data/ghaneps.json','utf8'));
const w=JSON.parse(fs.readFileSync('data/wb-candidates.json','utf8'));const wc=w.candidates||w.items||w;
const started=process.argv[2];const now=new Date().toISOString();const today='2026-12-09';
const before=m.items.length;
m.items=m.items.filter(i=>i.id!=='88733ab19167'); // Nungua 诊所家具采购，非工程（云端第 3 次收录）
const removed=before-m.items.length;
const cc=m.items.find(i=>i.id==='e07818755343');
if(cc){Object.assign(cc,{title:'海岸角（Cape Coast）北区分区办公楼建设',location:'加纳中部大区海岸角市',scope:'海岸角市议会北区分区（North Sub-Metro）办公楼新建工程（地方政府办公建筑，规模较小）。',sectors:['建筑基础设施'],action:'登录 GHANEPS 下载招标文件，核实资格、保证金与工程量；属国内竞争性招标，外资承包商需确认是否可参与。',risk:'来自 GHANEPS 官方列表，工程范围依据标题整理，金额未披露，需以招标文件为准。',verified_at:today,verified_note:'2026-12-09 复核 GHANEPS 官方列表原标题并整理中文信息'});delete cc.auto_ingested;}
const rows=Object.fromEntries(g.rows.map(r=>[r.resourceId,r]));
const add=[
 ['4194116','达格贝（Dangbe）社区卫生服务站（CHPS）及两居室职工宿舍建设与家具配置','加纳北部大区纳农巴北市（Dangbe）','新建 1 座社区卫生规划与服务站（CHPS）及 1 栋两居室职工宿舍，并配置家具（标题编号 57，属市议会系列标包之一，规模小）。'],
 ['4193135','萨邦·宗戈（Saabong Zngo）社区卫生服务站（CHPS）及职工宿舍建设','加纳博诺大区贝雷库姆东市（Saabong Zngo）','新建 1 座社区卫生规划与服务站（CHPS）及职工宿舍（地方政府小型医疗建筑）。'],
 ['4193995','贝雷库姆两层 10 间办公综合楼二期及室外工程','加纳博诺大区贝雷库姆','1 栋两层、10 间办公综合楼的二期建设及室外配套工程（地方政府办公建筑续建）。'],
];
let added=0;
for(const [rid,title,loc,scope] of add){const r=rows[rid];if(!r||m.items.some(i=>i.url===r.url))continue;
 m.items.push({location:loc,ref_no:'',amount:'未披露',dgmarket_url:'',dgmarket:false,funder:'',conditions:'',
  action:'登录 GHANEPS 下载招标文件，核实资格、保证金与工程量；属国内竞争性招标，外资承包商需确认是否可参与。',
  risk:'来自 GHANEPS 官方列表，工程范围依据标题整理，金额未披露，需以招标文件为准。',
  verified_at:today,terminal_at:null,added_at:now,id:crypto.createHash('sha1').update(r.url).digest('hex').slice(0,12),
  title,title_original:r.title_original,country:'GH',sectors:['建筑基础设施'],sector_raw:'GHANEPS 列表（本机人工分类）',entity:r.entity,scope,
  stage:'正式招标',stage_note:r.procedure,published_at:r.published_at,deadline:r.deadline,url:r.url,origin:'GHANEPS',origin_type:'政府官方',
  discovery:'GHANEPS 当前招标列表（本机任务）',verified_note:'2026-12-09 GHANEPS 官方列表读取'});added++;}
const rid=new Set(g.rows.map(r=>r.resourceId));const wurls=new Set(wc.map(r=>r.url));
let upd=0;for(const i of m.items){const k=(i.url||'').match(/ghaneps.*resourceId=(\d+)/)?.[1];if((k&&rid.has(k))||wurls.has(i.url)){if(i.verified_at!==today){i.verified_at=today;upd++}}}
const set=(id,s,note)=>{const x=m.sources.find(y=>y.id===id);if(x){x.status=s;x.checked_at=now;x.note=note}else console.log('no source',id)};
const ok='2026-12-09 本机 HTTP 200 可访问，未逐条筛查';
for(const id of ['ppa','nocopo','nep','ungm','lsppa','dnccp-awards'])set(id,'可访问，未逐条筛查',ok);
set('mrh','可访问，未逐条筛查','2026-12-09 首页 HTTP 200；招标列表由脚本加载，静态读取无条目，未逐条筛查');
set('dnccp','可访问，未逐条筛查','2026-12-09 首页 HTTP 200；招标列表由脚本加载，静态读取无条目，未逐条筛查');
set('ceet','可访问，未逐条筛查','2026-12-09 HTTP 200，但静态页面未读出公告条目，未逐条筛查');
set('osmapt','可访问，未逐条筛查','2026-12-09 HTTP 200，仅读到首页与登录入口，未读出公告条目，未逐条筛查');
set('bpp','可访问，未逐条筛查','2026-12-09 HTTP 200，站点可达，未逐条筛查');
set('nddc','可访问，未逐条筛查','2026-12-09 HTTP 200，但页面仅约 0.8 KB（脚本加载），未读出公告条目，未逐条筛查');
set('rea','已核验无新增','2026-12-09 招标页显示 “There are currently no tenders matching your search criteria”，无开放招标');
set('intercom','已核验无新增','2026-12-09 读取招标列表：PRIMA-TOGO（FIDA）乡村道路 117.7 km 设计研究与 205.1 km 施工监理咨询意向征集分别于 2026-08-03、2026-06-02 发布且未注明截止日期，无法确认仍开放，未收录；CEET 路灯材料限制性招标（AOR 015，2026-08-31）仅限洛美区青年与女性企业且为货物供货，未收录；CEET Lomé B 开关柜更换已截止；无新增');
set('afdb','访问失败','2026-12-09 返回 HTTP 403');set('afdb-gpn','访问失败','2026-12-09 返回 HTTP 403');
set('ghaneps','已核验并更新',`2026-12-09 本机读取 8 页 80 行；新增 3 条工程招标（纳农巴北 Dangbe CHPS、贝雷库姆东 Saabong Zngo CHPS、贝雷库姆办公楼二期，均为云端 07:30 后发布）；复核翻译云端收录的 Cape Coast 北区办公楼 1 条；删除云端再次收录的 Nungua 诊所家具采购 ${removed} 条（已在自动收录规则中排除 “Furnishing of” 开头标题）；其余未在库公告为车辆、家具、IT、医疗设备、餐饮、废物收集等非工程采购，或已截止的小型工程`);
const wbn=`2026-12-09 本机读取加纳/多哥/尼日利亚开放工程类候选 ${wc.length} 条；10 条已在库并刷新核验日期；2 条（卡诺州、阿达马瓦州 AGILE 学校电脑/投影等数字设备供货）为 IT 采购，已排除；无新增`;
set('wb-opps','已核验无新增',wbn);set('wb-proc','已核验无新增',wbn);
set('dgmarket','未获授权','2026-12-09 ego 浏览器读取时 DGMarket 显示安全验证页面，未读取、未绕过、未输入账号；保留既有 DGMarket 记录及其核验日期');
m.meta.dgmarket_authorized=false;
const fin=new Date().toISOString();
m.meta.last_run={started_at:started,finished_at:fin,result:'成功',runner:'本机任务',note:`GHANEPS、世界银行已读取；新增 ${added} 条，翻译云端收录 1 条，删除非工程 ${removed} 条，刷新核验 ${upd} 条；DGMarket 遇安全验证未读取；AfDB 403；其余来源可访问但多数未逐条筛查。`};
m.meta.last_success_at=fin;
fs.writeFileSync(f,JSON.stringify(m,null,2));console.log({added,removed,upd,total:m.items.length});
