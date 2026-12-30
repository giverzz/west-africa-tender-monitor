import fs from 'node:fs';
const STARTED = process.argv[2];
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const P = 'data/master.json', m = rd(P), D = 'data/src-20261230/', T = '2026-12-30', PREV = '12 月 29 日';
const gh = rd('data/ghaneps.json'), wb = rd('data/wb-candidates.json'), pp = rd(D + 'ppng.html'), dg = rd('data/dgmarket.json');
const NOW = new Date().toISOString();
if (!gh.ok || !Object.values(wb.status).every((s) => s.ok)) throw new Error('核心来源未成功');
if (dg.ok) throw new Error('DGMarket 状态与预期不符');
const touched = new Set(), miss = [], changed = [];
const mark = (x, note) => { x.verified_at = T; x.verified_note = note; touched.add(x.id); };
const rows = new Map(gh.rows.map((r) => [r.url, r])); let ghn = 0;
for (const x of m.items) {
  const r = rows.get(x.url); if (!r) continue;
  let note = `GHANEPS 官方列表 ${T} 仍在列，平台状态为“${r.status}”`;
  if (r.deadline !== x.deadline) {
    if (x.id !== 'gh4202489' || r.deadline !== '2027-01-06 11:00') throw new Error('未核实的截止变更 ' + x.title);
    x.risk += ` GHANEPS 已把截止时间由 ${x.deadline} 改为 ${r.deadline}，投标前请再核对。`;
    note = `${T} 核对 GHANEPS 公告详情页：截止时间由 ${x.deadline} 延至 ${r.deadline}，状态为“${r.status}”`;
    x.deadline = r.deadline; x.ref_no ||= 'NER/YNDA/DACF/WKS/RFQ/38/26'; changed.push(x.title);
  }
  if (r.status === 'Evaluation') x.action = '已截止并进入评审，跟踪评审和授标结果。';
  mark(x, note); ghn++;
}
// 两条记录公开列表与公开详情页均已读不到：只写提示，不改阶段、不刷新核验日期
for (const id of ['4193135', '4193995']) {
  const x = m.items.find((i) => i.url.endsWith('=' + id));
  x.risk += ` ${T} 在 GHANEPS 公开列表前 14 页未见本公告，公开详情页转到登录页；未见取消公告，原因不明，投标前须登录平台确认。`;
}
const base = { country: 'GH', sector_raw: 'GHANEPS 列表（本机人工分类）', stage: '正式招标', stage_note: 'National Competitive Tendering', amount: '未披露', origin: 'GHANEPS', origin_type: '政府官方', discovery: 'GHANEPS 当前招标列表（本机任务）', dgmarket_url: '', dgmarket: false, funder: '', verified_at: T, verified_note: `${T} 读取 GHANEPS 公告详情页，状态为“Bid Submission”`, terminal_at: null, added_at: NOW };
const act = (c) => `登录 GHANEPS 下载招标文件，核实资格、保证金与工程量；澄清截止 ${c}。`;
const risk = '国内竞争性招标，外资承包商需确认是否可参与；金额未披露；工程范围依据公告标题整理，以招标文件为准。';
const kro = { entity: 'Krowor Municipal Assembly', risk };
const cond = (o) => `国内竞争性招标；需缴纳投标参与费（公告未写金额）；需提交投标保证金（按比例，公告未写比例）；${o} 开标。`;
const add = [
  { ...kro, id: 'gh4312747', sectors: ['道路桥梁', '建筑基础设施'], title: 'Nungua 的 Ayigbe Town 与 Cocoa Street 延伸段排水及砾石路面工程', location: '加纳大阿克拉区 Krowor 市 Nungua', scope: 'Ayigbe Town 及 Cocoa Street 延伸段范围内的排水与砾石铺筑工程。', ref_no: 'GAR/KroMA/WKS/014/26', deadline: '2027-01-14 10:00', conditions: cond('2027-01-14 10:30'), action: act('2027-01-07 16:00') },
  { ...kro, id: 'gh4311359', sectors: ['建筑基础设施'], title: 'Adogono 卫生中心建设', location: '加纳大阿克拉区 Krowor 市 Adogono', scope: '新建 1 处卫生中心。', ref_no: 'GAR/KroMA/WKS/016/26/CF', deadline: '2027-02-08 10:00', conditions: cond('2027-02-08 10:30'), action: act('2027-01-28 16:00') },
  { id: 'gh4309071', entity: 'University of Cape Coast', sectors: ['电力电气'], title: '海岸角大学金属铠装开关柜采购（公告标题写 12KVA）', location: '加纳中部大区 Cape Coast', scope: '电气设备供货：金属铠装开关柜。属货物采购，公告未写数量，也未说明是否含安装。', ref_no: 'CR/UCC/GD/0074/2026', deadline: '2027-01-14 11:00', conditions: '国内竞争性招标（货物）；需缴纳投标参与费（公告未写金额）；投标保证金 50,000 加纳塞地；2027-01-14 11:30 开标。', action: '登录 GHANEPS 下载招标文件，核实规格、数量、保证金与供货资格；平台所列澄清截止为 2027-01-14 00:00。', risk: '国内竞争性招标，外资供应商需确认是否可参与；公告标题所写“12KVA”为原文，具体电压等级和规格须以招标文件为准；金额未披露。' },
];
for (const a of add) {
  const url = 'https://www.ghaneps.gov.gh/epps/cft/prepareViewCfTWS.do?resourceId=' + a.id.slice(2), r = rows.get(url);
  if (m.items.some((x) => x.url === url || (x.ref_no && x.ref_no === a.ref_no))) throw new Error('重复 ' + url);
  if (r.deadline !== a.deadline) throw new Error('截止不符');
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
S('ghaneps', '已核验并更新', `读取当前招标列表 ${gh.pages_read} 页（${gh.rows.length} 条）：新增 ${add.length} 条（Krowor 市排水道路、卫生中心，海岸角大学开关柜）；Yunyoo 办公楼截止时间延至 2027-01-06 11:00；共刷新 ${ghn} 条既有记录。Saabong 卫生站与 Berekum 办公楼两条在公开列表前 14 页未见，公开详情页转到登录页，未见取消公告，保留原记录并加注。其余尚未截止且不在库的 ${openN} 条为家具、车辆、电脑、缝纫机等设备、药品试剂、工具或软件续费，未收录。`);
S('ppa', '可访问，未逐条筛查', `主站可打开，首页与${PREV}快照相同；招标列表所在的 tenders.ppa.gov.gh 连接失败，未能筛查。`);
S('mrh', '可访问，未逐条筛查', `门户可打开，首页内容与${PREV}快照相同，未返回任何招标条目，无法筛查。`);
S('gha', '已核验无新增', '招标页与前一日相同，仍仅 1 条：JICA 资助沃尔特河新斜拉桥（GHA/HO/TRC/02/2026），2026-10-22 已截止，无新公告。');
S('vra', '已核验无新增', `招标列表第一页（共 12 页）与${PREV}快照相同，无新公告；在库的两条 Kpong 大坝项目不在第一页，未翻后续页。`);
S('dnccp', '已核验无新增', `首页正文与${PREV}快照相同，未见新招标公告。`);
S('osmapt', '可访问，未逐条筛查', `osmapt.arcop.tg 首页可打开，内容与${PREV}快照相同，未逐条筛查（此前核实公开页只有登录入口）。`);
S('ceet', '可访问，未逐条筛查', '页面可打开，但内容由脚本加载，未读到招标条目。');
S('at2er', '已核验无新增', '读取官网文章接口最新 15 篇标题，最近一条为 2026-09-24 的项目监测评价咨询征集，无新公告。');
S('intercom', '已核验无新增', `第一页公告与${PREV}快照相比没有新增招标条目；未翻后续页。`);
S('nocopo', '可访问，未逐条筛查', '门户可打开，列表动态加载，未读到条目。');
S('bpp', '可访问，未逐条筛查', `官网可打开，首页正文与${PREV}快照相同，未逐页筛查。`);
S('rea', '已核验无新增', '本次恢复访问，招标页显示“No opportunities found”，当前没有招标。');
S('nep', '可访问，未逐条筛查', `页面与${PREV}快照相同；采购公告栏文件未逐个打开。`);
S('nddc', '可访问，未逐条筛查', '门户可打开，内容由脚本加载，未读到招标条目。');
S('lsppa', '已核验无新增', '读取官网最新文章标题，最近一条采购公告为 2026-12-16（LAMATA 紫线，已在库），无新增。');
S('ppng', '已核验无新增', `读取 2026-12-24 以来的 ${pp.length} 条，新出现 2 条（2026-12-29：私营禽舍建材询价、FAO 旱季农资分发服务），均不属于工程采购，未收录。非官方转载站。`);
const wn = `按国家读取世界银行公告 API，开放候选 ${wb.candidates.length} 条，均已在库。逐条核对既有开放公告 ${wbn} 条，截止日期未变${miss.filter((x) => /^OP/.test(x)).length ? '；未能核对：' + miss.filter((x) => /^OP/.test(x)).join('、') : ''}。`;
S('wb-opps', '已核验无新增', wn); S('wb-proc', '已核验无新增', wn);
S('afdb', '已核验无新增', '用 ego 浏览器读取采购公告列表第一页，没有加纳、多哥、尼日利亚项目；页面首条日期为 2025-01-23，列表可能未及时更新，更早页面未翻阅。');
S('afdb-gpn', '已核验无新增', '用 ego 浏览器读取总采购公告列表第一页（最新 2026-12-17），没有加纳、多哥、尼日利亚项目；更早页面未翻阅。');
S('ungm', '已核验无新增', '用 ego 浏览器按加纳、多哥、尼日利亚筛选近 8 天公告并滚动读取结果（去重后 11 条）：无三国境内的工程招标；IOM 两条施工招标分别位于刚果（金）和中非，未收录。');
S('dgmarket', '未获授权', `${T} 用 ego 浏览器打开会员列表时页面停在安全验证，按规则未尝试通过，本次未读取。既有 DGMarket 记录未从 DGMarket 复核；上次成功读取为 2026-12-27。`);
m.meta.dgmarket_authorized = false;
const F = new Date().toISOString();
m.meta.last_run = { started_at: STARTED, finished_at: F, result: '成功', runner: '本机任务', note: `GHANEPS 与世界银行已读取；新增 ${add.length} 条，截止时间变更 ${changed.length} 条，刷新 ${touched.size} 条核验日期；DGMarket 停在安全验证页，未读取。` };
m.meta.last_success_at = F;
fs.writeFileSync(P, JSON.stringify(m, null, 1));
console.log(JSON.stringify({ added: add.length, changed, refreshed: touched.size, ghn, wbn, ppn, miss, openN, total: m.items.length }));
