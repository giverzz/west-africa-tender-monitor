// 2026-12-13 本机任务：翻译云端自动收录 1 条（SPIN 用水者协会咨询），刷新核验日期，来源状态
import fs from 'fs';
const f = 'data/master.json'; const m = JSON.parse(fs.readFileSync(f, 'utf8'));
const g = JSON.parse(fs.readFileSync('data/ghaneps.json', 'utf8'));
const w = JSON.parse(fs.readFileSync('data/wb-candidates.json', 'utf8'));
const dg = JSON.parse(fs.readFileSync('data/dgmarket.json', 'utf8'));
const started = process.argv[2]; const now = new Date().toISOString(); const today = '2026-12-13';

// 1.5 自动收录翻译
let translated = 0;
for (const it of m.items) {
  if (!it.auto_ingested || !String(it.title).includes('中文标题待翻译')) continue;
  if (it.url.endsWith('OP00486380')) {
    Object.assign(it, {
      title: '尼日利亚 SPIN 项目：灌溉区地籍测绘及用水者协会（WUA）组建与能力建设技术援助咨询（意向征集）',
      title_original: it.title_original || "ENGAGEMENT OF A TECHNICAL ASSISTANT FOR CADASTRAL MAPPING, CAPACITY BUILDING, ESTABLISHMENT AND STRENGTHENING OF WATER USERS' ASSOCIATION (WUA)",
      sectors: ['水利灌溉', '工程咨询'], sector_raw: '世界银行公告（本机人工分类）',
      location: '尼日利亚 SPIN 项目模式 1、模式 2 灌溉区',
      scope: '世界银行资助“尼日利亚可持续电力与灌溉项目（SPIN）”子组件 2.1：聘请咨询公司对灌溉区进行地籍测绘，组建并加强用水者协会，使其具备接管二级、三级灌溉设施运行、管理与维护（OMM）的能力；质量与成本选择法（QCBS）。',
      action: '按公告要求向联邦水资源与卫生部 SPIN 项目办提交意向书（公司简介、类似灌溉/用水者协会/地籍测绘业绩、关键人员），截止前核实提交地址与方式。',
      risk: '世界银行官方公告；属咨询服务，偏重社会与机构建设，工程施工内容少；截止时间为尼日利亚当地时间（WAT）。',
      verified_note: `${today} 读取世界银行公告正文（API），本机翻译并人工分类`,
    });
    delete it.auto_ingested; translated++;
  }
}

// 5 刷新核验日期：仍在官方列表的记录
const gUrls = new Set(g.rows.map((r) => r.url));
const wUrls = new Set((w.candidates || []).map((r) => r.url));
let reverified = 0;
for (const it of m.items) {
  if (gUrls.has(it.url) || wUrls.has(it.url)) { if (it.verified_at !== today) { it.verified_at = today; reverified++; } }
}

// 6 来源状态
const S = Object.fromEntries(m.sources.map((s) => [s.id, s]));
const set = (id, status, note) => { if (S[id]) Object.assign(S[id], { status, checked_at: now, note }); };
set('ghaneps', '已核验无新增', `${today} 本机读取当前招标列表 8 页（80 条）：工程/能源相关均已在库；新出现的 ECG 电动汽车采购（车辆，排除）及 2 条已截止项目未收录；${reverified} 条记录刷新核验日期（含世界银行）。`);
const wbNote = `${today} 本机读取世界银行采购公告 API（加纳/多哥/尼日利亚），开放工程类候选 ${w.candidates.length} 条：12 条已在库；新出现 2 条为吉加瓦州、卡诺州 AGILE 项目电脑/投影仪等 IT 设备采购（排除）；翻译云端自动收录的 SPIN 用水者协会咨询 1 条。`;
set('wb-opps', '已核验无新增', wbNote); set('wb-proc', '已核验无新增', wbNote);
const same = (x) => `${today} 本机 HTTP 200，页面文本与 2026-12-12 完全相同`;
set('ppa', '可访问，未逐条筛查', same() + '；首页为导航，招标实际发布在 GHANEPS，未逐条筛查');
set('mrh', '可访问，未逐条筛查', same() + '；首页“Featured Bids”由脚本加载，静态页面未读出公告条目');
set('dnccp', '可访问，未逐条筛查', same() + '；首页仅见 2026 年采购计划（PPM）与公报，未逐条筛查');
set('osmapt', '访问失败', `${today} 本机请求 osmapt.armp.tg 无响应（HTTP 000）；既有记录保持原样`);
set('ceet', '可访问，未逐条筛查', `${today} HTTP 200，静态页面仅约 4 KB，未读出公告条目，未逐条筛查`);
set('intercom', '已核验无新增', same() + '（招标列表最新发布仍为 2026 年 9 月），无新增');
set('nocopo', '可访问，未逐条筛查', same() + '，未逐条筛查');
set('bpp', '可访问，未逐条筛查', same() + '；静态页面未读出招标公告条目');
set('rea', '已核验无新增', same() + '；招标页显示 “No tenders matching your search criteria”');
set('nep', '可访问，未逐条筛查', same() + '，未逐条筛查');
set('nddc', '可访问，未逐条筛查', `${today} HTTP 200，但页面仅约 0.8 KB（脚本加载），未读出公告条目，未逐条筛查`);
set('afdb', '访问失败', `${today} 本机请求返回 HTTP 403；既有 AfDB 记录保持原样`);
set('afdb-gpn', '访问失败', `${today} 本机请求返回 HTTP 403；既有 AfDB 记录保持原样`);
set('ungm', '可访问，未逐条筛查', `${today} HTTP 200，公告列表由脚本加载，静态页面未读出公告条目，未逐条筛查`);
const dgOk = dg.ok && dg.logged_in;
if (!dgOk) {
  set('dgmarket', '未获授权', `${today} ego 浏览器读取 DGMarket 列表两次均失败：加纳列表页 60 秒加载超时（readyState=loading），未能确认登录会话，未读取任何会员公告；未尝试登录或绕过；既有 DGMarket 记录及核验日期保持原样。`);
  m.meta.dgmarket_authorized = false;
}

// 7 meta.last_run
const coreOk = g.ok && (w.candidates || []).length > 0;
const fin = new Date().toISOString();
m.meta.last_run = { started_at: started, finished_at: fin, result: coreOk ? '成功' : '失败', runner: '本机任务',
  note: coreOk ? `本机更新：GHANEPS、世界银行读取成功，无新增工程类公告；翻译云端收录 1 条；刷新核验 ${reverified} 条；DGMarket 页面加载超时，记为未获授权；其余来源页面与昨日相同。`
               : 'GHANEPS 或世界银行读取失败' };
if (coreOk) m.meta.last_success_at = fin;
fs.writeFileSync(f, JSON.stringify(m, null, 2));
console.log({ translated, reverified, coreOk, dgOk, items: m.items.length });
