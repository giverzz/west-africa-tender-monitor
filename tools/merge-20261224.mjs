import fs from 'node:fs';
const STARTED = process.argv[2];
const P = 'data/master.json', m = JSON.parse(fs.readFileSync(P, 'utf8'));
const gh = JSON.parse(fs.readFileSync('data/ghaneps.json', 'utf8')), wb = JSON.parse(fs.readFileSync('data/wb-candidates.json', 'utf8'));
const NOW = new Date().toISOString(), T = '2026-12-24';
if (!gh.ok || !Object.values(wb.status).every((s) => s.ok)) throw new Error('核心来源未成功');
let ref = 0; const changed = [];
const rows = new Map(gh.rows.map((r) => [r.url, r]));
for (const x of m.items) {
  const r = rows.get(x.url);
  if (!r) continue;
  x.verified_at = T; x.verified_note = `GHANEPS 官方列表 ${T} 仍显示为投标阶段`; ref++;
  if (r.deadline && r.deadline !== x.deadline) {
    const old = x.deadline; x.deadline = r.deadline; x.terminal_at = null;
    x.verified_note += `；截止时间由 ${old} 改为 ${r.deadline}`;
    if (x.id === '398cf7b29519') x.risk = '来自 GHANEPS 官方列表，工程范围依据标题整理，金额未披露，需以招标文件为准。';
    x.risk = x.risk.replace(/[；;]?GHANEPS 列表显示截止改为[^；]*/g, '') + ` GHANEPS 已把截止时间由 ${old} 改为 ${r.deadline}，投标前请再核对。`;
    changed.push([x.title, old, r.deadline]);
  }
}
// 世界银行：逐条用 API 核对仍开放的记录
for (const x of m.items) {
  const id = (x.url.match(/procurement-detail\/(OP\d+)$/) || [])[1];
  if (!id || !x.deadline || Date.parse(x.deadline.slice(0, 10)) + 864e5 < Date.now()) continue;
  const j = await (await fetch(`https://search.worldbank.org/api/v2/procnotices?format=json&id=${id}`)).json();
  const n = Object.values(j.procnotices || {})[0]; if (!n) { console.log('WB 未返回', id); continue; }
  const d = String(n.submission_deadline_date || '').slice(0, 10);
  if (d === x.deadline.slice(0, 10)) { x.verified_at = T; x.verified_note = `${T} 世界银行 API 核对，公告仍在列、截止日期未变`; ref++; } else console.log('WB 日期不一致', id, x.deadline, d);
}
// UNGM 详情页
for (const [id, date] of [['ungm325626', '10-Jan-2027'], ['ungm326047', '14-Jan-2027']]) {
  const h = fs.readFileSync(`data/src-20261224/u${id.slice(4)}.html`, 'utf8'), x = m.items.find((i) => i.id === id);
  if (x && h.includes(date)) { x.verified_at = T; x.verified_note = `${T} 复核 UNGM 公告详情页，截止日期未变`; ref++; } else console.log('UNGM 未确认', id);
}
// 多哥污泥处理站：改用 IsDB 官方原始公告
const s = m.items.find((x) => x.id === 'dg119327837');
Object.assign(s, { url: 'https://www.isdb.org/project-procurement/node/4556', origin: '伊斯兰开发银行 IsDB', origin_type: '国际机构官方', entity: '多哥水与卫生部长级代表部（MDEA）', ref_no: 'AOI/PM N°009/26/MDEA/CaB/PRMP/CGMP', published_at: '2026-12-17', deadline: '2027-02-05 09:30',
  scope: '分两个标段建设粪污污泥处理站：标段 1 Afagnan，标段 2 Djarkpanga；工期 15 个月，可投一个或两个标段。',
  stage_note: 'Appel d’Offres International limité aux pays membres（仅限伊斯兰开发银行成员国的国际招标）；公告落款 2026-12-15，IsDB 网站 2026-12-17 发布',
  funder: '伊斯兰开发银行（IsDB，项目 TGO 1011，分期付款销售融资）',
  conditions: '仅限 IsDB 成员国合格投标人；近三年年均施工营业额不低于 4 亿 FCFA（标段 1）/ 4.62 亿 FCFA（标段 2）；2016 年以来至少 1 项同类处理站业绩（2 亿 / 2.31 亿 FCFA）；投标保函 400 万 / 500 万 FCFA；招标文件 10 万 FCFA，法文；不接受电子投标。',
  action: '先确认投标主体是否符合 IsDB 成员国资格，或寻找成员国企业合作；招标文件向 MDEA 采购负责人（prmpmehv@yahoo.com）书面购买，公告写明的查阅期限为 2027-01-22 09:30。',
  risk: '招标仅限 IsDB 成员国企业，中国不是成员国，中资企业能否以当地注册公司或联合体参与须以招标文件为准；工程金额未披露。', verified_at: T, verified_note: `${T} 读取 IsDB 官网公告原文，补充编号、截止时刻与资格条件` });
const b = { amount: '未披露', dgmarket_url: '', dgmarket: false, terminal_at: null, added_at: NOW, verified_at: T };
const add = [
  { ...b, id: 'lamataPL0326', title: '拉各斯紫线（Purple Line）城市轨道项目可行性研究复核与初步商业方案（OBC）咨询意向征集', title_original: 'Consultancy Service for the Revalidation of Feasibility Study and Development of an Outline Business Case for Purple Line Rail Project', country: 'NG', sectors: ['工程咨询', '建筑基础设施'], sector_raw: 'LSPPA 公告（本机人工分类：城市轨道咨询）', entity: '拉各斯都市区交通管理局（LAMATA）', location: '尼日利亚拉各斯（Volkswagen 至 Redemption Camp）', scope: '紫线全长约 57 km、约 17 座车站，一期 Volkswagen 至 Ojodu-Berger 约 30 km。咨询内容为复核更新可行性研究（线位与站位方案比选、客流预测、概念设计、造价）并编制全线初步商业方案（PPP 与融资结构、30 年财务模型）；预计 2027 年 5 月开始，为期 14 个月。', ref_no: 'LASG/LAMATA/AFD/CS/IPC/QCBS/PL/03-26', stage: '意向征集', stage_note: 'Request for Expressions of Interest；仅限咨询公司，短名单最多 6 家；公告落款 2026-12-15，LSPPA 网站 2026-12-16 发布', published_at: '2026-12-16', deadline: '2027-01-12 15:00', url: 'https://lagosppa.gov.ng/lamata-request-for-expressions-of-interest/', origin: '拉各斯州公共采购局 LSPPA', origin_type: '政府官方', discovery: 'LSPPA 官网最新公告', funder: '法国开发署（AFD）及欧盟“Sustainable mobility: Urban Nodes”项目（由 AFD 执行）', conditions: '须提供近 15 年同类业绩（最多 25 项），重点看城市轨道可研/设计、客流预测、财务模型与 PPP 经验；每家只能参与一份申请；须附签署的 AFD 诚信声明；联合体须附协议或意向书。', action: '有城市轨道设计咨询业绩的单位可组建联合体，将 PDF 意向书发至 bids@lamata-ng.com（24 小时内应收到回执），或递交 1 正 2 副纸质件。施工企业可借此跟踪后续设计与 PPP 招标。', risk: '前期咨询，不是施工招标；参与前期咨询可能与后续工程投标构成利益冲突，须先核对 AFD 采购规则；金额未披露。', verified_note: `${T} 读取 LSPPA 公告页及 REOI 原件 PDF` },
  { ...b, id: 'wbOP00468021', title: '加纳市场通达与连通项目（GMACP）：约 1,050 km 支线公路升级改造（45 个标段）及监理咨询总采购公告', title_original: 'Ghana Market Access and Connectivity Project (GMACP) - General Procurement Notice', country: 'GH', sectors: ['道路桥梁', '工程咨询'], sector_raw: '世界银行公告（本机人工分类：支线公路）', entity: '加纳道路与公路部 / 支线公路局（DFR）', location: '加纳 4 个片区：上西、萨凡纳、北部；奥蒂、沃尔特、东部；东博诺、博诺、阿散蒂、东部；阿哈福、西北、西部、中部', scope: '支线公路升级改造分 4 个片区（12、13、10、10 个标段）；另有各片区设计审查与施工监理、道路安全审计，以及 4 份绩效养护合同（300、300、250、200 km）。', ref_no: 'OP00468021（世界银行公告号；信贷 IDA-80450-GH）', stage: '采购计划', stage_note: 'General Procurement Notice（总采购公告），不是开放招标；各标段另发具体招标公告', published_at: '2026-11-24', deadline: '', url: 'https://projects.worldbank.org/en/projects-operations/procurement-detail/OP00468021', origin: '世界银行', origin_type: '国际机构官方', discovery: '世界银行采购公告 API 关键词查询', funder: '世界银行 IDA 5 亿美元（项目 P513708）；加纳政府配套 2,300 万美元用于养护', conditions: '按世界银行采购规则（第 7 版，2025 年 9 月）进行国际或国内竞争性招标。', action: '持续跟踪世界银行、DFR（www.dfr.gov.gh）和 BuildersHub 上的各标段招标公告，提前准备支线公路业绩与当地合作方。', risk: '尚未开放投标，各标段规模、发布时间和是否国际招标均未公布；5 亿美元为项目总融资额，不是单个合同金额。', verified_note: `${T} 读取世界银行公告正文（API）` },
];
let added = 0;
for (const a of add) { if (m.items.some((x) => x.url === a.url || x.ref_no === a.ref_no)) continue; m.items.push(a); added++; }
const S = (id, status, note) => { const q = m.sources.find((x) => x.id === id); if (!q) throw new Error(id); Object.assign(q, { status, note, checked_at: NOW }); };
const ghn = m.items.filter((x) => rows.has(x.url)).length;
S('ghaneps', '已核验并更新', `读取当前招标列表 ${gh.pages_read} 页（${gh.rows.length} 条）：无新的开放工程公告；刷新 ${ghn} 条既有记录，其中 ${changed.length} 条截止时间有变更。`);
S('ppa', '可访问，未逐条筛查', '主站可打开；招标列表所在的 tenders.ppa.gov.gh 连接失败，未能筛查。');
S('mrh', '可访问，未逐条筛查', '门户可打开，首页和分类页未返回任何招标条目，无法筛查。');
S('dnccp', '已核验无新增', '首页另有 1 条道路整修询价公告（Golfe 7 市，ADRP N°002，6 个标段），已于 2026-12-22 10:00 截止，未收录；未见其他新招标公告。');
S('osmapt', '可访问，未逐条筛查', 'osmapt.arcop.tg 首页可打开，公开页只有登录入口、无公告列表；旧域名 osmapt.armp.tg 连接失败。');
S('ceet', '可访问，未逐条筛查', '页面可打开，但内容由脚本加载，未读到招标条目。');
S('at2er', '已核验无新增', '通过官网文章接口读取最新 15 篇，最近一条采购公告为 2026-09-24，无新增。');
S('intercom', '已核验并更新', '筛查第一页 12 条公告：无新的工程招标；据其线索找到多哥污泥处理站的 IsDB 原始公告，已补全既有记录。FAO 水泵采购属货物采购，未收录。');
S('nocopo', '可访问，未逐条筛查', '门户可打开，列表动态加载，未读到条目。');
S('bpp', '可访问，未逐条筛查', '官网可打开，首页未见招标公告条目，未逐页筛查。');
S('rea', '已核验无新增', '招标页显示当前没有招标（no tenders）。');
S('nep', '可访问，未逐条筛查', '读取采购公告栏全部 18 个标题，列表未标日期；抽查的 EEP 二期光伏混合电站运维招标已于 2025-04-28 截止，其余文件未逐个打开。');
S('nddc', '可访问，未逐条筛查', '门户可打开，内容由脚本加载，未读到招标条目。');
S('lsppa', '已核验并更新', '读取官网最新 10 篇文章，新增 1 条：LAMATA 紫线轨道可研复核咨询意向征集（2026-12-16 发布）；其余采购公告发布于 2026-09-28 及以前，未收录。');
const wn = `按国家读取世界银行公告 API，开放工程类候选 ${wb.candidates.length} 条，均已在库或不属工程范围；另以关键词查询补充 1 条总采购公告（加纳 GMACP 支线公路）。个人顾问、教材和 IT 采购未收录。`;
S('wb-opps', '已核验并更新', wn); S('wb-proc', '已核验并更新', wn);
S('afdb', '已核验无新增', '用 ego 浏览器读取采购公告列表第一页，没有加纳、多哥、尼日利亚项目；页面首条日期为 2025-01-23，列表可能未及时更新，更早页面未翻阅。');
S('afdb-gpn', '已核验无新增', '用 ego 浏览器读取总采购公告列表第一页（最新 2026-12-17），没有加纳、多哥、尼日利亚项目；更早页面未翻阅。');
S('ungm', '已核验无新增', '用 ego 浏览器按加纳、多哥、尼日利亚筛选近 8 天公告：无新的工程招标。UNDP 阿布贾办公室改造设计监理属机构自身采购，未收录。');
S('dgmarket', '未获授权', 'ego 浏览器打开 DGMarket 时停在安全验证页，未读取，也未尝试通过验证；保留既有 DGMarket 记录及其核验日期。');
m.meta.dgmarket_authorized = false;
const F = new Date().toISOString();
m.meta.last_run = { started_at: STARTED, finished_at: F, result: '成功', runner: '本机任务', note: `GHANEPS 与世界银行已读取；新增 ${added} 条，刷新 ${ref} 条核验日期，${changed.length} 条截止时间变更；DGMarket 停在安全验证页，未读取。` };
m.meta.last_success_at = F;
fs.writeFileSync(P, JSON.stringify(m, null, 1));
console.log(JSON.stringify({ added, ref, changed, total: m.items.length }, null, 1));
