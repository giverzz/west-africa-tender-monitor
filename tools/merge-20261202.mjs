import fs from 'fs';
const f='data/master.json';const m=JSON.parse(fs.readFileSync(f,'utf8'));
const now=new Date().toISOString();
const before=m.items.length;
m.items=m.items.filter(i=>!(i.auto_ingested&&/Furnishing of Nungua/i.test(i.title_original||i.title)));
const removed=before-m.items.length;
let upd=0;
for(const i of m.items){
 if(!i.auto_ingested)continue;
 if(/Rabbah/.test(i.title_original)){
  Object.assign(i,{title:'Rabbah灌溉工程现代化设计复核与施工监理咨询服务',location:'尼日尔州（Niger State）',scope:'世行SPIN项目：Rabbah灌溉工程现代化的设计复核与施工监理咨询（咨询公司遴选，QCBS）。',sectors:['水利灌溉','工程咨询'],action:'提交意向书（EOI），准备公司资质与同类监理业绩；截止前核对公告正文。',risk:'意向征集阶段，仅为短名单入围；截止时刻以公告正文为准（官方列表 12:00）。'});
 } else if(/23 Secondary Schools/.test(i.title_original)){
  Object.assign(i,{title:'凯比州23所中学建设（含4所初中、19所高中，分1-4标段）',location:'尼日利亚凯比州（Kebbi State）',scope:'世行AGILE项目：23所中学新建工程，分4个标段，单信封招标。',sectors:['建筑基础设施'],action:'下载招标文件，核对各标段资格要求（业绩、财务、保函）与工程量，评估是否联合体投标。',risk:'截止时间 2026-12-30 12:00（当地时间，WAT）；以公告正文为准。'});
 } else continue;
 delete i.auto_ingested;i.verified_note='2026-12-02 本机核对世界银行公告并补全中文信息';upd++;
}
const set=(n,s,note)=>{const x=m.sources.find(y=>y.name===n);if(x){x.status=s;x.checked_at=now;x.note=note}};
const ok='2026-12-02 本机 HTTP 可访问，未逐条筛查';
for(const n of ['加纳道路与公路部电子投标门户','多哥 DNCCP 公共采购','InterCom Togo 招标信息','BPP / NOCOPO 开放合同门户','尼日利亚公共采购局 BPP','农村电气化局 REA 招标页','NEP 资源中心','NDDC 电子采购门户','联合国全球采购系统 UNGM'])set(n,'可访问，未逐条筛查',ok);
set('CEET 多哥电力公司招标公告','可访问，未逐条筛查',ok);
set('加纳公共采购局 PPA','访问失败','2026-12-02 连接失败（无响应）');
set('ARCOP 采购监测工具 OSMAPT','访问失败','2026-12-02 连接失败（无响应）');
for(const n of ['非洲开发银行 Procurement Notices','非洲开发银行 General Procurement Notices'])set(n,'访问失败','2026-12-02 返回 HTTP 403');
set('GHANEPS 加纳电子采购系统','已核验并更新','2026-12-02 读取 80 行，新增项 1 条为家具采购（Nungua 诊所陈设），非工程，已排除');
set('世界银行 Business Opportunities','已核验并更新','2026-12-02 候选 11 条；新增 2 条工程类（已翻译）；另 2 条为IT/设备供应，已排除');
set('世界银行 Procurement Notices','已核验并更新','2026-12-02 同上');
set('DGMarket 会员公告','未获授权','2026-12-02 DGMarket 显示安全验证页面，未读取、未绕过；保留既有记录');
m.meta.dgmarket_authorized=false;
const fin=new Date().toISOString();
m.meta.last_run={started_at:'2026-12-02T08:34:37Z',finished_at:fin,result:'成功',runner:'本机任务',note:`GHANEPS、世界银行已读取；翻译复核 ${upd} 条，排除 ${removed} 条非工程记录；DGMarket 遇安全验证未读取；PPA、OSMAPT、AfDB 访问失败。`};
m.meta.last_success_at=fin;
fs.writeFileSync(f,JSON.stringify(m,null,2));console.log({upd,removed});
