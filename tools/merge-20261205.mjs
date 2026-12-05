import fs from 'fs';
const f='data/master.json';const m=JSON.parse(fs.readFileSync(f,'utf8'));
const g=JSON.parse(fs.readFileSync('data/ghaneps.json','utf8'));
const w=JSON.parse(fs.readFileSync('data/wb-candidates.json','utf8'));const wc=w.candidates||w.items||w;
const now=new Date().toISOString();const today='2026-12-05';
const rid=new Set(g.rows.map(r=>r.resourceId));
// 1.5 云端自动收录
const before=m.items.length;
m.items=m.items.filter(i=>!(i.auto_ingested&&/Furnishing of Nungua Poly Clinic/i.test(i.title_original||i.title)));
const removed=before-m.items.length;
const tr={
 '4176283':{title:'Medie—Kotoku 公路 4.0×2.5 米箱涵建设工程',location:'Medie（Ga West 市，大阿克拉地区）',scope:'在 Medie—Kotoku 公路上建设 4.0 m × 2.5 m 箱涵。',sectors:['道路桥梁'],sector_raw:'道路排水结构（箱涵）'},
 '4176434':{title:'Medie 镇卫生改善排水工程',location:'Medie（Ga West 市，大阿克拉地区）',scope:'为改善 Medie 镇卫生状况实施排水沟渠工程。',sectors:['水利灌溉','建筑基础设施'],sector_raw:'市政排水工程'},
 '4176350':{title:'Medie 镇防洪优先排水工程',location:'Medie（Ga West 市，大阿克拉地区）',scope:'在 Medie 镇实施优先排水工程以缓解洪涝风险。',sectors:['水利灌溉','建筑基础设施'],sector_raw:'市政防洪排水工程'}};
let tn=0;
for(const i of m.items){const k=(i.url||'').match(/resourceId=(\d+)/)?.[1];
 if(i.auto_ingested&&k&&tr[k]){Object.assign(i,tr[k]);
  i.action='下载 GHANEPS 招标文件，核对工程量、资格要求与投标保证金；三个 Medie 项目同一采购方、同日截止，可统筹投标。';
  i.risk='市级小型土建工程，金额未披露，倾向本地承包商；以招标文件为准。';
  i.verified_note=(rid.has(k)?'2026-12-05 本机读取 GHANEPS 官方列表仍在，':'2026-12-05 ')+'中文标题与范围按原公告标题整理';
  delete i.auto_ingested;tn++;}}
// 刷新核验日期
const wurls=new Set(wc.map(r=>r.url));
let upd=0;for(const i of m.items){const k=(i.url||'').match(/ghaneps.*resourceId=(\d+)/)?.[1];if((k&&rid.has(k))||wurls.has(i.url)){if(i.verified_at!==today){i.verified_at=today;upd++}}}
const set=(id,s,note)=>{const x=m.sources.find(y=>y.id===id);if(x){x.status=s;x.checked_at=now;x.note=note}};
const ok='2026-12-05 本机 HTTP 200 可访问，未逐条筛查';
for(const id of ['ppa','mrh','dnccp-awards','ceet','intercom','nocopo','bpp','nep','nddc','ungm','lsppa'])set(id,'可访问，未逐条筛查',ok);
set('dnccp','可访问，未逐条筛查','2026-12-05 首页可访问（最新仅见 2026-05 采购计划 PPM）；「Avis d’appel d’offres」列表由脚本加载，静态读取无条目，未逐条筛查');
set('rea','已核验无新增','2026-12-05 招标页显示 “There are currently no tenders matching your search criteria”，无开放招标');
set('osmapt','访问失败','2026-12-05 连接失败（25 秒无响应）');
set('afdb','访问失败','2026-12-05 返回 HTTP 403');set('afdb-gpn','访问失败','2026-12-05 返回 HTTP 403');
set('ghaneps','已核验并更新',`2026-12-05 本机读取 8 页 80 行；云端自动收录的 3 条 Medie 排水/箱涵工程已译中文并核验；删除云端再次收录的诊所家具采购 ${removed} 条；其余 33 条未在库公告均为车辆、家具、IT、医疗设备、餐饮、废物收集等非工程采购，未新增`);
const wbn='2026-12-05 本机读取加纳/多哥/尼日利亚开放工程类候选 12 条；10 条已在库并刷新核验日期；2 条（卡诺州、阿达马瓦州 AGILE 学校电脑/投影等数字设备供货）为 IT 采购，已排除；无新增';
set('wb-opps','已核验无新增',wbn);set('wb-proc','已核验无新增',wbn);
set('dgmarket','未获授权','2026-12-05 ego 浏览器读取时 DGMarket 显示安全验证页面，未读取、未绕过、未输入账号；保留既有记录及其核验日期');
m.meta.dgmarket_authorized=false;
const fin=new Date().toISOString();
m.meta.last_run={started_at:'2026-12-05T08:01:14Z',finished_at:fin,result:'成功',runner:'本机任务',note:`GHANEPS、世界银行已读取；新增 0 条，译校云端收录 ${tn} 条，删除非工程自动收录 ${removed} 条，刷新核验 ${upd} 条；DGMarket 遇安全验证未读取；OSMAPT 无响应、AfDB 403。`};
m.meta.last_success_at=fin;
fs.writeFileSync(f,JSON.stringify(m,null,2));console.log({tn,removed,upd,total:m.items.length});
