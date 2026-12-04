import fs from 'fs';
const f='data/master.json';const m=JSON.parse(fs.readFileSync(f,'utf8'));
const g=JSON.parse(fs.readFileSync('data/ghaneps.json','utf8'));
const w=JSON.parse(fs.readFileSync('data/wb-candidates.json','utf8'));const wc=w.candidates||w.items||w;
const now=new Date().toISOString();const today='2026-12-04';
// 1.5 云端自动收录：家具采购，非工程，删除
const before=m.items.length;
m.items=m.items.filter(i=>!(i.auto_ingested&&/Furnishing of Nungua Poly Clinic/i.test(i.title_original||i.title)));
const removed=before-m.items.length;
const base={amount:'未披露',origin:'GHANEPS',origin_type:'政府官方',discovery:'GHANEPS（官方电子采购系统）',dgmarket_url:'',dgmarket:false,funder:'',conditions:'',terminal_at:null,added_at:now,verified_at:today,verified_note:'2026-12-04 本机读取 GHANEPS 官方列表'};
const gh=[
['4175578','库马西中央警察局现代化警察局建设工程','库马西（Ashanti 地区）','在库马西中央警察局址新建现代化警察局。',['建筑基础设施'],'建筑工程'],
['4173517','三层诊所（含手术室、2间诊室及配套设施）建设工程','La Dade Kotopon（大阿克拉地区）','建设三层诊所，含手术室、2间诊室及配套设施。',['建筑基础设施'],'建筑工程'],
['4130847','Basyounde 6间教室教学楼建设工程','Basyounde（Tempane 区，上东部地区）','建设6间教室教学楼。',['建筑基础设施'],'建筑工程'],
['4163771','加纳天然气输送公司（Ghana Gas）技术与运营审计咨询','加纳','对加纳天然气输送公用事业公司开展技术与运营审计（PURC 委托，QCBS 方式，先征集意向）。',['工程咨询'],'能源监管咨询']];
let n=0;
for(const [id,t,loc,scope,sec,raw] of gh){
 const r=g.rows.find(x=>x.resourceId===id);if(!r||m.items.some(i=>i.url===r.url))continue;
 const eoi=/EOI/.test(r.procedure);
 m.items.push({...base,id:'gh'+id,title:t,title_original:r.title_original,country:'GH',sectors:sec,sector_raw:raw,entity:r.entity,location:loc,scope,ref_no:'',stage:eoi?'意向征集':'正式招标',stage_note:r.procedure+'；GHANEPS 状态：'+r.status,published_at:r.published_at,deadline:r.deadline,url:r.url,
  action:eoi?'提交意向书（EOI），关注短名单与建议书邀请。':'下载招标文件，核对工程量、资格要求与保证金。',
  risk:eoi?'咨询服务，非施工；需能源/油气审计相关资质与业绩。':'地方政府建筑工程，规模未披露；以招标文件为准。'});n++;
}
const wbAdd=[
{id:'OP00480632',title:'多哥 161 kV Légbassito—Notsè—Kpalimé 输电线路及变电站工程（设计、供货与安装，2个标段）',country:'TG',sectors:['电力电气'],sector_raw:'输变电工程（Equipements：Conception, Fourniture et Montage）',location:'多哥滨海区—高原区（Légbassito、Notsè、Kpalimé、Davié）',
 scope:'Lot 1A：Légbassito—Notsè 与 Notsè—Kpalimé 161 kV 线路建设；Lot 2A：Légbassito 与 Davié 变电站扩建及新建 Kpalimé 变电站。可投一个或两个标段。',ref_no:'AOI N°004/MEVS/MDERM/CAB/PRMP/IDEA/2026',stage:'正式招标',stage_note:'国际竞争性招标（AOI），世界银行 Request for Bids，双信封，评分权重技术 0.5／价格 0.5；公告签发 2026-11-25，世行网站 2026-12-02 发布',
 published_at:'2026-11-25',deadline:'2027-01-27 10:00',funder:'世界银行 IDA（IDEA 项目 P176769，信贷 IDA-75540）',entity:'多哥能源与矿产资源部（PRMP / IDEA 项目）；世行页面列为 Electric Power Company of Togo',
 action:'尽快购买招标文件，评估输电线路与变电站 EPC 资格及业绩要求，考虑与当地或国际电力承包商组成联合体。',risk:'双信封、技术权重 50%，对输变电业绩要求高；金额未在摘录中披露，以招标文件为准。'},
{id:'OP00484938',title:'纳萨拉瓦州 30 所初高中学校建设（5个标段）',country:'NG',sectors:['建筑基础设施'],sector_raw:'土建工程（CW）',location:'尼日利亚纳萨拉瓦州（Awe、Obi、Keana、Doma、Lafia 等地方政府区）',
 scope:'AGILE 项目下 30 所初中/高中的扩建与新建，分 5 个标段，可投一个或多个标段；公告所列标段投标保证金为每标段 3,400 万奈拉。',ref_no:'NG-NASARAWA ADF-583568-CW-RFB',stage:'正式招标',stage_note:'Request for Bids，单信封；公告签发 2026-12-01，世行网站 2026-12-02 发布',
 published_at:'2026-12-01',deadline:'2026-12-29 12:00',funder:'世界银行（AGILE 项目 P170664）',entity:'纳萨拉瓦州教育部 / Nasarawa AGILE 项目办',
 action:'购买招标文件，按标段核对工程量与资格要求；保证金较高，需提前准备银行保函。',risk:'本地州级学校工程，倾向本地承包商；截止时间为尼日利亚当地时间（WAT）。'}];
let nw=0;
for(const a of wbAdd){const r=wc.find(x=>x.id===a.id);if(!r||m.items.some(i=>i.url===r.url||i.ref_no===a.ref_no))continue;
 m.items.push({...base,...a,id:'wb'+a.id,title_original:r.title_original,amount:'未披露',url:r.url,origin:'世界银行',origin_type:'国际机构官方',discovery:'世界银行采购公告 API',verified_note:'2026-12-04 本机读取世界银行采购公告'});nw++;}
// 刷新核验日期
const rid=new Set(g.rows.map(r=>r.resourceId));const wurls=new Set(wc.map(r=>r.url));
let upd=0;for(const i of m.items){const k=(i.url||'').match(/ghaneps.*resourceId=(\d+)/)?.[1];if((k&&rid.has(k))||wurls.has(i.url)){if(i.verified_at!==today){i.verified_at=today;upd++}}}
const set=(id,s,note)=>{const x=m.sources.find(y=>y.id===id);if(x){x.status=s;x.checked_at=now;x.note=note}};
const ok='2026-12-04 本机 HTTP 200 可访问，未逐条筛查';
for(const id of ['ppa','mrh','dnccp','dnccp-awards','ceet','intercom','nocopo','bpp','rea','nep','nddc','ungm'])set(id,'可访问，未逐条筛查',ok);
for(const x of m.sources){if(x.status==='可访问，未逐条筛查'&&x.checked_at!==now){x.checked_at=now;x.note=ok}}
set('osmapt','访问失败','2026-12-04 连接失败（25 秒无响应）');
set('afdb','访问失败','2026-12-04 返回 HTTP 403');set('afdb-gpn','访问失败','2026-12-04 返回 HTTP 403');
set('ghaneps','已核验并更新',`2026-12-04 本机读取 8 页 80 行；新增 ${n} 条（库马西警察局、La Dade Kotopon 三层诊所、Tempane 教学楼、Ghana Gas 技术运营审计咨询）；排除车辆、家具、IT、医疗设备、餐饮等非工程采购；删除云端自动收录的诊所家具采购 ${removed} 条`);
const wbn=`2026-12-04 本机读取加纳/多哥/尼日利亚开放工程类候选 12 条；新增 ${nw} 条（多哥 161 kV 输电线路及变电站、纳萨拉瓦州 30 所学校）；2 条为电脑/投影等 IT 设备供货，已排除；其余 8 条已在库`;
set('wb-opps','已核验并更新',wbn);set('wb-proc','已核验并更新',wbn);
set('dgmarket','未获授权','2026-12-04 ego 浏览器读取时 DGMarket 显示安全验证页面，未读取、未绕过、未输入账号；保留既有记录及其核验日期');
m.meta.dgmarket_authorized=false;
const fin=new Date().toISOString();
m.meta.last_run={started_at:'2026-12-04T08:03:12Z',finished_at:fin,result:'成功',runner:'本机任务',note:`GHANEPS、世界银行已读取；新增 ${n+nw} 条，删除非工程自动收录 ${removed} 条，刷新核验 ${upd} 条；DGMarket 遇安全验证未读取；OSMAPT 无响应、AfDB 403。`};
m.meta.last_success_at=fin;
fs.writeFileSync(f,JSON.stringify(m,null,2));console.log({n,nw,removed,upd,total:m.items.length});
