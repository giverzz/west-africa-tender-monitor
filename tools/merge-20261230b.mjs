import fs from 'node:fs';
const STARTED = process.argv[2];
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const P = 'data/master.json', m = rd(P), D = 'data/src-20261230b/', T = '2026-12-30', AM = '今日早晨';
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
const links = new Set(pp.map((p) => p.link));
for (const x of m.items) if (links.has(x.url)) mark(x, `${T} 转载站公告仍在列`);

const dgu = (id) => 'https://www.dgmarket.com/tenders/np-notice.do?keywords=&noticeId=' + id;
const COG = 'https://coginta.org/en/calls-for-tenders/';
const NAMA = 'https://nama.gov.ng/wp-content/uploads/2026/12/2026-IGR-ADVERT.pdf';
// 既有 Coginta 6 处哨所：找到采购方官方页面
const c6 = m.items.find((i) => i.id === 'dg118807450');
Object.assign(c6, { url: COG, origin: 'Coginta', origin_type: '国际机构官方', location: '加纳萨凡纳大区（Savannah Region），具体地点见招标文件',
  action: '在 Coginta 官网招标页下载招标文件，立即核实递交时刻、资格与提交方式；距截止仅剩一天。',
  risk: '官网只写截止日期 2026-12-31，未写具体时刻；招标文件压缩包本次未下载，资格与保证金要求未核。' });
mark(c6, `${T} 在采购方 Coginta 官网招标页核到本项目，截止日期 2026-12-31 一致`);
const base = { ref_no: '', stage: '正式招标', published_at: '', amount: '未披露', discovery: 'DGMarket 会员公告', dgmarket: true, verified_at: T, terminal_at: null, added_at: NOW, sector_raw: 'DGMarket 列表（本机人工分类）' };
const add = [
  { ...base, id: 'dg119737377', country: 'GH', sectors: ['建筑基础设施'], title: '加纳北部 7 处社区警务所、4 处社区和平中心建设及博诺大区和平委员会办公室翻修',
    title_original: 'Construction of 7 community police posts and 4 community peace centers in the Northern, North-East, Upper East and Upper West regions, and renovation of the Bono Regional Peace Council office, Ghana',
    entity: 'Coginta Ghana LBG', location: '加纳北部、东北、上东、上西大区及博诺大区', scope: '新建 7 处社区警务所和 4 处社区和平中心（北部、东北、上东、上西大区），并翻修博诺大区和平委员会办公室。',
    stage_note: 'Coginta 官网 Calls for tenders；DGMarket 类型：Invitation for Bids；DGMarket 收录 2026-12-28', deadline: '2027-02-05', url: COG, origin: 'Coginta', origin_type: '国际机构官方', dgmarket_url: dgu('119737377'), funder: '', conditions: '',
    action: '在 Coginta 官网招标页下载招标文件（Tender.zip），核实分标、资格、保证金、递交时刻与方式。', risk: '官网只写截止日期，未写具体时刻；招标文件压缩包本次未下载，分标、资格与保证金要求未核；工地分散在多个大区，需考虑运输与安保成本。',
    verified_note: `${T} 核对 Coginta 官网招标页，标题与截止日期 2027-02-05 一致` },
  { ...base, id: 'dg119737770', country: 'NG', sectors: ['建筑基础设施', '电力电气'], title: '尼日利亚空域管理局（NAMA）2026 年自筹资金项目：机场技术楼、住宅及发电机、UPS、稳压器安装（标段 3–8）',
    title_original: 'NAMA - Invitation to Tender for 2026 Internally Generated Revenue (IGR) Capital Appropriated Projects', entity: 'Nigerian Airspace Management Agency (NAMA)', location: '尼日利亚迈杜古里、阿布贾、奥韦里国际机场（设备标段地点公告未载明）',
    scope: '工程类标段：标段 3 静态自动稳压器（AVR）供货安装；标段 4 发电机采购安装；标段 5 UPS 采购安装；标段 6 迈杜古里国际机场技术楼；标段 7 阿布贾国际机场两居室半独立平房；标段 8 奥韦里国际机场三居室平房。标段 1 深循环蓄电池和标段 2 计算机设备属货物采购。',
    stage_note: 'Invitation to Tender；DGMarket 标为 National procurement，按标段分列 8 条（119737639–642、119737768–771），收录 2026-12-28；公告未载明发布日期', deadline: '2027-01-11 10:00', url: NAMA, origin: 'NAMA', origin_type: '政府官方', dgmarket_url: dgu('119737770'), funder: 'NAMA 2026 年自筹收入（IGR）资本预算',
    conditions: '公告 C 节要求提交（缺任一项可能被取消资格）：CAC 注册及章程、2023–2025 年完税证明、增值税登记、PENCOM、ITF、NSITF 证明、BPP 承包商数据库登记（IRR 或证书）、2023–2025 年审计报表、近 3 年同类业绩、银行资信函、设备证明、宣誓书；设备供货另需原厂授权；联营体需 MOU。C 节第 18 条要求随财务标提交报价的 2%（原文未写明形式）。F 节：每家公司最多投 2 个标段。',
    action: '招标文件免费，可到 NAMA 采购部或官网领取；技术标与财务标分开密封，一正两副，财务标另附 U 盘电子版；2027-01-11 10:00 前送 NAMA 总部附楼（ICMC Mediation House, KM 9 Umaru Musa Yar’adua Expressway）。先向 NAMA 确认 2% 的形式和 2027 年证照要求。',
    risk: '公告要求多项证照有效至 2026-12-31，而截止日在 2027 年 1 月，需确认是否要换新证；资格要求以尼日利亚本地注册公司为前提；金额未披露；迈杜古里工地需评估安保风险。', verified_note: `${T} 读取 NAMA 官网招标公告 PDF 全文，标段与截止时间已核` },
];
for (const a of add) { if (m.items.some((x) => x.id === a.id || x.dgmarket_url === a.dgmarket_url || (x.url === a.url && a.url !== COG))) throw new Error('重复 ' + a.id); m.items.push(a); touched.add(a.id); }

// DGMarket 列表：补交叉链接并刷新既有记录
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
let dgn = 0, linked = 0;
for (const r of dg.rows) {
  let x = m.items.find((i) => (i.dgmarket_url || '').endsWith('noticeId=' + r.noticeId));
  if (!x && !/Plan/.test(r.type)) { x = m.items.find((i) => i.country === r.country_code && !i.dgmarket_url && norm(i.title_original) === norm(r.title)); if (x) { x.dgmarket_url = dgu(r.noticeId); x.dgmarket = true; linked++; } }
  if (!x) continue; dgn++;
  if (x.deadline && r.deadline && x.deadline.slice(0, 10) !== r.deadline) { miss.push(`dg${r.noticeId} 库${x.deadline} 列表${r.deadline}`); continue; }
  if (!touched.has(x.id)) mark(x, `${T} DGMarket 会员列表仍在列${x.deadline && r.deadline ? '，截止日期未变' : ''}`);
}
const nowS = NOW.slice(0, 16).replace('T', ' '), U = new Set(m.items.map((x) => x.url));
const openN = gh.rows.filter((r) => !U.has(r.url) && r.deadline > nowS).length;
const S = (id, status, note) => { const q = m.sources.find((x) => x.id === id); if (!q) throw new Error(id); Object.assign(q, { status, note, checked_at: NOW }); };
S('ghaneps', '已核验并更新', `当日第二次读取当前招标列表 ${gh.pages_read} 页（${gh.rows.length} 条）：${AM}已新增 3 条、更新 1 条截止时间，本次无新增，${ghn} 条既有记录截止时间均未变。其余尚未截止且不在库的 ${openN} 条为家具、车辆、电脑、缝纫机等设备、药品试剂或工具，未收录。`);
S('ppa', '可访问，未逐条筛查', `主站可打开，首页与${AM}相同；招标列表所在的 tenders.ppa.gov.gh 连接失败，未能筛查。`);
S('mrh', '可访问，未逐条筛查', `门户可打开，首页与${AM}相同，未返回任何招标条目，无法筛查。`);
S('gha', '已核验无新增', '招标页仍仅 1 条：JICA 资助沃尔特河新斜拉桥（GHA/HO/TRC/02/2026），2026-10-22 已截止，无新公告。');
S('vra', '已核验无新增', `招标列表第一页（共 12 页）与${AM}相同，无新公告；未翻后续页。`);
S('dnccp', '已核验无新增', `首页正文与${AM}相同，未见新招标公告。`);
S('osmapt', '可访问，未逐条筛查', `osmapt.arcop.tg 首页可打开，内容与${AM}相同，未逐条筛查（此前核实公开页只有登录入口）。`);
S('ceet', '可访问，未逐条筛查', '页面可打开，但内容由脚本加载，未读到招标条目。');
S('at2er', '已核验无新增', '读取官网文章接口最新 15 篇标题，最近一条为 2026-09-24 的项目监测评价咨询征集，无新公告。');
S('intercom', '已核验无新增', `第一页公告与${AM}相同，无新增；未翻后续页。`);
S('nocopo', '可访问，未逐条筛查', '门户可打开，列表动态加载，未读到条目。');
S('bpp', '可访问，未逐条筛查', `官网可打开，首页正文与${AM}相同，未逐页筛查。`);
S('rea', '已核验无新增', `招标页正文与${AM}相同，显示“No opportunities found”，当前没有招标。`);
S('nep', '可访问，未逐条筛查', `页面与${AM}相同；采购公告栏文件未逐个打开。`);
S('nddc', '可访问，未逐条筛查', '门户可打开，内容由脚本加载，未读到招标条目。');
S('lsppa', '已核验无新增', '读取官网最新文章标题，最近一条采购公告为 2026-12-16（LAMATA 紫线，已在库），无新增。');
S('ppng', '已核验无新增', `读取 2026-12-24 以来的 ${pp.length} 条，与${AM}相同，无新增工程公告。非官方转载站。`);
const bad = miss.filter((x) => /^OP/.test(x));
const wn = `按国家读取世界银行公告 API，开放候选 ${wb.candidates.length} 条，均已在库。逐条核对既有开放公告 ${wbn} 条，截止日期未变${bad.length ? '；未能核对：' + bad.join('、') : ''}。`;
S('wb-opps', '已核验无新增', wn); S('wb-proc', '已核验无新增', wn);
S('afdb', '已核验无新增', '用 ego 浏览器读取采购公告列表第一页，没有加纳、多哥、尼日利亚项目；页面首条日期为 2025-01-23，列表可能未及时更新，更早页面未翻阅。');
S('afdb-gpn', '已核验无新增', '用 ego 浏览器读取总采购公告列表第一页（最新 2026-12-17），没有加纳、多哥、尼日利亚项目；更早页面未翻阅。');
S('ungm', '已核验无新增', '用 ego 浏览器按加纳、多哥、尼日利亚筛选近 8 天公告：较今日早晨只多 1 条疫苗采购，无三国境内的工程招标。');
const plans = dg.rows.filter((r) => /Procurement Plan/i.test(r.type)).length;
S('dgmarket', '已核验并更新', `${AM}停在安全验证，本次会员会话正常，读取近一周列表 ${dg.rows.length} 条（多哥近一周为空）：新增 ${add.length} 条（Coginta 警务所与和平中心、NAMA 机场工程），均已核到采购方官网；Coginta 六处哨所记录改用官网链接；给 ${linked} 条 GHANEPS 记录补了交叉链接；既有记录 ${dgn - add.length} 条仍在列。其中 ${plans} 条为采购计划，未作为招标收录。`);
m.meta.dgmarket_authorized = true;
const F = new Date().toISOString();
m.meta.last_run = { started_at: STARTED, finished_at: F, result: '成功', runner: '本机任务', note: `当日第二次运行：GHANEPS、世界银行与 DGMarket 会员列表均已读取；新增 ${add.length} 条，刷新 ${touched.size} 条核验日期。` };
m.meta.last_success_at = F;
fs.writeFileSync(P, JSON.stringify(m, null, 1));
console.log(JSON.stringify({ added: add.length, linked, dgn, refreshed: touched.size, ghn, wbn, miss, openN, total: m.items.length }));
