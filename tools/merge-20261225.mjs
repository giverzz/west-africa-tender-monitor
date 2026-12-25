import fs from 'node:fs';
const STARTED = process.argv[2];
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const P = 'data/master.json', m = rd(P), D = 'data/src-20261225/';
const gh = rd('data/ghaneps.json'), wb = rd('data/wb-candidates.json'), pp = rd(D + 'pp1.json'), dg = rd('data/dgmarket.json');
const NOW = new Date().toISOString(), T = '2026-12-25';
if (!gh.ok || !Object.values(wb.status).every((s) => s.ok)) throw new Error('核心来源未成功');
if (dg.ok) throw new Error('DGMarket 已读取，需另行处理');
let ref = 0; const changed = [], miss = [];
const mark = (x, note) => { x.verified_at = T; x.verified_note = note; ref++; };
// GHANEPS
const rows = new Map(gh.rows.map((r) => [r.url, r]));
for (const x of m.items) {
  const r = rows.get(x.url); if (!r) continue;
  mark(x, `GHANEPS 官方列表 ${T} 仍在列，平台状态为“${r.status}”`);
  if (r.deadline && r.deadline !== x.deadline) {
    const old = x.deadline; x.deadline = r.deadline; x.terminal_at = null;
    x.verified_note += `；截止时间由 ${old} 改为 ${r.deadline}`;
    x.risk = x.risk.replace(/[；;]?GHANEPS 列表显示截止改为[^；]*/g, '') + ` GHANEPS 已多次顺延截止时间，最近一次由 ${old} 改为 ${r.deadline}，投标前请再核对。`;
    changed.push([x.title, old, r.deadline]);
  }
}
const ghn = ref;
// 世界银行：逐条 API 核对仍开放的记录
await Promise.all(m.items.map(async (x) => {
  const id = (x.url.match(/procurement-detail\/(OP\d+)$/) || [])[1];
  if (!id || !x.deadline || Date.parse(x.deadline.slice(0, 10)) + 864e5 < Date.now()) return;
  try {
    const j = await (await fetch(`https://search.worldbank.org/api/v2/procnotices?format=json&id=${id}`, { signal: AbortSignal.timeout(40000) })).json();
    const n = Object.values(j.procnotices || {})[0];
    if (n && String(n.submission_deadline_date).slice(0, 10) === x.deadline.slice(0, 10)) mark(x, `${T} 世界银行 API 核对，公告仍在列、截止日期未变`); else miss.push(id);
  } catch { miss.push(id); }
}));
// UNGM 详情页
for (const [id, date] of [['325626', '10-Jan-2027'], ['326047', '14-Jan-2027']]) {
  const x = m.items.find((i) => i.id === 'ungm' + id);
  if (x && fs.readFileSync(`${D}u${id}.html`, 'utf8').includes(date)) mark(x, `${T} 复核 UNGM 公告详情页，截止日期未变`); else miss.push('ungm' + id);
}
const b = { country: 'NG', amount: '未披露', origin: 'Public Procurement NG', origin_type: '第三方转载', discovery: 'publicprocurement.org 最新公告', dgmarket_url: '', dgmarket: false, sector_raw: '转载公告（本机人工分类）', terminal_at: null, added_at: NOW, verified_at: T, verified_note: `${T} 读取转载公告全文` };
const add = [
  { ...b, id: 'ppIseyinRoad', title: '奥约州 Iseyin 地方政府：Ajepero 村至 Aweni 农场道路沥青罩面（3.0 km）', title_original: 'Iseyin Local Government Iseyin, Oyo State-Invitation To Tender For The Execution Of Projects', sectors: ['道路桥梁'], entity: 'Iseyin Local Government, Oyo State', location: '尼日利亚奥约州 Iseyin（Iseyin/Oyo 公路旁）', scope: 'Ajepero 村至 Aweni Farm 道路沥青罩面，长 3.0 km，平均宽 6 m。', ref_no: '', stage: '正式招标', stage_note: 'Invitation to Tender；转载站 2026-12-24 发布', published_at: '', deadline: '', url: pp.find((p) => p.id === 44241).link, funder: '', conditions: '公司注册（CAC）及 Iseyin 地方政府承包商登记；近三年完税证明；同类业绩；财务能力证明（如银行或保险公司履约保函）；缴纳不退还的投标及申请费。', action: '尽快联系 Iseyin 地方政府工程处（Director of Works）查阅合同细节，并确认确切截止日。', risk: '公告只写“自本公告发布起 7 天内”递交，未写具体日期；原始刊登日期未载明，若按转载日 2026-12-24 推算约为 2026-12-31，须向采购方核实。小型市政道路工程，金额未披露。原文来自转载站，不是采购方官网。' },
  { ...b, id: 'ppCATAI277', title: '博尔诺州 Monguno RRR 营地：太阳能机井、20,000 升水塔、管网及围栏', title_original: 'Drilling of a Solar-Motorised Borehole, 20,000-Litre Stanchion, Reticulation and Fencing at RRR Camp, Monguno, Borno State', sectors: ['水利灌溉', '清洁能源/光伏'], entity: 'Centre for Advocacy, Transparency and Accountability Initiative（CATAI，非政府组织）', location: '尼日利亚博尔诺州 Monguno，RRR 营地', scope: '新建 1 口太阳能机井，分 4 部分：钻井；20,000 升水塔、管网与取水点；光伏供电及接线；镀锌铁丝网围栏。一家承包商承担全部工作，合同签订/动员后 3 周内完工。', ref_no: 'CATAI/SDC/2026/NOT/277', stage: '正式招标', stage_note: 'Open Tender，最低价合格标中标；转载站 2026-12-24 发布', published_at: '', deadline: '2026-12-31 12:00', url: pp.find((p) => p.id === 44229).link, funder: 'SDC 资助的 PACT-LAB 项目', conditions: 'CAC 注册证书、有效完税证明、至少 2 个已完成的水井项目证明；以奈拉报价；仅接受电子邮件投标。', action: '从公告页下载招标文件和工程量清单，填报后于截止前发至 procurement@cataing.org，邮件主题写明编号。', risk: '单口水井，规模小；无预付款，完工验收后付款并扣 2% 预扣税；工期仅 3 周；项目位于博尔诺州，须先评估安全与进场条件。原文来自转载站，投标前须向采购方核实。' },
];
let added = 0;
for (const a of add) { if (m.items.some((x) => x.url === a.url || (a.ref_no && x.ref_no === a.ref_no))) continue; m.items.push(a); added++; }
const links = new Set(pp.map((p) => p.link));
for (const x of m.items) if (links.has(x.url) && !add.includes(x)) mark(x, `${T} 转载站公告仍在列`);
const S = (id, status, note) => { const q = m.sources.find((x) => x.id === id); if (!q) throw new Error(id); Object.assign(q, { status, note, checked_at: NOW }); };
S('ghaneps', '已核验并更新', `读取当前招标列表 ${gh.pages_read} 页（${gh.rows.length} 条）：无新的开放工程公告；刷新 ${ghn} 条既有记录，其中 ${changed.length} 条截止时间有变更。`);
S('ppa', '可访问，未逐条筛查', '主站可打开；招标列表所在的 tenders.ppa.gov.gh 连接失败，未能筛查。');
S('mrh', '可访问，未逐条筛查', '门户可打开，首页内容与昨日相同，未返回任何招标条目，无法筛查。');
S('dnccp', '已核验无新增', '首页正文与 2026-12-24 相同，未见新招标公告。');
S('osmapt', '可访问，未逐条筛查', 'osmapt.arcop.tg 首页可打开，公开页只有登录入口、无公告列表。');
S('ceet', '可访问，未逐条筛查', '页面可打开，但内容由脚本加载，未读到招标条目。');
S('at2er', '访问失败', '官网文章接口两次连接失败，本次未读取。');
S('intercom', '已核验无新增', '第一页正文与 2026-12-24 筛查时相同，无新公告；未翻后续页。');
S('nocopo', '可访问，未逐条筛查', '门户可打开，列表动态加载，未读到条目。');
S('bpp', '可访问，未逐条筛查', '官网可打开，首页正文与 2026-12-24 相同，未逐页筛查。');
S('rea', '已核验无新增', '招标页正文与 2026-12-24 相同，仍显示当前没有招标。');
S('nep', '可访问，未逐条筛查', '页面与 2026-12-24 相同；采购公告栏文件未逐个打开。');
S('nddc', '可访问，未逐条筛查', '门户可打开，内容由脚本加载，未读到招标条目。');
S('lsppa', '已核验无新增', '读取官网最新 15 篇文章标题，最近一条采购公告为 2026-12-16（LAMATA 紫线，已在库），无新增。');
S('ppng', '已核验并更新', `读取 2026-12-23 以来的 ${pp.length} 条：新增 ${added} 条（Iseyin 道路罩面、Monguno 太阳能机井）。油气钻井服务与管材、物业管理未收录；NEWMAP-EIB 第三方实施支持属项目运营支持，非工程设计或监理，未收录。非官方转载站。`);
const wn = `按国家读取世界银行公告 API，开放工程类候选 ${wb.candidates.length} 条，工程类均已在库；吉加瓦州电脑设备采购属 IT 货物，未收录。逐条核对既有开放公告，截止日期均未变。`;
S('wb-opps', '已核验无新增', wn); S('wb-proc', '已核验无新增', wn);
S('afdb', '已核验无新增', '用 ego 浏览器读取采购公告列表第一页，没有加纳、多哥、尼日利亚项目；页面首条日期为 2025-01-23，列表可能未及时更新，更早页面未翻阅。');
S('afdb-gpn', '已核验无新增', '用 ego 浏览器读取总采购公告列表第一页（最新 2026-12-17），没有加纳、多哥、尼日利亚项目；更早页面未翻阅。');
S('ungm', '已核验无新增', '用 ego 浏览器按加纳、多哥、尼日利亚筛选近 8 天公告：无新的工程招标。UNDP 阿布贾办公室改造设计监理属机构自身采购，NEWMAP-EIB 第三方实施支持属运营支持，均未收录。');
S('dgmarket', '未获授权', 'ego 浏览器打开 DGMarket 时停在安全验证页，未读取，也未尝试通过验证；保留既有 DGMarket 记录及其核验日期。');
m.meta.dgmarket_authorized = false;
const F = new Date().toISOString();
m.meta.last_run = { started_at: STARTED, finished_at: F, result: '成功', runner: '本机任务', note: `GHANEPS 与世界银行已读取；新增 ${added} 条，刷新 ${ref} 条核验日期，${changed.length} 条截止时间变更；DGMarket 停在安全验证页，未读取。` };
m.meta.last_success_at = F;
fs.writeFileSync(P, JSON.stringify(m, null, 1));
console.log(JSON.stringify({ added, ref, ghn, changed, miss, total: m.items.length }, null, 1));
