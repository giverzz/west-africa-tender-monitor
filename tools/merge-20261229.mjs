import fs from 'node:fs';
const STARTED = process.argv[2];
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const P = 'data/master.json', m = rd(P), D = 'data/src-20261229/', T = '2026-12-29', PREV = '12 月 28 日';
const gh = rd('data/ghaneps.json'), wb = rd('data/wb-candidates.json'), pp = rd(D + 'ppng.html'), dg = rd('data/dgmarket.json');
const NOW = new Date().toISOString();
if (!gh.ok || !Object.values(wb.status).every((s) => s.ok)) throw new Error('核心来源未成功');
if (dg.ok) throw new Error('DGMarket 状态与预期不符');
const touched = new Set(), miss = [], changed = [];
const mark = (x, note) => { x.verified_at = T; x.verified_note = note; touched.add(x.id); };
const rows = new Map(gh.rows.map((r) => [r.url, r])); let ghn = 0;
const EXT = { 4205599: 'BER/TMA/DACF/NCT/WKS/02/27', 4207881: 'BER/TMA/DACF/NCT/WKS/01/27' }; // 已在公告详情页核实改期
for (const x of m.items) {
  const r = rows.get(x.url); if (!r) continue;
  let note = `GHANEPS 官方列表 ${T} 仍在列，平台状态为“${r.status}”`;
  if (r.deadline !== x.deadline) {
    const id = x.url.split('=').pop();
    if (!EXT[id] || r.deadline !== '2027-01-04 10:00') throw new Error('未核实的截止变更 ' + x.title);
    x.risk = x.risk.replace(/ ?GHANEPS 已把截止时间由.*$/, '') + ` GHANEPS 已多次延期，最近一次把截止时间由 ${x.deadline} 改为 ${r.deadline}，投标前请再核对。`;
    note = `${T} 核对 GHANEPS 公告详情页：截止时间由 ${x.deadline} 延至 ${r.deadline}，状态为“${r.status}”`;
    x.deadline = r.deadline; x.ref_no ||= EXT[id]; changed.push(x.title);
  }
  mark(x, note); ghn++;
}
const base = { country: 'GH', sectors: ['建筑基础设施'], sector_raw: 'GHANEPS 列表（本机人工分类）', entity: 'Atiwa East District Assembly', stage: '正式招标', stage_note: 'National Competitive Tendering', deadline: '2027-01-22 10:00', amount: '未披露', origin: 'GHANEPS', origin_type: '政府官方', discovery: 'GHANEPS 当前招标列表（本机任务）', dgmarket_url: '', dgmarket: false, funder: '', conditions: '国内竞争性招标；投标参与费 1,000 加纳塞地；需提交投标保证金；2027-01-22 10:30 开标。', action: '澄清期 2026-12-30 10:30 即截止，有意投标应立即登录 GHANEPS 下载招标文件，核实资格、保证金与工程量。', risk: '国内竞争性招标，外资承包商需确认是否可参与；金额未披露；工程范围依据公告标题整理，以招标文件为准。', verified_at: T, verified_note: `${T} 读取 GHANEPS 公告详情页，状态为“Bid Submission”`, terminal_at: null, added_at: NOW };
const add = [
  { id: 'gh4307862', title: 'Atiwa East 区 5 套厅室一体（含独立卫浴）教师宿舍建设', location: '加纳 Atiwa East 区', scope: '新建 5 套一室一厅自带卫浴的教师住房。', ref_no: '' },
  { id: 'gh4303560', title: 'Atiwa East 区 New Jejeti 天主教小学 6 间教室楼建设', location: '加纳 Atiwa East 区 New Jejeti', scope: '为 New Jejeti R/C 小学新建 1 栋 6 间教室的教学楼。', ref_no: 'ER/AEDA/CF-RFG/WKS/14/26' },
];
for (const a of add) {
  const url = 'https://www.ghaneps.gov.gh/epps/cft/prepareViewCfTWS.do?resourceId=' + a.id.slice(2), r = rows.get(url);
  if (m.items.some((x) => x.url === url)) throw new Error('重复 ' + url);
  if (r.deadline !== base.deadline) throw new Error('截止不符');
  m.items.push({ ...base, ...a, url, title_original: r.title_original, published_at: r.published_at });
}
let wbn = 0;
await Promise.all(m.items.map(async (x) => {
  const id = (x.url.match(/procurement-detail\/(OP\d+)$/) || [])[1];
  if (!id || !x.deadline || Date.parse(x.deadline.slice(0, 10)) + 864e5 < Date.now()) return;
  try {
    const j = await (await fetch(`https://search.worldbank.org/api/v2/procnotices?format=json&id=${id}`, { signal: AbortSignal.timeout(40000) })).json();
    const n = Object.values(j.procnotices || {})[0];
    if (n && String(n.submission_deadline_date).slice(0, 10) === x.deadline.slice(0, 10)) { mark(x, `${T} 世界银行 API 核对，公告仍在列、截止日期未变`); wbn++; } else miss.push(id);
  } catch { miss.push(id); }
}));
for (const [id, date] of [['325626', '10-Jan-2027'], ['326047', '14-Jan-2027']]) {
  const x = m.items.find((i) => i.id === 'ungm' + id);
  if (x && fs.readFileSync(`${D}u${id}.html`, 'utf8').includes(date)) mark(x, `${T} 复核 UNGM 公告详情页，截止日期未变`); else miss.push('ungm' + id);
}
const links = new Set(pp.map((p) => p.link)); let ppn = 0;
for (const x of m.items) if (links.has(x.url)) { mark(x, `${T} 转载站公告仍在列`); ppn++; }
const nowS = NOW.slice(0, 16).replace('T', ' '), U = new Set(m.items.map((x) => x.url));
const openN = gh.rows.filter((r) => !U.has(r.url) && r.deadline > nowS).length;
const S = (id, status, note) => { const q = m.sources.find((x) => x.id === id); if (!q) throw new Error(id); Object.assign(q, { status, note, checked_at: NOW }); };
S('ghaneps', '已核验并更新', `读取当前招标列表 ${gh.pages_read} 页（${gh.rows.length} 条）：新增 ${add.length} 条 Atiwa East 区建筑工程；泰基曼两所学校工程截止时间延至 2027-01-04 10:00；共刷新 ${ghn} 条既有记录。其余尚未截止且不在库的 ${openN} 条为家具、车辆、电脑、缝纫机等设备、医疗设备、工具或软件续费，未收录。`);
S('ppa', '可访问，未逐条筛查', `主站可打开，首页与${PREV}快照相同；招标列表所在的 tenders.ppa.gov.gh 连接失败，未能筛查。`);
S('mrh', '可访问，未逐条筛查', `门户可打开，首页内容与${PREV}快照相同，未返回任何招标条目，无法筛查。`);
S('gha', '已核验无新增', '招标页与前一日相同，仍仅 1 条：JICA 资助沃尔特河新斜拉桥（GHA/HO/TRC/02/2026），2026-10-22 已截止，无新公告。');
S('vra', '已核验无新增', '本次恢复访问，读取招标列表第一页（共 12 页）：标为开放的只有 Akosombo 电站水泵控制盘更换（文件为 2024-07 上传，页面未写截止日期）和 2018 年的供应商注册通知，均未收录；在库的两条 Kpong 大坝项目未出现在第一页。');
S('dnccp', '已核验无新增', `首页正文与${PREV}快照相同，未见新招标公告。`);
S('osmapt', '可访问，未逐条筛查', `osmapt.arcop.tg 首页可打开，内容与${PREV}快照相同，未逐条筛查（此前核实公开页只有登录入口）。`);
S('ceet', '可访问，未逐条筛查', '页面可打开，但内容由脚本加载，未读到招标条目。');
S('at2er', '已核验无新增', '读取官网文章接口最新 15 篇标题，最近一条为 2026-09-24 的项目监测评价咨询征集，无新公告。');
S('intercom', '已核验无新增', `第一页公告与${PREV}快照相比没有新增招标条目；未翻后续页。`);
S('nocopo', '可访问，未逐条筛查', '门户可打开，列表动态加载，未读到条目。');
S('bpp', '可访问，未逐条筛查', `官网可打开，首页正文与${PREV}快照相同，未逐页筛查。`);
S('rea', '访问失败', `${T} 多次连接 www.rea.gov.ng 均失败，未读取。上次成功读取为 2026-12-28，当时页面显示没有招标。`);
S('nep', '可访问，未逐条筛查', `页面与${PREV}快照相同；采购公告栏文件未逐个打开。`);
S('nddc', '可访问，未逐条筛查', '门户可打开，内容由脚本加载，未读到招标条目。');
S('lsppa', '已核验无新增', '读取官网最新 15 篇文章标题，最近一条采购公告为 2026-12-16（LAMATA 紫线，已在库），无新增。');
S('ppng', '已核验无新增', `读取 2026-12-23 以来的 ${pp.length} 条，新出现 1 条（2026-12-29，挪威难民理事会学校气候风险评估咨询），不属于工程咨询，未收录；工程类均已在库。非官方转载站。`);
const wn = `按国家读取世界银行公告 API，开放候选 ${wb.candidates.length} 条，工程类均已在库；吉加瓦州 OP00486186 属 IT 货物，未收录。逐条核对既有开放公告 ${wbn} 条，截止日期未变${miss.filter((x) => /^OP/.test(x)).length ? '；未能核对：' + miss.filter((x) => /^OP/.test(x)).join('、') : ''}。`;
S('wb-opps', '已核验无新增', wn); S('wb-proc', '已核验无新增', wn);
S('afdb', '已核验无新增', '用 ego 浏览器读取采购公告列表第一页，没有加纳、多哥、尼日利亚项目；页面首条日期为 2025-01-23，列表可能未及时更新，更早页面未翻阅。');
S('afdb-gpn', '已核验无新增', '用 ego 浏览器读取总采购公告列表第一页（最新 2026-12-17），没有加纳、多哥、尼日利亚项目；更早页面未翻阅。');
S('ungm', '已核验无新增', '用 ego 浏览器按加纳、多哥、尼日利亚筛选近 8 天公告并滚动读取全部结果（11、9、16 条）：无新的工程招标。UNDP 阿布贾办公室改造设计监理属机构自身采购，NEWMAP-EIB 第三方实施支持属运营支持，均未收录。');
S('dgmarket', '未获授权', `${T} 用 ego 浏览器打开会员列表时页面停在安全验证，按规则未尝试通过，本次未读取。既有 DGMarket 记录及其核验日期保持不变；上次成功读取为 2026-12-27。`);
m.meta.dgmarket_authorized = false;
const F = new Date().toISOString();
m.meta.last_run = { started_at: STARTED, finished_at: F, result: '成功', runner: '本机任务', note: `GHANEPS 与世界银行已读取；新增 ${add.length} 条，截止时间变更 ${changed.length} 条，刷新 ${touched.size} 条核验日期；DGMarket 停在安全验证页，REA 连接失败，均未读取。` };
m.meta.last_success_at = F;
fs.writeFileSync(P, JSON.stringify(m, null, 1));
console.log(JSON.stringify({ added: add.length, changed, refreshed: touched.size, ghn, wbn, ppn, miss, total: m.items.length }));
