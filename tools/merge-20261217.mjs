import fs from 'fs';
const p = 'data/master.json'; const m = JSON.parse(fs.readFileSync(p, 'utf8'));
const g = JSON.parse(fs.readFileSync('data/ghaneps.json', 'utf8'));
const w = JSON.parse(fs.readFileSync('data/wb-candidates.json', 'utf8'));
const now = new Date().toISOString(); const today = '2026-12-17';
const STARTED = '2026-12-17T08:00:46Z';
const add = {
  '4255886': { title: 'Ada West 区货车停车场及附属设施建设', sectors: ['建筑基础设施', '道路桥梁'], location: '加纳大阿克拉区 Ada West 区', scope: '建设货车（客运/货运）停车场及附属设施，国内竞争性招标。' },
  '4255640': { title: 'Ada West 区警察局长三居室独立平房建设', sectors: ['建筑基础设施'], location: '加纳大阿克拉区 Ada West 区', scope: '为警察指挥官建设 1 栋三居室独立平房，国内竞争性招标。' },
  '4255390': { title: 'Sege 6 间教室楼、6 蹲位厕所、教师宿舍及排水工程建设', sectors: ['建筑基础设施'], location: '加纳大阿克拉区 Ada West 区 Sege', scope: '建设 6 间教室楼（含家具、供水、供电）、6 蹲位厕所及小便池、1 套一居室独立宿舍、2 套平房及排水/散水，国内竞争性招标。' },
  '4255276': { title: 'Sege 4 套半独立护士平房建设', sectors: ['建筑基础设施'], location: '加纳大阿克拉区 Ada West 区 Sege', scope: '建设 1 栋 4 套半独立式护士宿舍平房，国内竞争性招标。' },
  '4246365': { title: 'Whindo 卫生系统三层两居室半独立员工公寓建设', sectors: ['建筑基础设施'], location: '加纳西部区塞康第-塔科拉迪 Effia-Kwesimintsim（Whindo）', scope: '为卫生服务部门建设 1 栋三层两居室半独立式员工公寓，国内竞争性招标。' },
};
const urls = new Set(m.items.map((i) => i.url));
let added = 0;
for (const r of g.rows) {
  const t = add[r.resourceId]; if (!t || urls.has(r.url)) continue;
  m.items.push({
    id: 'gh' + r.resourceId, ...t, title_original: r.title_original, country: 'GH', sector_raw: '土建工程（GHANEPS 列表）',
    entity: r.entity, ref_no: '', stage: '正式招标', stage_note: `${r.procedure}；GHANEPS 状态 ${r.status}`,
    published_at: r.published_at, deadline: r.deadline, amount: '未披露', url: r.url, origin: 'GHANEPS', origin_type: '政府官方',
    discovery: 'GHANEPS 当前招标列表（本机抓取）', dgmarket_url: '', dgmarket: false, funder: '', conditions: '',
    action: `登录 GHANEPS 下载招标文件，核实资格、保证金与工程量；截止 ${r.deadline}。`,
    risk: '区县级小型土建工程，倾向本地承包商；金额未披露，以招标文件为准。',
    verified_at: today, verified_note: '2026-12-17 依 GHANEPS 官方列表条目新增（未下载招标文件）', terminal_at: null, added_at: now,
  });
  added++;
}
// 仍在官方列表中的既有记录：刷新核验日期
const ghUrls = new Set(g.rows.map((r) => r.url)); const wbIds = (w.candidates || w).map((r) => r.id);
let ver = 0;
for (const i of m.items) {
  if (i.added_at === now) continue;
  if (ghUrls.has(i.url) || wbIds.some((id) => i.url && i.url.endsWith(id))) { i.verified_at = today; ver++; }
}
const S = (k, status, note) => { const s = m.sources.find((x) => x.name.includes(k)); if (s) { s.status = status; s.checked_at = now; s.note = note; } else console.log('no source', k); };
S('GHANEPS', '已核验并更新', `读取 8 页共 ${g.rows.length} 条；新增 ${added} 条加纳区县级土建招标（Ada West 4 条、Effia-Kwesimintsim 1 条）；车辆、家具、医疗设备、IT 等非工程采购未收录。`);
S('世界银行 Business', '已核验无新增', 'wb-fetch 读取 GH/TG/NG 各 80 条，候选 11 条，其中 10 条已收录（核验日期刷新）；1 条为吉加瓦州 AGILE 项目电脑/投影仪采购（IT 设备），非工程范围，未收录。');
S('世界银行 Procurement', '已核验无新增', '同上，新增 0。');
S('DGMarket', '未获授权', '2026-12-17 ego 浏览器打开 DGMarket 列表页被 Cloudflare 安全验证拦截（URL 带 __cf_chl_tk），按规则未绕过、未输入任何信息；既有 DGMarket 记录保持原核验日期。');
S('公共采购局 PPA', '可访问，未逐条筛查', '首页 HTTP 200，可打开；招标列表为动态加载，本次未逐条筛查。');
S('道路与公路部', '可访问，未逐条筛查', '首页 HTTP 200；公告列表需动态加载，本次未逐条筛查。');
S('DNCCP 公共采购', '可访问，未逐条筛查', '首页与「Avis d\'appel d\'offres」页 HTTP 200，但列表为动态加载，静态页面无公告条目。');
S('OSMAPT', '访问失败', '2026-12-17 连接超时/无响应（curl 40 秒内无返回）。');
S('CEET', '可访问，未逐条筛查', 'HTTP 200，但返回页面仅 4KB 框架内容，无公告条目。');
S('InterCom', '已核验无新增', '读取「BTP 与基础设施」「能源」分类：最新条目为 2026 年 8 月（CEET 路灯材料、PRIMA-TOGO 乡村道路研究），均已过时或已处理，无新增。');
S('NOCOPO', '可访问，未逐条筛查', 'HTTP 200；公告列表为动态加载，本次未逐条筛查。');
S('尼日利亚公共采购局 BPP', '可访问，未逐条筛查', '首页 HTTP 200；本次未逐条筛查。');
S('REA', '可访问，未逐条筛查', 'HTTP 200；静态页面仅有栏目导航，无具体招标条目。');
S('NEP', '可访问，未逐条筛查', 'HTTP 200；静态页面无具体条目。');
S('NDDC', '可访问，未逐条筛查', 'HTTP 200，返回内容仅 781 字节（需登录/动态加载），未逐条筛查。');
S('Procurement Notices', '访问失败', '2026-12-17 返回 HTTP 403（站点拒绝自动访问）。');
S('General Procurement', '访问失败', '2026-12-17 返回 HTTP 403（站点拒绝自动访问）。');
S('UNGM', '可访问，未逐条筛查', 'HTTP 200；公告列表通过异步查询加载，本次未逐条筛查。');
m.meta.dgmarket_authorized = false;
m.meta.last_run = { started_at: STARTED, finished_at: now, result: '成功', runner: '本机任务', note: `GHANEPS 与世界银行读取成功；新增 ${added} 条（GHANEPS），刷新 ${ver} 条既有记录核验日期；DGMarket 遇 Cloudflare 安全验证未读取；AfDB 403、OSMAPT 超时；其余来源可访问但多为动态加载，未逐条筛查。` };
m.meta.last_success_at = now;
fs.writeFileSync(p, JSON.stringify(m, null, 1)); console.log('added', added, 'verified', ver);
