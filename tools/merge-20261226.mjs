import fs from 'node:fs';
const STARTED = process.argv[2];
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const P = 'data/master.json', m = rd(P), D = 'data/src-20261226/';
const gh = rd('data/ghaneps.json'), wb = rd('data/wb-candidates.json'), pp = rd(D + 'ppng.html'), dg = rd('data/dgmarket.json');
const NOW = new Date().toISOString(), T = '2026-12-26';
if (!gh.ok || !Object.values(wb.status).every((s) => s.ok)) throw new Error('核心来源未成功');
if (!dg.ok || !dg.logged_in) throw new Error('DGMarket 未读取');
const touched = new Set(), miss = [], changed = [];
const mark = (x, note) => { x.verified_at = T; x.verified_note = note; touched.add(x.id || x.url); };
const rows = new Map(gh.rows.map((r) => [r.url, r])); let ghn = 0;
for (const x of m.items) {
  const r = rows.get(x.url); if (!r) continue;
  if (r.deadline !== x.deadline) throw new Error('GHANEPS 截止变更需处理 ' + x.title);
  mark(x, `GHANEPS 官方列表 ${T} 仍在列，平台状态为“${r.status}”`); ghn++;
}
await Promise.all(m.items.map(async (x) => {
  const id = (x.url.match(/procurement-detail\/(OP\d+)$/) || [])[1];
  if (!id || !x.deadline || Date.parse(x.deadline.slice(0, 10)) + 864e5 < Date.now()) return;
  try {
    const j = await (await fetch(`https://search.worldbank.org/api/v2/procnotices?format=json&id=${id}`, { signal: AbortSignal.timeout(40000) })).json();
    const n = Object.values(j.procnotices || {})[0];
    if (n && String(n.submission_deadline_date).slice(0, 10) === x.deadline.slice(0, 10)) mark(x, `${T} 世界银行 API 核对，公告仍在列、截止日期未变`); else miss.push(id);
  } catch { miss.push(id); }
}));
for (const [id, date] of [['325626', '10-Jan-2027'], ['326047', '14-Jan-2027']]) {
  const x = m.items.find((i) => i.id === 'ungm' + id);
  if (x && fs.readFileSync(`${D}u${id}.html`, 'utf8').includes(date)) mark(x, `${T} 复核 UNGM 公告详情页，截止日期未变`); else miss.push('ungm' + id);
}
const links = new Set(pp.map((p) => p.link));
for (const x of m.items) if (links.has(x.url)) mark(x, `${T} 转载站公告仍在列`);
// 给已在库记录补 DGMarket 对应公告页（来源仍以原记录 url 为准）
const pair = { ppIbadanNW: '119668839', ppOyoHousing: '119668840', ppNIFOR2026: '119668844', ppCATAI277: '119668845', ppIseyinRoad: '119668846', c3c344de0f05: '119463145' };
let linked = 0;
for (const [id, n] of Object.entries(pair)) {
  const x = m.items.find((i) => i.id === id), r = dg.rows.find((r) => r.noticeId === n);
  if (!x || !r) throw new Error('配对失败 ' + id);
  if (x.deadline && x.deadline.slice(0, 10) !== r.deadline) throw new Error('截止不一致 ' + id);
  x.dgmarket = true; x.dgmarket_url = `https://www.dgmarket.com/tenders/np-notice.do?keywords=&noticeId=${n}`; linked++;
  x.stage_note += `；DGMarket 收录 ${r.published}`;
}
const add = (id, t) => { const x = m.items.find((i) => i.id === id); if (!x.risk.includes(t)) x.risk += t; };
add('ppOyoHousing', ' DGMarket 列表标注截止 2026-12-29，但原文中该日是澄清提问截止日，不是递交截止日，故未采用。');
add('ppIseyinRoad', ' DGMarket 列表标注截止 2026-12-31，与上述推算一致，但原文未写明，仍须核实。');
let dgn = 0;
for (const r of dg.rows) {
  const x = m.items.find((i) => (i.dgmarket_url || '').endsWith('noticeId=' + r.noticeId)); if (!x) continue;
  dgn++;
  if (!touched.has(x.id)) mark(x, `${T} DGMarket 会员列表仍在列，截止日期未变`);
  if (x.deadline && r.deadline && x.deadline.slice(0, 10) !== r.deadline) miss.push('dg' + r.noticeId);
}
const plans = dg.rows.filter((r) => /Procurement Plan/i.test(r.type)).length;
const S = (id, status, note) => { const q = m.sources.find((x) => x.id === id); if (!q) throw new Error(id); Object.assign(q, { status, note, checked_at: NOW }); };
S('ghaneps', '已核验无新增', `读取当前招标列表 ${gh.pages_read} 页（${gh.rows.length} 条）：尚未截止且不在库的均为家具、车辆、电脑、设备等货物或服务，无新的工程公告；刷新 ${ghn} 条既有记录，截止时间均未变。`);
S('ppa', '可访问，未逐条筛查', '主站可打开，首页与昨日相同；招标列表所在的 tenders.ppa.gov.gh 连接失败，未能筛查。');
S('mrh', '可访问，未逐条筛查', '门户可打开，首页内容与昨日相同，未返回任何招标条目，无法筛查。');
S('dnccp', '已核验无新增', '首页正文与 2026-12-25 相同，未见新招标公告。');
S('osmapt', '可访问，未逐条筛查', 'osmapt.arcop.tg 首页可打开，未逐条筛查（此前核实公开页只有登录入口）。');
S('ceet', '可访问，未逐条筛查', '页面可打开，但内容由脚本加载，未读到招标条目。');
S('at2er', '已核验无新增', '读取官网文章接口最新 15 篇标题，最近一条为 2026-09-24 的项目监测评价咨询征集，无新公告。');
S('intercom', '已核验无新增', '第一页与 2026-12-25 相比无新增公告，仅少了一条已截止的 UNFPA 宣传品询价；未翻后续页。');
S('nocopo', '可访问，未逐条筛查', '门户可打开，列表动态加载，未读到条目。');
S('bpp', '可访问，未逐条筛查', '官网可打开，首页正文与 2026-12-25 相同，未逐页筛查。');
S('rea', '已核验无新增', '招标页正文与 2026-12-25 相同，仍显示当前没有招标。');
S('nep', '可访问，未逐条筛查', '页面与 2026-12-25 相同；采购公告栏文件未逐个打开。');
S('nddc', '可访问，未逐条筛查', '门户可打开，内容由脚本加载，未读到招标条目。');
S('lsppa', '已核验无新增', '读取官网最新 15 篇文章标题，最近一条采购公告为 2026-12-16（LAMATA 紫线，已在库），无新增。');
S('ppng', '已核验无新增', `读取 2026-12-24 以来的 ${pp.length} 条，均已在 12-25 筛查过，无新公告。非官方转载站。`);
const wn = `按国家读取世界银行公告 API，开放候选 ${wb.candidates.length} 条，工程类均已在库；吉加瓦州电脑设备采购属 IT 货物，未收录。逐条核对既有开放公告，截止日期${miss.some((x) => /^OP/.test(x)) ? '有未能核对者：' + miss.filter((x) => /^OP/.test(x)).join('、') : '均未变'}。`;
S('wb-opps', '已核验无新增', wn); S('wb-proc', '已核验无新增', wn);
S('afdb', '已核验无新增', '用 ego 浏览器读取采购公告列表第一页，没有加纳、多哥、尼日利亚项目；页面首条日期为 2025-01-23，列表可能未及时更新，更早页面未翻阅。');
S('afdb-gpn', '已核验无新增', '用 ego 浏览器读取总采购公告列表第一页（最新 2026-12-17），没有加纳、多哥、尼日利亚项目；更早页面未翻阅。');
S('ungm', '已核验无新增', '用 ego 浏览器按加纳、多哥、尼日利亚筛选近 8 天公告并滚动读取全部结果（18、15、22 行，含表头）：无新的工程招标。UNDP 阿布贾办公室改造设计监理属机构自身采购，NEWMAP-EIB 第三方实施支持属运营支持，均未收录。');
S('dgmarket', '已核验并更新', `会员会话有效，读取近一周列表 ${dg.rows.length} 条：无符合收录条件的新工程招标；其中 ${plans} 条为采购计划，未作为招标收录。为 ${linked} 条既有记录补上会员公告页。公告详情页停在安全验证页，未读取，也未尝试通过；多哥 AfDB PAIF 环境与社会合规审计（列表截止 2027-01-07）因此未能核实内容，暂未收录。`);
m.meta.dgmarket_authorized = true;
const F = new Date().toISOString();
m.meta.last_run = { started_at: STARTED, finished_at: F, result: '成功', runner: '本机任务', note: `GHANEPS 与世界银行已读取；新增 0 条，刷新 ${touched.size} 条核验日期；DGMarket 会员列表已读取，详情页因安全验证未读取。` };
m.meta.last_success_at = F;
fs.writeFileSync(P, JSON.stringify(m, null, 1));
console.log(JSON.stringify({ refreshed: touched.size, ghn, dgn, linked, plans, miss, total: m.items.length }));
