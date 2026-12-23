import fs from 'node:fs';
const STARTED = process.argv[2];
const P = 'data/master.json', m = JSON.parse(fs.readFileSync(P, 'utf8'));
const gh = JSON.parse(fs.readFileSync('data/ghaneps.json', 'utf8')), wb = JSON.parse(fs.readFileSync('data/wb-candidates.json', 'utf8'));
const NOW = new Date().toISOString(), T = '2026-12-23';
if (!gh.ok || !Object.values(wb.status).every((s) => s.ok)) throw new Error('核心来源未成功');
let ref = 0;
const urls = new Set(gh.rows.map((r) => r.url));
for (const x of m.items) {
  if (urls.has(x.url)) { x.verified_at = T; x.verified_note = `GHANEPS 官方列表 ${T} 仍显示为投标阶段`; ref++; }
  else if (['OP00480632', 'OP00484857', 'OP00485667', 'OP00485504', 'OP00486380', 'OP00485313', 'OP00484938', 'OP00484408', 'OP00483425'].some((i) => x.url.endsWith(i))) { x.verified_at = T; x.verified_note = `${T} 世界银行 API 核对，公告仍在列、截止日期未变`; ref++; }
  else if (x.id === 'ungm325626') { x.verified_at = T; x.verified_note = `${T} 复核 UNGM 公告详情页，截止时间未变`; ref++; }
}
const b = { amount: '未披露', dgmarket_url: '', dgmarket: false, conditions: '', terminal_at: null, added_at: NOW, verified_at: T };
const wbu = (i) => `https://projects.worldbank.org/en/projects-operations/procurement-detail/${i}`;
const ecowas = { country: 'TG', sectors: ['工程咨询', '电力电气'], entity: '西非国家经济共同体（ECOWAS）能源与矿业司，会同多哥能源部', location: '多哥 5 个行政大区', stage: '意向征集', published_at: '2026-12-13', deadline: '2027-01-29 16:00', origin: '世界银行', origin_type: '国际机构官方', discovery: '世界银行采购公告 API 关键词查询（区域项目，国家字段为“西部和中部非洲”）', funder: '世界银行 IDA（IDA-D8270，项目 P167569 BEST / P515184 RAISE）', stage_note: 'Request for Expression of Interest；按咨询顾问资质选择（CQS）；公告落款 2026-12-12，世界银行网站 2026-12-13 上线', verified_note: `${T} 读取世界银行公告正文（API）` };
const add = [
  { ...b, id: 'wbOP00487405', title: '多哥 PASLT 项目：31 组 54 kg 钢轨道岔供货（国际竞争性招标）', title_original: 'FOURNITURES DE 31 APPAREILS DE VOIE DE 54 KG', country: 'TG', sectors: ['建筑基础设施'], sector_raw: '世界银行公告（本机人工分类：铁路材料供货）', entity: '多哥交通、开发与农村道路部（MTDPR）PASLT 项目', location: '多哥洛美港交货', scope: '世界银行资助多哥 PASLT 计划，采购 31 组 54 kg 钢轨道岔，CIP 洛美港交货；技术等评分因素 50%、价格 50%。属铁路建设材料供货，非施工合同。', ref_no: '003/AOI/2026/MTDPR/CAB/PRMP/PASLT（TG-UAP-PASLT-579276-GO-RFB）', stage: '正式招标', stage_note: 'Request for Bids，国际竞争性招标（AOI），两阶段选择流程；公告 2026-12-14 发布', published_at: '2026-12-14', deadline: '2027-01-25 10:00', url: wbu('OP00487405'), origin: '世界银行', origin_type: '国际机构官方', discovery: 'InterCom Togo（核对世界银行原始公告）', funder: '世界银行 IDA（信贷 8056-TG / 8057-TG）', conditions: '需制造商授权；投标保证金 3,500 万 FCFA（约 53,357 欧元）；纸质密封递交，不接受电子投标。', action: '向多哥交通部 PRMP（sprmpmtraf@gmail.com）书面索取法文招标文件（免费电邮发送），可与同项目钢轨、轨枕两个供货包一并评估。', risk: '货物供货合同，适合有铁路道岔供货渠道的企业；金额未披露，以招标文件为准。', verified_note: `${T} 读取世界银行公告正文（API）` },
  { ...b, ...ecowas, id: 'wbOP00487193', title: '多哥 5 个大区电网扩展与加密工程环境与社会影响评估（EIES）咨询意向征集', title_original: 'Preparation of Environmental and Social Impact Assessment (ESIA) in Togo', sector_raw: '世界银行公告（本机人工分类：电网工程环评咨询）', scope: '为多哥电网扩展与加密工程编制 5 份简化环境与社会影响评估（每个大区 1 份），含基线调查、替代方案分析、环境与社会管理计划及招标文件条款；工期 24 周。', ref_no: 'NG-ECOWAS-DEM-583676-CS-CQS', url: wbu('OP00487193'), conditions: '至少 10 年环境与社会评估经验，至少 5 份国际金融机构资助的电力或线性工程环评业绩（须附完工证明）；外国咨询机构须联合多哥认可的本国机构或至少一名认可的本国顾问。', action: '以法文准备意向书和业绩证明，发送至 ecowas-reap@ecowas.int，并落实多哥本地合作方。', risk: '环境与社会评估咨询，不是施工合同，但可用于跟踪后续多哥电网扩展工程；金额未披露。世界银行网站登记的截止时刻为 05:00，公告正文为 16:00（UTC），以正文为准，建议提前递交。' },
  { ...b, ...ecowas, id: 'wbOP00487195', title: '多哥 5 个大区电力接入工程移民安置行动计划（PAR）编制咨询意向征集', title_original: 'Preparation of Resettlement Action Plans (RAPs) in Togo', sector_raw: '世界银行公告（本机人工分类：电力工程移民安置咨询）', scope: '为区域电力接入项目在多哥的工程编制 5 份移民安置行动计划（每个大区 1 份），含受影响人口与资产普查、补偿评估、社会经济基线和公众协商；工期 18 周，合同有效期 12 个月。', ref_no: 'NG-ECOWAS-DEM-583677-CS-CQS', url: wbu('OP00487195'), conditions: '至少 10 年环境与社会研究经验，近 10 年至少 3 项国际金融机构资助的线性或电力工程安置计划业绩（须附完工证明）；能同时投入两个全国性工作组和一个双语综合组。', action: '以法文准备意向书和业绩证明，发送至 ecowas-reap@ecowas.int。', risk: '移民安置咨询，不是施工合同；金额未披露。世界银行网站登记的截止时刻为 05:00，公告正文为 16:00（UTC），以正文为准，建议提前递交。' },
  { ...b, id: 'ungm326047', title: '尼日利亚包奇、贡贝、吉加瓦、卡诺、约贝州社区苗圃围栏建设', title_original: 'ITB (2026/FRNIR/FRNIR/138560) - Fencing of Community Nursery in Bauchi, Gombe, Jigawa, Kano and Yobe State.', country: 'NG', sectors: ['建筑基础设施'], sector_raw: 'UNGM：Invitation to bid（围栏工程）', entity: '联合国粮农组织 FAO（尼日利亚）', location: '尼日利亚包奇、贡贝、吉加瓦、卡诺、约贝州', scope: '五州社区苗圃围栏；公告页未列工程量与围栏形式，需登录 UNGM 查看招标文件。', ref_no: '2026/FRNIR/FRNIR/138560', stage: '正式招标', stage_note: 'UNGM 类型：Invitation to bid', published_at: '2026-12-17', deadline: '2027-01-14 17:00', url: 'https://www.ungm.org/Public/Notice/326047', origin: 'UNGM（FAO 发布）', origin_type: '国际机构官方', discovery: 'UNGM 按国家近 8 天公告筛查（本机 ego 浏览器）', funder: '', conditions: '至少完成 UNGM 基础级（Basic）注册；只接受通过 UNGM 门户提交的投标。', action: '注册或登录 UNGM 下载招标文件，核实各州工程量与标段划分。', risk: '小型分散工程，涉及尼日利亚东北部安全敏感州；工程量与金额未披露。', verified_note: `${T} 读取 UNGM 公告详情页` },
  { ...b, id: 'dnccpADRP003', title: '多哥 Golfe 7 市：Kpontavi 公立小学 3 间教室及校长办公室教学楼建设', title_original: "Avis de demande de renseignement de prix ouvert pour les travaux de construction d'un bâtiment de trois (03) classes et direction à l'EPP Kpontavi dans la Commune du Golfe 7", country: 'TG', sectors: ['建筑基础设施'], sector_raw: 'DNCCP 公告（本机人工分类）', entity: 'Golfe 7 市政府（Mairie de la Commune du Golfe 7）', location: '多哥滨海区 Golfe 省 Golfe 7 市 Kpontavi 公立小学', scope: '新建 1 栋 3 间教室带校长办公室的教学楼；工期 3 个月。', ref_no: 'ADRP N°003/MATGLAC/RM/PG/CG7/SG/PRMP/2026', stage: '询价', stage_note: 'Demande de renseignement de prix（公开询价）；DNCCP 网站 2026-12-15 发布', published_at: '2026-12-15', deadline: '2026-12-23 10:00', url: 'https://dnccp.gouv.tg/wp-content/uploads/2026/12/ADRP-N%C2%B0003-MATGLAC-RM-PG-CG7-SG-PRMP-2026.pdf', origin: '多哥 DNCCP', origin_type: '政府官方', discovery: 'DNCCP 官网首页', funder: 'Golfe 7 市 2026 年预算', conditions: '投标保证金 150 万 FCFA；询价文件 25,000 FCFA；法文 1 正 2 副现场递交，不接受电子投标；报价有效期 90 天。', action: '本次收录当天 10:00 即截止，仅供跟踪评审结果。', risk: '收录时距截止仅约两小时，基本无法参与；市级小型工程，金额未披露。', verified_note: `${T} 读取 DNCCP 公告 PDF 原件` },
];
let added = 0;
for (const a of add) { if (m.items.some((x) => x.url === a.url || (a.ref_no && x.ref_no === a.ref_no))) continue; m.items.push(a); added++; }
const S = (id, status, note) => { const s = m.sources.find((x) => x.id === id); if (!s) throw new Error(id); Object.assign(s, { status, note, checked_at: NOW }); };
const ghn = m.items.filter((x) => urls.has(x.url)).length;
S('ghaneps', '已核验并更新', `读取当前招标列表 ${gh.pages_read} 页（${gh.rows.length} 条）：无新的工程类公告；刷新 ${ghn} 条既有记录核验日期。`);
S('ppa', '可访问，未逐条筛查', '主站可打开；招标列表所在的 tenders.ppa.gov.gh 连接超时，未能筛查。');
S('mrh', '可访问，未逐条筛查', '门户可打开，首页和分类页未返回任何招标条目，无法筛查。');
S('dnccp', '已核验并更新', '“招标公告”栏目显示 0 条；首页有 1 条询价公告（Golfe 7 市 3 间教室教学楼，今日 10:00 截止），已收录。');
S('osmapt', '可访问，未逐条筛查', 'osmapt.arcop.tg 首页可打开，公开页只有登录入口、无公告列表；旧域名 osmapt.armp.tg 连接失败。');
S('ceet', '可访问，未逐条筛查', '页面可打开，但内容由脚本加载，未读到招标条目。');
S('at2er', '已核验无新增', '通过官网文章接口读取最新 15 篇，最近一条采购公告为 2026-09-24，无新增。');
S('intercom', '已核验并更新', '筛查开放中的公告列表：发现 1 条未收录的铁路道岔供货招标，已核对世界银行原文并收录；其余工程类公告已在库。');
S('nocopo', '可访问，未逐条筛查', '门户可打开，列表动态加载，未读到条目。');
S('bpp', '可访问，未逐条筛查', '官网可打开，首页未见招标公告条目，未逐页筛查。');
S('rea', '已核验无新增', '招标页显示当前没有招标（no tenders）。');
S('nep', '可访问，未逐条筛查', '资源中心可打开；采购公告栏未标发布日期，未逐个打开文件核对。');
S('nddc', '可访问，未逐条筛查', '门户可打开，内容由脚本加载，未读到招标条目。');
S('lsppa', '可访问，未逐条筛查', '招标页可打开，未逐条筛查。');
const wn = `按国家读取世界银行公告 API，工程类候选 ${wb.candidates.length} 条，均已在库或不属工程范围；另以关键词查询发现国家字段缺失或标为区域的公告，新增 3 条（道岔供货 1 条、多哥电网环评与安置咨询 2 条）。`;
S('wb-opps', '已核验并更新', wn); S('wb-proc', '已核验并更新', wn);
S('afdb', '已核验无新增', '用 ego 浏览器读取采购公告列表第一页，最新公告中没有加纳、多哥、尼日利亚项目；更早页面未翻阅。');
S('afdb-gpn', '已核验无新增', '用 ego 浏览器读取总采购公告列表第一页，最新公告中没有加纳、多哥、尼日利亚项目；更早页面未翻阅。');
S('ungm', '已核验并更新', '用 ego 浏览器按加纳、多哥、尼日利亚筛选近 8 天公告，新增 1 条（FAO 尼日利亚五州苗圃围栏）；其余为非工程采购或机构自身采购，未收录。');
S('dgmarket', '未获授权', 'ego 浏览器打开 DGMarket 时停在安全验证页，未读取，也未尝试通过验证；保留既有 DGMarket 记录及其核验日期。');
m.meta.dgmarket_authorized = false;
const F = new Date().toISOString();
m.meta.last_run = { started_at: STARTED, finished_at: F, result: '成功', runner: '本机任务', note: `GHANEPS 与世界银行已读取；新增 ${added} 条，刷新 ${ref} 条核验日期；DGMarket 停在安全验证页，未读取。` };
m.meta.last_success_at = F;
fs.writeFileSync(P, JSON.stringify(m, null, 1));
console.log({ added, ref, total: m.items.length });
