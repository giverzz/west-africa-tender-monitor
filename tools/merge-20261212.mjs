// 2026-12-12 本机任务：DGMarket 恢复读取（新增 + 关联既有）、世界银行多哥 PASLT 两条货物招标、来源状态
import fs from 'fs';
const f = 'data/master.json'; const m = JSON.parse(fs.readFileSync(f, 'utf8'));
const g = JSON.parse(fs.readFileSync('data/ghaneps.json', 'utf8'));
const w = JSON.parse(fs.readFileSync('data/wb-candidates.json', 'utf8')); const wc = w.candidates || w.items || w;
const dg = JSON.parse(fs.readFileSync('data/dgmarket.json', 'utf8'));
const started = process.argv[2]; const now = new Date().toISOString(); const today = '2026-12-12';
const DGU = (id) => `https://www.dgmarket.com/tenders/np-notice.do?keywords=&noticeId=${id}`;
const dgRow = Object.fromEntries(dg.rows.map((r) => [r.noticeId, r]));
const base = { amount: '未披露', conditions: '', terminal_at: null, added_at: now, verified_at: today };

// 1) 世界银行官方公告（经 DGMarket 发现）
const WBACT = '向多哥交通部 PRMP（sprmpmtraf@gmail.com）书面索取法文招标文件；需制造商授权，CIP 洛美港交货；纸质密封递交，不接受电子投标。';
const wbNew = [
  { id: 'wbOP00485667', title: '多哥 PASLT 项目：11 万延米 54 kg 钢轨供货（国际竞争性招标）', title_original: 'FOURNITURES DE 110.000 METRES LINEAIRES DE RAIL DE 54 KG',
    ref_no: '002/AAO/2026/MTDPR/CAB/PRMP/PASLT（TG-UAP-PASLT-579272-GO-RFB）', published_at: '2026-12-04', deadline: '2027-01-18 10:00', dg: '118873409',
    scope: '世界银行资助多哥物流与运输系统改善计划（PASLT），采购 110,000 延米 54 kg 铁路钢轨，CIP 洛美港交货；两阶段评审，技术等评分因素占 50%、价格占 50%。属铁路建设材料供货，非施工合同。',
    stage_note: 'Request for Bids，国际竞争性招标（AOI），两阶段选择流程；公告 2026-12-04 发布；DGMarket 收录 2026-12-05' },
  { id: 'wbOP00484857', title: '多哥 PASLT 项目：11 万根整体式混凝土轨枕（含扣件系统）供货（国际竞争性招标）', title_original: 'FOURNITURE DE 110.000 TRAVERSES EN BETON MONOBLOC',
    ref_no: '001/AOI/2026/MTDPR/CAB/SG/PRMP/PASLT（TG-UAP-PASLT-584182-GO-RFB）', published_at: '2026-12-01', deadline: '2027-01-25 10:00', dg: '119029849',
    scope: '世界银行资助多哥 PASLT 计划，采购 110,000 根整体式混凝土轨枕及配套扣件系统，CIP 洛美港交货；两阶段评审，评分因素 50%、价格 50%。属铁路建设材料供货，非施工合同。',
    stage_note: 'Request for Bids，国际竞争性招标（AOI），两阶段选择流程；公告落款 2026-12-01，世界银行网站 2026-12-09 上线；DGMarket 收录 2026-12-10' },
];
let added = 0;
for (const x of wbNew) {
  const url = `https://projects.worldbank.org/en/projects-operations/procurement-detail/${x.id.slice(2)}`;
  if (m.items.some((i) => i.url === url || i.ref_no === x.ref_no)) continue;
  m.items.push({ ...base, id: x.id, title: x.title, title_original: x.title_original, country: 'TG', sectors: ['建筑基础设施'], sector_raw: '世界银行公告（本机人工分类：铁路材料供货）',
    entity: '多哥交通、开发与农村道路部（MTDPR）PASLT 项目', location: '多哥洛美港交货', scope: x.scope, ref_no: x.ref_no, stage: '正式招标', stage_note: x.stage_note,
    published_at: x.published_at, deadline: x.deadline, url, origin: '世界银行', origin_type: '国际机构官方', discovery: 'DGMarket 会员公告（核对世界银行原始公告）',
    dgmarket_url: DGU(x.dg), dgmarket: true, funder: '世界银行 IDA（信贷 8056-TG / 8057-TG）', action: WBACT,
    risk: '世界银行官方公告；为货物供货（铁路钢轨/轨枕），需具备制造商授权，适合有铁路材料供货渠道的企业；截止时间为洛美当地时间（GMT）。',
    verified_note: `${today} 读取世界银行公告正文（API）与 DGMarket 摘要` });
  added++;
}

// 2) 仅见于 DGMarket 的尼日利亚记录
const DACT = '查找采购方原始公告或联系采购方获取招标文件，核实资格、截止时间与提交方式后再决定是否参与。';
const DRISK = '仅见于 DGMarket，需以采购方文件为准；未找到采购方原始公告链接，发布日期未知。';
const ngNew = [
  ['118914128', '三角洲州中小学教育部：工程项目实施招标（新建与修缮）', 'Delta State Ministry of Primary and Secondary Education', '尼日利亚三角洲州', ['建筑基础设施'],
    '三角洲州中小学教育部邀请承包商投标执行一批工程项目，DGMarket 类别为“施工与工程 / 修复与翻新”，具体标包清单需见原公告。', '州政府', '2026-12-21', '类别 Construction and Engineering, Rehabilitation/Renovation；摘要所示原广告日期 2026-12-07'],
  ['118973848', '贝努埃州阿加图地方政府：承包商垫资公共基础设施项目招标', 'Agatu Local Government Council, Benue State', '尼日利亚贝努埃州阿加图', ['建筑基础设施'],
    '阿加图地方政府邀请承包商以承包商垫资（contractor-financed）方式投标一批公共基础设施项目，具体项目清单需见原公告。', '地方政府（承包商垫资）', '2026-12-18', '类别 Construction & Engineering；摘要所示原广告日期 2026-12-08',
    DRISK + ' 采用承包商垫资模式，回款与担保风险较高。'],
  ['118973852', '奥约州普及基础教育委员会（SUBEB）：基础设施设施提供招标（含太阳能）', 'Oyo State Universal Basic Education Board (SUBEB)', '尼日利亚奥约州', ['建筑基础设施', '清洁能源/光伏'],
    '奥约州 SUBEB 招标提供学校基础设施设施，DGMarket 类别为“施工与工程 / 太阳能与可再生能源”，具体标包需见原公告。', '州政府', '2027-01-12', '类别 Construction & Engineering, Solar and Renewable；摘要所示原广告日期 2026-12-08'],
  ['118973853', '三角洲州招标委员会秘书处：工程项目实施招标', 'Delta State Tenders Board Secretariat (Office of the Deputy Governor)', '尼日利亚三角洲州', ['建筑基础设施'],
    '三角洲州招标委员会秘书处（副州长办公室）邀请承包商投标执行一批工程项目，具体标包清单需见原公告。', '州政府', '2026-12-21', '类别 Construction & Engineering；摘要所示原广告日期 2026-12-08'],
  ['119025807', '奥约州伊塞因：4 栋开放式种禽舍及附属建筑设计施工招标（私营业主）', 'Pebbles, Marks and Nana Farms Ltd', '尼日利亚奥约州伊塞因 Itasa', ['建筑基础设施'],
    '私营农业企业招标设计与施工 4 栋开放式种鸡舍及附属建筑（设计—施工总承包），属私营项目。', '私营企业', '2027-01-08', '类别未显示；DGMarket 收录 2026-12-10',
    DRISK + ' 业主为私营企业，非政府采购，规模较小。'],
  ['119068621', '三角洲州住房部：工程项目实施招标（新建与修缮）', 'Delta State Ministry of Housing', '尼日利亚三角洲州', ['建筑基础设施'],
    '三角洲州住房部部级招标委员会邀请承包商投标执行一批工程项目，类别为“施工与工程 / 修复与翻新”，具体标包需见原公告。', '州政府', '2026-12-29', '类别 Construction & Engineering, Rehabilitation/Renovation；摘要所示原广告日期 2026-12-10'],
  ['119068622', '三角洲州高等教育部：三角洲州立理工学院（Otefe-Oghara）女生宿舍建设', 'Delta State Ministry of Higher Education', '尼日利亚三角洲州 Otefe-Oghara', ['建筑基础设施'],
    '在三角洲州立理工学院（Otefe-Oghara 校区）新建女生宿舍楼。', '州政府', '2026-12-29', '类别 Construction & Engineering；摘要所示原广告日期 2026-12-10'],
  ['119068623', '卡诺州贝贝吉地方政府：工程项目实施招标', 'Bebeji Local Government Council, Kano State', '尼日利亚卡诺州贝贝吉', ['建筑基础设施'],
    '贝贝吉地方政府发布招标广告，邀请合格承包商投标执行一批工程项目，具体项目清单需见原公告。', '地方政府', '2026-12-24', '类别 Construction & Engineering；摘要所示原广告日期 2026-12-10'],
  ['119092493', '联合国开发计划署：博尔诺州迪克瓦 1 套 10 kVA 太阳能逆变器系统供货安装', 'United Nations Development Programme (UNDP) Nigeria', '尼日利亚博尔诺州迪克瓦', ['清洁能源/光伏'],
    'UNDP 尼日利亚办公室采购并安装 1 套 10 kVA 太阳能逆变器系统（小型光伏储能），参考编号 UNDP-NGA-01554。', '联合国开发计划署', '2026-12-15', 'DGMarket 类型 Invitation for Bids，国际采购；DGMarket 收录 2026-12-11',
    DRISK + ' 规模很小；UNDP 公告通常在 UNDP 采购网站/Quantum 平台提交，需核对原公告。', 'UNDP-NGA-01554'],
];
for (const [nid, title, entity, loc, sectors, scope, funder, deadline, sn, risk, ref] of ngNew) {
  const r = dgRow[nid]; const url = DGU(nid);
  if (!r || m.items.some((i) => i.url === url || i.dgmarket_url === url)) continue;
  m.items.push({ ...base, id: 'dg' + nid, title, title_original: r.title, country: 'NG', sectors, sector_raw: 'DGMarket 列表（本机人工分类）', entity, location: loc, scope,
    ref_no: ref || '', stage: '正式招标', stage_note: `DGMarket 类型：${r.type}；${sn}；DGMarket 收录 ${r.published}`, published_at: '', deadline,
    url, origin: 'DGMarket', origin_type: '会员来源', discovery: 'DGMarket 会员公告', dgmarket_url: url, dgmarket: true, funder, action: DACT, risk: risk || DRISK,
    verified_note: `${today} ego 浏览器读取 DGMarket 会员公告页摘要` });
  added++;
}

// 3) DGMarket 列表中已在库的项目：补 dgmarket_url、刷新核验
const norm = (s) => String(s || '').toLowerCase().replace(/&#0?39;/g, "'").replace(/^\d+\.\s*/, '').replace(/[^a-z0-9]/g, '');
let linked = 0, dgVerified = 0;
const seen = new Set();
for (const r of dg.rows) {
  if (seen.has(r.noticeId)) continue; seen.add(r.noticeId);
  const url = DGU(r.noticeId); const nt = norm(r.title);
  let it = m.items.find((i) => i.dgmarket_url === url || i.url === url);
  if (!it && nt.length > 25) it = m.items.find((i) => { const a = norm(i.title_original); return a && (a.startsWith(nt.slice(0, 60)) || nt.startsWith(a.slice(0, 60))); });
  if (!it) continue;
  if (!it.dgmarket_url) { it.dgmarket_url = url; it.dgmarket = true; linked++; }
  if (it.verified_at !== today) { it.verified_at = today; it.verified_note = `${today} 仍见于 DGMarket 会员列表（收录 ${r.published}，截止 ${r.deadline || '未显示'}）`; dgVerified++; }
}

// 4) GHANEPS / 世界银行 仍在列表的刷新核验日期
const rid = new Set(g.rows.map((r) => r.resourceId)); const wurls = new Set(wc.map((r) => r.url));
let upd = 0; for (const i of m.items) { const k = (i.url || '').match(/ghaneps.*resourceId=(\d+)/)?.[1]; if ((k && rid.has(k)) || wurls.has(i.url)) { if (i.verified_at !== today) { i.verified_at = today; upd++; } } }

// 5) 来源状态
const set = (id, s, note) => { const x = m.sources.find((y) => y.id === id); if (x) { x.status = s; x.checked_at = now; x.note = note; } else console.log('no source', id); };
const ok = `${today} 本机 HTTP 200 可访问，未逐条筛查`;
for (const id of ['ppa', 'mrh', 'dnccp', 'nocopo', 'nep']) set(id, '可访问，未逐条筛查', ok);
set('bpp', '可访问，未逐条筛查', `${today} 本机 HTTP 200（约 184 KB，此前跳转失败），静态页面未读出招标公告条目，未逐条筛查`);
set('ceet', '可访问，未逐条筛查', `${today} HTTP 200，静态页面仅约 4 KB，未读出公告条目，未逐条筛查`);
set('nddc', '可访问，未逐条筛查', `${today} HTTP 200，但页面仅约 0.8 KB（脚本加载），未读出公告条目，未逐条筛查`);
set('ungm', '可访问，未逐条筛查', `${today} HTTP 200，公告列表由脚本加载，静态页面未读出公告条目，未逐条筛查`);
set('osmapt', '访问失败', `${today} 本机请求 osmapt.armp.tg 无响应（HTTP 000）；既有记录保持原样`);
set('rea', '已核验无新增', `${today} 招标页显示 “No tenders matching your search criteria”，无开放招标`);
set('intercom', '已核验无新增', `${today} 读取招标列表（13 条），最新发布仍为 2026 年 9 月，均为此前已核查项目，无新增`);
for (const id of ['afdb', 'afdb-gpn']) set(id, '访问失败', `${today} 本机请求返回 HTTP 403；既有 AfDB 记录保持原样`);
set('ghaneps', '已核验并更新', `${today} 本机读取 8 页 80 行；未在库的 33 条为车辆、家具、IT（ECG Cyber Arc 续费、电动车、服务器）、医疗设备、碳粉、体检服务、Bui 电力局工具采购等非工程采购，或已截止的小型工程，均未收录；无新增；刷新 ${upd} 条核验日期（含世界银行）`);
const wbn = `${today} 本机读取加纳/多哥/尼日利亚开放工程类候选 ${wc.length} 条；${wc.length - 2} 条已在库并刷新核验日期；2 条（吉加瓦州、卡诺州 AGILE 数字设备供货）为 IT 采购，已排除；另经 DGMarket 发现并核对世界银行原文，新增多哥 PASLT 钢轨、混凝土轨枕两条国际招标（货物供货）；同项目个人咨询顾问意向征集（OP00486692）为个人咨询，未收录`;
set('wb-opps', '已核验并更新', wbn); set('wb-proc', '已核验并更新', wbn);
const st = dg.status || {};
set('dgmarket', '已核验并更新', `${today} ego 浏览器已登录会话读取近一周列表：加纳 ${st.GH?.total || ''}、多哥 ${st.TG?.total || ''}、尼日利亚 ${st.NG?.total || ''}（去重后 ${seen.size} 条，其中合同授予 / 采购计划等非招标类已跳过）；新增 ${added} 条（世界银行多哥 PASLT 钢轨、轨枕 2 条，尼日利亚三角洲州/贝努埃/奥约/卡诺州政府工程及 UNDP 小型光伏 9 条）；为 ${linked} 条既有记录补充 DGMarket 链接，刷新 ${dgVerified} 条核验日期；教材、床具、车辆、IT、医疗、地震船舶服务、个人咨询等未收录`);
m.meta.dgmarket_authorized = true;
const fin = new Date().toISOString();
m.meta.last_run = { started_at: started, finished_at: fin, result: '成功', runner: '本机任务', note: `GHANEPS、世界银行、DGMarket 已读取；新增 ${added} 条（DGMarket 发现），补链 ${linked} 条，刷新核验 ${upd + dgVerified} 条；AfDB 403、OSMAPT 无响应；REA、InterCom 已核验无新增；其余来源可访问但未逐条筛查。` };
m.meta.last_success_at = fin;
fs.writeFileSync(f, JSON.stringify(m, null, 2)); console.log({ added, linked, dgVerified, upd, total: m.items.length });
