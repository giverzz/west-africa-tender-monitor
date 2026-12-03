import fs from 'fs';
const f='data/master.json';const m=JSON.parse(fs.readFileSync(f,'utf8'));
const g=JSON.parse(fs.readFileSync('data/ghaneps.json','utf8'));
const now=new Date().toISOString();const today='2026-12-03';
const add=[
['4159068','Jimiso CHPS诊所建设及水井钻探机械化工程','Jimiso','建设CHPS诊所，钻探并机械化水井。',['建筑基础设施','水利灌溉']],
['4158109','Kwabenakwa 6间教室教学楼及水井钻探机械化工程','Kwabenakwa','建设6间教室教学楼，钻探并机械化水井。',['建筑基础设施','水利灌溉']],
['4152393','Kwameduakrom 2间幼儿园教室教学楼及水井钻探机械化工程','Kwameduakrom','建设2间幼儿园教室教学楼，钻探并机械化水井。',['建筑基础设施','水利灌溉']]];
let n=0;
for(const [id,t,loc,scope,sec] of add){
 const r=g.rows.find(x=>x.resourceId===id);if(!r||m.items.some(i=>i.url===r.url))continue;
 m.items.push({id:'gh'+id,title:t,title_original:r.title_original,country:'GH',sectors:sec,sector_raw:'建筑及其他基础设施、灌溉及水利',entity:r.entity,location:loc+'（Obuasi East，Ashanti 地区）',scope,ref_no:'',stage:'正式招标',stage_note:r.procedure+'；GHANEPS 状态：'+r.status,published_at:r.published_at,deadline:r.deadline,amount:'未披露',url:r.url,origin:'GHANEPS',origin_type:'政府官方',discovery:'GHANEPS（官方电子采购系统）',dgmarket_url:'',dgmarket:false,funder:'',conditions:'',action:'下载招标文件，核对工程量、资格要求与保证金。',risk:'小型地方政府工程；参考编号、金额未在列表披露，以招标文件为准。',verified_at:today,verified_note:'2026-12-03 本机读取 GHANEPS 官方列表',terminal_at:null,added_at:now});n++;
}
const rid=new Set(g.rows.map(r=>r.resourceId));
let upd=0;for(const i of m.items){const k=(i.url||'').match(/ghaneps.*resourceId=(\d+)/)?.[1];if(k&&rid.has(k)){i.verified_at=today;upd++}}
const set=(nm,s,note)=>{const x=m.sources.find(y=>y.name===nm);if(x){x.status=s;x.checked_at=now;x.note=note}};
const ok='2026-12-03 本机 HTTP 可访问，未逐条筛查';
for(const x of m.sources){if(x.status==='可访问，未逐条筛查'){x.checked_at=now;x.note=ok}}
set('加纳公共采购局 PPA','可访问，未逐条筛查',ok);
set('ARCOP 采购监测工具 OSMAPT','访问失败','2026-12-03 连接失败（无响应）');
for(const nm of ['非洲开发银行 Procurement Notices','非洲开发银行 General Procurement Notices'])set(nm,'访问失败','2026-12-03 返回 HTTP 403');
set('GHANEPS 加纳电子采购系统','已核验并更新',`2026-12-03 读取 80 行；新增 ${n} 条工程类（Obuasi East 地方政府），刷新 ${upd} 条核验日期；另有车辆、巴士、家具、办公服务类采购已排除`);
const wb='2026-12-03 候选 11 条；新增 0 条工程类（2 条为IT设备供应，已排除），其余已在库';
set('世界银行 Business Opportunities','已核验并更新',wb);set('世界银行 Procurement Notices','已核验并更新',wb);
set('DGMarket 会员公告','未获授权','2026-12-03 DGMarket 显示安全验证页面，未读取、未绕过；保留既有记录');
m.meta.dgmarket_authorized=false;
const fin=new Date().toISOString();
m.meta.last_run={started_at:'2026-12-03T08:44:30Z',finished_at:fin,result:'成功',runner:'本机任务',note:`GHANEPS、世界银行已读取；新增 ${n} 条；DGMarket 遇安全验证未读取；OSMAPT、AfDB 访问失败。`};
m.meta.last_success_at=fin;
fs.writeFileSync(f,JSON.stringify(m,null,2));console.log({n,upd});
