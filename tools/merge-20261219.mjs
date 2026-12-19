import fs from 'fs';
const p = 'data/master.json'; const m = JSON.parse(fs.readFileSync(p, 'utf8'));
const g = JSON.parse(fs.readFileSync('data/ghaneps.json', 'utf8'));
const w = JSON.parse(fs.readFileSync('data/wb-candidates.json', 'utf8'));
const dg = JSON.parse(fs.readFileSync('data/dgmarket.json', 'utf8'));
const now = new Date().toISOString(); const today = '2026-12-19'; const STARTED = process.argv[2];
const U = (id) => `https://www.dgmarket.com/tenders/np-notice.do?keywords=&noticeId=${id}`;
const base = { amount: '未披露', dgmarket: true, origin: 'DGMarket', origin_type: '会员来源', discovery: 'DGMarket 会员公告', published_at: '', conditions: '', verified_at: today, terminal_at: null, added_at: now, sector_raw: 'DGMarket 列表（本机人工分类）' };
const ONLY = '仅见于 DGMarket，需以采购方文件为准；未找到采购方原始公告链接，发布日期未知。';
const ACT = '查找采购方原始公告或联系采购方获取招标文件，核实资格、截止时间与提交方式后再决定是否参与。';
const defs = [
 { n: '119390980', title: '加纳 VRA Kpong 大坝修复项目：坝堤上游边坡修复施工监理咨询征集（EOI）', to: 'VOLTA RIVER AUTHORITY REQUEST FOR EXPRESSION OF INTEREST (EOI) KPONG DAM REHABILITATION PROJECT (KDRP): CONSULTANCY SERVICES FOR THE CONSTRUCTION SUPERVISION OF THE REPAIR OF THE UPSTREAM SLOPE OF THE DYKES OF THE KPONG DAM', country: 'GH', sectors: ['工程咨询', '水利灌溉', '电力电气'], entity: 'Volta River Authority (VRA)', location: '加纳 Kpong 大坝', scope: 'Kpong 大坝修复项目（KDRP）中坝堤上游边坡修复工程的施工监理咨询服务意向征集；编号 GR/VRA/CS/0018/2026。', ref_no: 'GR/VRA/CS/0018/2026', stage: '意向征集', stage_note: 'DGMarket 类型：Request for Expressions of Interest；国际采购；DGMarket 收录 2026-12-18', deadline: '2027-01-22', funder: '欧洲投资银行（EIB）', conditions: '本地咨询公司需提供公司注册证、税务清关证、增值税证、SSNIT 证、PPA 注册证、公司类似经验与关键人员资料；外国咨询公司提供注册文件、经验与关键人员。', action: '准备咨询公司资质与大坝/水工监理业绩，联系 VRA 采购部获取 EOI 全文，2027-01-22 前提交。', risk: ONLY + ' 与同日预审公告（GR/VRA/WK/0030/2026）配套。' },
 { n: '119390983', title: '加纳 VRA Kpong 大坝坝堤上游边坡修复工程资格预审', to: 'REPAIR OF THE UPSTREAM SLOPE OF THE DYKES OF KPONG DAM', country: 'GH', sectors: ['水利灌溉', '电力电气', '建筑基础设施'], entity: 'Volta River Authority (VRA)', location: '加纳 Kpong 大坝', scope: 'Kpong 大坝修复项目中坝堤上游边坡修复工程的承包商资格预审；编号 GR/VRA/WK/0030/2026。', ref_no: 'GR/VRA/WK/0030/2026', stage: '资格预审', stage_note: 'DGMarket 类型：Prequalification Notice；国际采购；预审文件 2026-12-16 至 2027-01-29 每工作日 08:00–15:00 GMT 可书面申请购买（GHS600 或 US$50，不退款）', deadline: '2027-01-29', funder: '欧洲投资银行（EIB）', action: '书面申请并购买预审文件，准备大坝/边坡防护类似工程业绩，2027-01-29 前提交。', risk: ONLY + ' 国际采购，文件需付费购买。' },
 { n: '119327837', title: '多哥 Afagnan 与 Djarkpanga 粪污（化粪池污泥）处理站建设', to: 'Travaux de construction de stations de traitement des boues de vidange à Afagnan et Djarkpanga', country: 'TG', sectors: ['水利灌溉', '建筑基础设施'], entity: 'Islamic Development Bank Group (IsDB) / 多哥', location: '多哥 Afagnan、Djarkpanga', scope: '在 Afagnan 与 Djarkpanga 两地建设粪污污泥处理站（施工类，DGMarket 类别 Construction work）。', stage: '正式招标', stage_note: 'DGMarket 类型：Invitation for Bids；国际采购；法语；含招标文件附件（2026-12-17）；DGMarket 收录 2026-12-17', deadline: '2027-02-05', funder: '伊斯兰开发银行（IsDB）', action: '通过 DGMarket 下载招标文件附件，核对资格要求；原文页链接见 IsDB 项目采购页 isdb.org/project-procurement/node/4556。', risk: '仅见于 DGMarket / IsDB 采购页，需以 IsDB 招标文件为准；截止时间未标注具体时刻。' },
 { n: '119265701', title: '尼日利亚奥约州 Atiba 地方政府：两条道路排水、涵洞、土方与沥青路面施工', to: 'Atiba Local Government, Oyo State-Invitation To Tender For The Construction Of Drains, Culverts, Earthworks And Asphatic Pavement Of: Ashipa – Abolupe – Ebu – Awujola Road And Adegbayibi – Agbaakin Isale – Akeede Junction – Omo-Oba Junction – Adikunta – Samu Junction Road In Atiba Local Government Area.', country: 'NG', sectors: ['道路桥梁'], entity: 'Atiba Local Government, Oyo State', location: '尼日利亚奥约州 Atiba', scope: 'Ashipa–Abolupe–Ebu–Awujola 路与 Adegbayibi–Agbaakin Isale–Akeede Junction–Omo-Oba Junction–Adikunta–Samu Junction 路的排水沟、涵洞、土方与沥青路面施工。', stage: '正式招标', stage_note: 'DGMarket 类型：Invitation for Bids；原广告日期 2026-12-15；DGMarket 收录 2026-12-16', published_at: '2026-12-15', deadline: '2026-12-30', funder: '地方政府', action: ACT, risk: ONLY },
 { n: '119369132', title: '尼日利亚奥约州 Ibarapa East 地方政府：两条道路重建/修复', to: 'Ibarapa East Local Government Area, Oyo State-Invitation To Tender For The Reconstruction/Rehabilitation Of Two (2) Road Projects In Ibarapa East Local Government Area, Oyo State', country: 'NG', sectors: ['道路桥梁'], entity: 'Ibarapa East Local Government Area, Oyo State', location: '尼日利亚奥约州 Ibarapa East', scope: 'Ibarapa East 地方政府辖区两条道路的重建/修复施工。', stage: '正式招标', stage_note: 'DGMarket 类型：Invitation for Bids；原广告日期 2026-12-17；DGMarket 收录 2026-12-17', published_at: '2026-12-17', deadline: '2026-12-30', funder: '地方政府', action: ACT, risk: ONLY },
 { n: '119173275', title: '尼日利亚约贝州卫生厅：Damaturu 护理助产学院肾病科（肾脏护理）大楼施工', to: 'Ministry Of Health And Human Services, Yobe State-Invitation To Bid For Construction Of Department Of Nephrology (Kidney Care) At Shehu Sule College Of Nursing And Midwifery, Damaturu, Yobe State.', country: 'NG', sectors: ['建筑基础设施'], entity: 'Ministry of Health and Human Services, Yobe State', location: '尼日利亚约贝州 Damaturu', scope: '在 Shehu Sule 护理助产学院建设肾病科（肾脏护理）科室大楼。', stage: '正式招标', stage_note: 'DGMarket 类型：Invitation for Bids；原广告日期 2026-12-14；DGMarket 收录 2026-12-14', published_at: '2026-12-14', deadline: '2026-12-28', funder: '州政府', action: ACT, risk: ONLY },
 { n: '119369140', title: '尼日利亚三角洲州首府开发署：Oshimili South Onwuka Egbuna 街道路施工', to: 'Delta State Capital Territory Development Agency-Invitation To Tender For The Construction Of Onwuka Egbuna Street, Off Ezenei Avenue, Oshimili South Local Government Area, Delta State', country: 'NG', sectors: ['道路桥梁'], entity: 'Delta State Capital Territory Development Agency', location: '尼日利亚三角洲州 Oshimili South', scope: 'Ezenei Avenue 支路 Onwuka Egbuna 街的道路施工。', stage: '正式招标', stage_note: 'DGMarket 类型：Invitation for Bids；原广告日期 2026-12-17；DGMarket 收录 2026-12-17', published_at: '2026-12-17', deadline: '2026-12-22', funder: '州政府', action: ACT, risk: ONLY + ' 截止仅剩数日。' },
 { n: '119244456', title: '尼日利亚 Maiduguri 牛市场：牛装载坡道修复及重型卡车导向设施与供水设施建设（德国合作）', to: 'German Cooperation-Invitation To Tender For The Rehabilitation Of Cattle Loading Ramps And Construction Of Heavy Trucks Guides And Water Facilities At Maiduguri Cattle Market', country: 'NG', sectors: ['建筑基础设施', '水利灌溉'], entity: 'German Cooperation（德国合作机构）', location: '尼日利亚博尔诺州 Maiduguri', scope: 'Maiduguri 牛市场装载坡道修复、重型卡车导向设施与供水设施建设；类别 Rehabilitation/Renovation。', stage: '正式招标', stage_note: 'DGMarket 类型：Invitation for Bids；原广告日期 2026-12-15；DGMarket 收录 2026-12-15', published_at: '2026-12-15', deadline: '2027-01-08', funder: '德国合作机构', action: ACT, risk: ONLY + ' 小型工程，位于东北部安全敏感地区。' },
];
let added = 0;
for (const d of defs) {
  const u = U(d.n);
  if (m.items.some((i) => i.url === u || i.dgmarket_url === u)) continue;
  const { n, to, title, ...rest } = d;
  m.items.push({ id: 'dg' + n, title, title_original: to, ...base, ...rest, ref_no: d.ref_no || '', url: u, dgmarket_url: u, verified_note: '2026-12-19 ego 浏览器读取 DGMarket 会员公告页摘要' });
  added++;
}
const ghUrls = new Set(g.rows.map((r) => r.url)); const wbIds = (w.candidates || []).map((r) => r.id);
let ver = 0;
for (const i of m.items) { if (i.added_at === now) continue;
  if (ghUrls.has(i.url) || wbIds.some((id) => i.url && i.url.endsWith(id))) { i.verified_at = today; ver++; } }
const S = (k, status, note) => { const s = m.sources.find((x) => x.name.includes(k)); if (s) { s.status = status; s.checked_at = now; s.note = note; } else console.log('no source', k); };
S('GHANEPS', '已核验无新增', `读取 8 页共 ${g.rows.length} 条；未收录条目均为医疗设备、车辆、家具、IT、工具等非工程采购，或已过截止的土建项目；本次无新增。`);
S('世界银行 Business', '已核验无新增', 'wb-fetch 读取 GH/TG/NG 各 80 条，候选 11 条，10 条已收录（核验日期刷新）；1 条为吉加瓦州 AGILE 项目 IT 设备采购，非工程，未收录。');
S('世界银行 Procurement', '已核验无新增', '同上，新增 0。');
S('DGMarket', '已核验并更新', `2026-12-19 ego 浏览器已登录会话读取成功：GH ${dg.status.GH.total}、TG ${dg.status.TG.total}、NG ${dg.status.NG.total}；筛出工程类新增 ${added} 条（VRA Kpong 大坝 2 条、多哥 IsDB 污泥处理站、奥约州 2 条道路、约贝州肾病科大楼、三角洲州街道、Maiduguri 牛市场）；其余为采购计划、授标公告、咨询/IT/供应类，未收录。`);
S('公共采购局 PPA', '可访问，未逐条筛查', '2026-12-19 首页返回 307 跳转；招标列表动态加载，未逐条筛查。');
S('道路与公路部', '可访问，未逐条筛查', '2026-12-19 HTTP 200；公告列表需动态加载，未逐条筛查。');
S('DNCCP 公共采购', '可访问，未逐条筛查', '2026-12-19 HTTP 200，列表为动态加载，未逐条筛查。');
S('OSMAPT', '访问失败', '2026-12-19 连接无响应（curl 25 秒无返回）。');
S('CEET', '可访问，未逐条筛查', '2026-12-19 HTTP 200，页面仅约 4KB 框架内容，无公告条目。');
S('InterCom', '可访问，未逐条筛查', '2026-12-19 HTTP 200；仅辅助发现，本次未逐条筛查。');
S('NOCOPO', '可访问，未逐条筛查', '2026-12-19 HTTP 200；列表动态加载，未逐条筛查。');
S('尼日利亚公共采购局 BPP', '可访问，未逐条筛查', '2026-12-19 首页 301 跳转；未逐条筛查。');
S('REA', '可访问，未逐条筛查', '2026-12-19 HTTP 200；静态页仅栏目导航，无具体招标条目。');
S('NEP', '可访问，未逐条筛查', '2026-12-19 HTTP 200；静态页无具体条目。');
S('NDDC', '可访问，未逐条筛查', '2026-12-19 HTTP 200，仅返回 781 字节（需动态加载/登录）。');
S('Procurement Notices', '访问失败', '2026-12-19 返回 HTTP 403（站点拒绝自动访问）。');
S('General Procurement', '访问失败', '2026-12-19 返回 HTTP 403（站点拒绝自动访问）。');
S('UNGM', '可访问，未逐条筛查', '2026-12-19 HTTP 200；今日未重新按国家筛查（12-18 已筛查）。');
m.meta.dgmarket_authorized = true;
m.meta.last_run = { started_at: STARTED, finished_at: now, result: '成功', runner: '本机任务', note: `GHANEPS 与世界银行读取成功（均无新增工程项目），刷新 ${ver} 条既有记录核验日期；DGMarket 读取成功，新增 ${added} 条；AfDB 403、OSMAPT 无响应；其余来源可访问但多为动态加载，未逐条筛查。` };
m.meta.last_success_at = now;
fs.writeFileSync(p, JSON.stringify(m, null, 1)); console.log('added', added, 'verified', ver);
