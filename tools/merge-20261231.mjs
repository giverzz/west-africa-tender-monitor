import fs from 'node:fs';
const STARTED = '2026-12-31T08:01:07Z';
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const P = 'data/master.json', m = rd(P), D = 'data/src-20261231/', T = '2026-12-31';
const gh = rd('data/ghaneps.json'), g16 = rd('data/tmp/gh14.json'), wb = rd('data/wb-candidates.json'), pp = rd(D + 'ppfull.json');
const NOW = new Date().toISOString();
if (!gh.ok || !Object.values(wb.status).every((s) => s.ok)) throw new Error('核心来源未成功');
const touched = new Set(), miss = [];
const mark = (x, note) => { x.verified_at = T; x.verified_note = note; touched.add(x.id); };
const rows = new Map([...g16.rows, ...gh.rows].map((r) => [r.url, r])); let ghn = 0; const chg = [];
for (const x of m.items) {
  const r = rows.get(x.url); if (!r) continue;
  let extra = '';
  if (r.deadline !== x.deadline) { extra = `；截止时间由 ${x.deadline} 改为 ${r.deadline}`; chg.push(x.title + extra); x.action = String(x.action).replace(x.deadline, r.deadline); x.deadline = r.deadline; }
  mark(x, `GHANEPS 官方列表 ${T} 仍在列，平台状态为“${r.status}”${extra}`); ghn++;
}
const nb = m.items.find((x) => x.id === 'gh4255276');
nb.ref_no = 'AWDA/WKS/CNB/01/27';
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
const links = new Set(pp.map((p) => p.link));
for (const x of m.items) if (links.has(x.url)) mark(x, `${T} 转载站公告仍在列`);
const cog = fs.readFileSync(D + 'coginta.html', 'utf8');
for (const [id, d] of [['dg118807450', '31.12.2026'], ['dg119737377', '05.02.2027']]) { const x = m.items.find((i) => i.id === id); if (x && cog.includes(d)) mark(x, `${T} 复核 Coginta 官网招标页，截止日期未变`); else miss.push(id); }

const base = { amount: '未披露', dgmarket_url: '', dgmarket: false, terminal_at: null, added_at: NOW, verified_at: T };
const add = [
  { ...base, id: 'gh4316987', country: 'GH', sectors: ['建筑基础设施'], sector_raw: 'GHANEPS 列表（本机人工分类）',
    title: '塔马利 Ambariyya 高中/Vittin 社区卫生服务站（CHPS）建设与家具配置', title_original: 'Construction and Furnishing of 1No.CHPS Compound at Ambariyya SHS/Vittin.',
    entity: 'Tamale Metropolitan Assembly', location: '加纳北部大区塔马利市 Ambariyya SHS/Vittin', scope: '新建 1 处社区卫生规划与服务站（CHPS）并配置家具。',
    ref_no: 'NR/TaMA/DACF/WKS/15/27', stage: '正式招标', stage_note: 'National Competitive Tendering；GHANEPS 状态 Bid Submission', published_at: '2026-12-30 20:32', deadline: '2027-01-15 11:00',
    url: 'https://www.ghaneps.gov.gh/epps/cft/prepareViewCfTWS.do?resourceId=4316987', origin: 'GHANEPS', origin_type: '政府官方', discovery: 'GHANEPS 当前招标列表（本机任务）', funder: '',
    conditions: '国内竞争性招标，工程等级 Medium；投标参与费 300 加纳塞地；需提交投标保证金，按比例 2%；不分标段；最低评标价合格标中标；2027-01-15 11:30 开标。',
    action: '登录 GHANEPS 下载招标文件，核实资格与工程量；澄清截止 2027-01-01 17:00，有疑问须立即提出。', risk: '国内竞争性招标，外资承包商需确认是否可参与；单体卫生站，规模小；金额未披露，工程范围依据公告标题整理。', verified_note: `${T} 读取 GHANEPS 公告详情页` },
  { ...base, id: 'ppYobeRoads', country: 'NG', sectors: ['道路桥梁', '水利灌溉'], sector_raw: '转载公告（本机人工分类）',
    title: '约贝州工程部：首府达马图鲁 25 km 市政道路及 50 km 排水沟建设', title_original: 'Yobe State Ministry of Works-Invitation for Bid for the Construction of 25km Township Roads and 50km Drainages at Damaturu the State Capital',
    entity: 'Yobe State Ministry of Works', location: '尼日利亚约贝州达马图鲁（Damaturu）', scope: '在州首府达马图鲁新建 25 km 市政道路和 50 km 排水沟。',
    ref_no: '', stage: '正式招标', stage_note: 'Invitation for Bid（文末注释又称 expression of interest）；转载站 2026-12-31 发布', published_at: '2026-12-29', deadline: '2027-01-11 12:00',
    url: pp.find((p) => p.id === 44267).link, origin: 'Public Procurement NG', origin_type: '第三方转载', discovery: 'Public Procurement NG 转载站', funder: '',
    conditions: '公告要求提交：CAC 注册证书、2023–2025 年公司所得税完税证明、2023–2025 年审计报表、公司简介、银行资信函等财务能力证明、约贝州公共采购局登记证明。招标文件费 15 万奈拉，不退；投标有效期最长 120 天。',
    action: '尽快联系约贝州工程部常务秘书办公室购买招标文件，并确认实际截止日；标书一式两份密封递交，按较早的 2027-01-11 12:00 准备。',
    risk: '公告自相矛盾：正文写 2027-01-11 12:00 截止并开标，文末计划表写 2027-01-12，本站按较早日期记录。金额未披露；达马图鲁位于东北部，需先评估安保。原文来自转载站，未找到采购方官网公告，投标前须向采购方核实。', verified_note: `${T} 读取转载公告全文；约贝州政府官网返回 503，未能核对原件` },
  { ...base, id: 'ppSAPZDesign', country: 'NG', sectors: ['工程咨询', '建筑基础设施'], sector_raw: '官方征集函（本机人工分类）',
    title: '尼日利亚 SAPZ 二期第二批：六州农产品加工园区与农业转型中心详细工程设计咨询意向征集（6 个标段）', title_original: 'Consultancy Services for Detailed Engineering Designs of Agro-Industrial Hubs and Agricultural Transformation Centres, SAPZ Phase 2 Tranche 2',
    entity: 'SAPZ National Program Co-ordination Office（联邦农业与粮食安全部）', location: '尼日利亚阿比亚、阿夸伊博姆、包奇、吉加瓦、翁多、约贝六州',
    scope: '为 6 个农产品加工园区（各约 150 公顷）和 12 个农业转型中心（各 15–20 公顷）编制可施工的详细设计：测量与地勘、总平面、建筑结构、道路排水、给排水与污水处理、供电（电网及光伏混合）、消防与通信，以及工程量清单、造价和施工招标文件。每州 1 个标段，每标段工期 6 个月，预计 2027 年 4 月开始。',
    ref_no: 'P-NG-AAA-002（项目编号）', stage: '意向征集', stage_note: 'Request for Expressions of Interest（Consulting Services – Firm）；短名单后按 QCBS 选择', published_at: '2026-12-29', deadline: '2027-01-29 12:00',
    url: 'https://sapz.gov.ng/wp-content/uploads/2026/12/REOI_Final.pdf', origin: 'SAPZ', origin_type: '政府官方', discovery: 'Public Procurement NG 转载站', funder: '非洲开发银行（已申请，尚未落实）',
    conditions: '征集函要求提供：公司概况与注册；近 10 年基础设施设计经验；近 10 年至少 2 项类似业绩（附业主、金额、地点、日期及完工证明）；尼日利亚或撒哈拉以南非洲及多边银行项目经验；技术管理能力，含 COREN 注册工程师。可组联营体或分包。',
    action: '从 SAPZ 官网下载工作大纲，选定标段；英文意向书合成一个 PDF，2027-01-29 12:00（当地时间）前以邮件或当面递交，并注明标段号。',
    risk: '这是设计咨询，不是施工招标。项目仍在评估阶段，融资尚未落实。征集函未说明承担设计后能否参加后续施工投标，有意施工的企业应先书面澄清。部分场址的环评和移民安置文件尚未完成。金额未披露。', verified_note: `${T} 读取 SAPZ 官网征集函 PDF 全文，标段与截止时间已核` },
];
for (const a of add) { if (m.items.some((x) => x.id === a.id || x.url === a.url)) throw new Error('重复 ' + a.id); m.items.push(a); }

const nowS = NOW.slice(0, 16).replace('T', ' '), U = new Set(m.items.map((x) => x.url));
const openN = gh.rows.filter((r) => !U.has(r.url) && r.deadline > nowS).length;
const S = (id, status, note) => { const q = m.sources.find((x) => x.id === id); if (!q) throw new Error(id); Object.assign(q, { status, note, checked_at: NOW }); };
const Y = '昨日';
S('ghaneps', '已核验并更新', `读取当前招标列表 ${gh.pages_read} 页（${gh.rows.length} 条），另翻到第 ${g16.pages_read} 页核对既有记录：新增 1 条（塔马利 CHPS 卫生站），${chg.length} 条截止时间有变更（Sege 护士平房延至当日 16:00），共核对 ${ghn} 条既有记录。前 8 页其余尚未截止且不在库的 ${openN} 条为药品试剂、家具、车辆、电脑、设备或工具，未收录。`);
S('ppa', '可访问，未逐条筛查', `主站可打开，首页与${Y}相同；招标列表所在的 tenders.ppa.gov.gh 连接失败，未能筛查。`);
S('mrh', '可访问，未逐条筛查', `门户可打开，首页与${Y}相同，未返回任何招标条目，无法筛查。`);
S('gha', '已核验无新增', `招标页与${Y}相同，仍仅 1 条已截止公告（沃尔特河新斜拉桥，2026-10-22 截止）。`);
S('vra', '已核验无新增', `招标列表第一页与${Y}相同，无新公告；未翻后续页。`);
S('dnccp', '已核验无新增', `首页正文与${Y}相同，未见新招标公告。`);
S('osmapt', '可访问，未逐条筛查', `osmapt.arcop.tg 首页可打开，内容与${Y}相同，未逐条筛查（此前核实公开页只有登录入口）。`);
S('ceet', '可访问，未逐条筛查', '页面可打开，但内容由脚本加载，未读到招标条目。');
S('at2er', '已核验无新增', '读取官网文章接口最新 15 篇标题，最近一条为 2026-09-24，无新公告。');
S('intercom', '已核验无新增', `第一页公告与${Y}相同，无新增；未翻后续页。`);
S('nocopo', '可访问，未逐条筛查', '门户可打开，列表动态加载，未读到条目。');
S('bpp', '可访问，未逐条筛查', `官网可打开，首页正文较${Y}无新增内容，未逐页筛查。`);
S('rea', '已核验无新增', `招标页正文与${Y}相同，当前没有招标。`);
S('nep', '可访问，未逐条筛查', `页面与${Y}相同；采购公告栏文件未逐个打开。`);
S('nddc', '可访问，未逐条筛查', '门户可打开，内容由脚本加载，未读到招标条目。');
S('lsppa', '已核验无新增', '读取官网最新 15 篇文章标题，最近一条为 2026-12-16（LAMATA 紫线，已在库），无新增。');
S('ppng', '已核验并更新', `读取最新 ${pp.length} 条：新增 2 条（约贝州达马图鲁道路排水；SAPZ 六州设计咨询，后者已核到项目官网）。非官方转载站。`);
const bad = miss.filter((x) => /^OP/.test(x));
const wn = `按国家读取世界银行公告 API，开放候选 ${wb.candidates.length} 条，均已在库。逐条核对既有开放公告 ${wbn} 条，截止日期未变${bad.length ? '；未能核对：' + bad.join('、') : ''}。`;
S('wb-opps', '已核验无新增', wn); S('wb-proc', '已核验无新增', wn);
const ego = 'ego 浏览器任务空间在本次运行中已结束，未再使用';
S('afdb', '访问失败', `直接访问返回 403；${ego}。既有记录保留。`);
S('afdb-gpn', '访问失败', `直接访问返回 403；${ego}。既有记录保留。`);
S('ungm', '可访问，未逐条筛查', `${ego}，未能按国家筛查公告列表；只复核了库中 2 条公告的详情页，截止日期未变。`);
S('dgmarket', '未获授权', `停在安全验证页面，未读取（不绕过验证）；随后${ego}。既有 DGMarket 记录及其核验日期保留。`);
m.meta.dgmarket_authorized = false;
const F = new Date().toISOString();
m.meta.last_run = { started_at: STARTED, finished_at: F, result: '成功', runner: '本机任务', note: `GHANEPS 与世界银行均已读取；新增 ${add.length} 条，核对既有记录 ${touched.size} 条，截止时间变更 ${chg.length} 条。DGMarket 停在安全验证，AfDB 与 UNGM 列表未读取。` };
m.meta.last_success_at = F;
fs.writeFileSync(P, JSON.stringify(m, null, 1));
console.log(JSON.stringify({ added: add.length, refreshed: touched.size, ghn, chg, wbn, miss, openN, total: m.items.length }));
