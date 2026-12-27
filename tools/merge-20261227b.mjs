import fs from 'node:fs';
const STARTED = process.argv[2];
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const P = 'data/master.json', m = rd(P), D = 'data/src-20261227b/', T = '2026-12-27';
const gh = rd('data/ghaneps.json'), wb = rd('data/wb-candidates.json'), pp = rd(D + 'ppng.html'), dg = rd('data/dgmarket.json');
const NOW = new Date().toISOString();
if (!gh.ok || !Object.values(wb.status).every((s) => s.ok)) throw new Error('核心来源未成功');
if (!dg.ok || !dg.logged_in) throw new Error('DGMarket 状态与预期不符');
const touched = new Set(), miss = [];
const mark = (x, note) => { x.verified_at = T; x.verified_note = note; touched.add(x.id); };
const rows = new Map(gh.rows.map((r) => [r.url, r])); let ghn = 0;
for (const x of m.items) {
  const r = rows.get(x.url); if (!r) continue;
  if (r.deadline !== x.deadline) throw new Error('GHANEPS 截止变更需处理 ' + x.title);
  mark(x, `GHANEPS 官方列表 ${T} 仍在列，平台状态为“${r.status}”`); ghn++;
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
const S = (id, status, note) => { const q = m.sources.find((x) => x.id === id); if (!q) throw new Error(id); Object.assign(q, { status, note, checked_at: NOW }); };
S('ghaneps', '已核验无新增', `读取当前招标列表 ${gh.pages_read} 页（${gh.rows.length} 条）：尚未截止且不在库的 14 条均为家具、车辆、电脑、医疗设备、工具或软件续费，无新的工程公告；刷新 ${ghn} 条既有记录，截止时间均未变。`);
S('ppa', '可访问，未逐条筛查', '主站可打开，首页与今日上午相同；招标列表所在的 tenders.ppa.gov.gh 连接失败，未能筛查。');
S('mrh', '可访问，未逐条筛查', '门户可打开，首页内容与今日上午相同，未返回任何招标条目，无法筛查。');
S('gha', '已核验无新增', '招标页仍仅 1 条：JICA 资助沃尔特河新斜拉桥（GHA/HO/TRC/02/2026），2026-10-22 已截止，无新公告。');
S('vra', '访问失败', `${T} 连接失败，未读取。上次成功读取为 2026-11-13，当时仅 1 条未标日期的水泵控制盘更换项目，未收录。`);
S('dnccp', '已核验无新增', '首页正文与今日上午相同，未见新招标公告。');
S('osmapt', '可访问，未逐条筛查', 'osmapt.arcop.tg 首页可打开，内容与今日上午相同，未逐条筛查（此前核实公开页只有登录入口）。');
S('ceet', '可访问，未逐条筛查', '页面可打开，但内容由脚本加载，未读到招标条目。');
S('at2er', '已核验无新增', '读取官网文章接口最新 15 篇标题，最近一条为 2026-09-24 的项目监测评价咨询征集，无新公告。');
S('intercom', '已核验无新增', '第一页公告与今日上午相同，无新增；未翻后续页。');
S('nocopo', '可访问，未逐条筛查', '门户可打开，列表动态加载，未读到条目。');
S('bpp', '可访问，未逐条筛查', '官网可打开，首页正文与今日上午相同，未逐页筛查。');
S('rea', '已核验无新增', '招标页正文与今日上午相同，仍显示当前没有招标。');
S('nep', '可访问，未逐条筛查', '页面与今日上午相同；采购公告栏文件未逐个打开。');
S('nddc', '可访问，未逐条筛查', '门户可打开，内容由脚本加载，未读到招标条目。');
S('lsppa', '已核验无新增', '读取官网最新 15 篇文章标题，最近一条采购公告为 2026-12-16（LAMATA 紫线，已在库），无新增。');
S('ppng', '已核验无新增', `读取 2026-12-23 以来的 ${pp.length} 条，最新一条为 2026-12-24，工程类均已在库；阿布贾 Kwali 区的保洁、安保、柴油及路灯和水井维护招标属运营服务，未收录。非官方转载站。`);
const bad = miss.filter((x) => /^OP/.test(x));
const wn = `按国家读取世界银行公告 API，开放候选 ${wb.candidates.length} 条，工程类均已在库；吉加瓦州 OP00486186 属 IT 货物，未收录。逐条核对既有开放公告 ${wbn} 条，截止日期未变${bad.length ? '；未能核对：' + bad.join('、') : ''}。`;
S('wb-opps', '已核验无新增', wn); S('wb-proc', '已核验无新增', wn);
S('afdb', '已核验无新增', '用 ego 浏览器读取采购公告列表第一页，没有加纳、多哥、尼日利亚项目；页面首条日期为 2025-01-23，列表可能未及时更新，更早页面未翻阅。');
S('afdb-gpn', '已核验无新增', '用 ego 浏览器读取总采购公告列表第一页（最新 2026-12-17），没有加纳、多哥、尼日利亚项目；更早页面未翻阅。');
S('ungm', '已核验无新增', '用 ego 浏览器按加纳、多哥、尼日利亚筛选近 8 天公告并滚动读取全部结果（9、7、13 条，下午复查）：无新的工程招标。UNDP 阿布贾办公室改造设计监理属机构自身采购，NEWMAP-EIB 第三方实施支持属运营支持，均未收录。');
let dgn = 0;
for (const r of dg.rows) {
  const x = m.items.find((i) => (i.dgmarket_url || '').endsWith('noticeId=' + r.noticeId)); if (!x) continue;
  dgn++;
  if (x.deadline && r.deadline && x.deadline.slice(0, 10) !== r.deadline) { miss.push('dg' + r.noticeId + ' 库' + x.deadline + ' 列表' + r.deadline); continue; }
  if (!touched.has(x.id)) mark(x, `${T} DGMarket 会员列表仍在列${x.deadline && r.deadline ? '，截止日期未变' : ''}`);
}
const plans = dg.rows.filter((r) => /Procurement Plan/i.test(r.type)).length;
S('dgmarket', '已核验无新增', `会员会话有效，读取近一周列表 ${dg.rows.length} 条：没有符合收录条件的新工程招标；其中 ${plans} 条为采购计划，未作为招标收录；既有记录 ${dgn} 条仍在列。多哥 AfDB PAIF 环境与社会合规审计（截止 2027-01-07）摘要显示属职业培训类项目，非工程，未收录。`);
m.meta.dgmarket_authorized = true;
const F = new Date().toISOString();
m.meta.last_run = { started_at: STARTED, finished_at: F, result: '成功', runner: '本机任务', note: `GHANEPS 与世界银行已读取；新增 0 条，刷新 ${touched.size} 条核验日期；DGMarket 会员列表已读取，无新工程招标。` };
m.meta.last_success_at = F;
fs.writeFileSync(P, JSON.stringify(m, null, 1));
console.log(JSON.stringify({ refreshed: touched.size, ghn, wbn, ppn, miss, total: m.items.length }));
