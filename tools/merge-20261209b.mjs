// 2026-12-09 第二次（手动触发）运行：并入 DGMarket 会员公告新增项
import fs from 'fs';
const f = 'data/master.json'; const m = JSON.parse(fs.readFileSync(f, 'utf8'));
const d = JSON.parse(fs.readFileSync('data/dgmarket.json', 'utf8'));
const started = process.argv[2]; const now = new Date().toISOString(); const today = '2026-12-09';
const rows = new Map(d.rows.map((r) => [r.noticeId, r]));
const dgu = (id) => `https://www.dgmarket.com/tenders/np-notice.do?keywords=&noticeId=${id}`;
const RISK = '仅见于 DGMarket，需以采购方文件为准；未找到采购方原始公告链接，发布日期未知。';
const add = [
  ['118807450', 'GH', '六处联合安全、边境管控及小规模采矿（ASM）执法哨所建设', ['建筑基础设施'], 'Coginta Ghana LBG', '加纳（ASM 矿区及边境走廊，具体地点见招标文件）',
    '新建 6 处联合安全、边境管控与小规模采矿执法哨所，用于加强安全与环境执法机构在 ASM 矿区及边境走廊的作业能力。', '正式招标',
    'DGMarket 类型：Invitation for Bids；采购方式：National procurement（国内采购）；DGMarket 收录 2026-12-04，附招标文件 1 份', '2026-12-31', '国际发展项目（资助方未在摘要中披露）'],
  ['118730167', 'NG', '莱基保护区社区发展区（LECECODA）可扩展燃气独立电厂（IPP）开发意向征集', ['电力电气'], 'Lekki Conservation Estates Community Development Area (LECECODA)', '尼日利亚拉各斯州莱基',
    '征集开发商/合作方意向，开发一座可扩展的燃气独立电厂（IPP），为莱基保护区社区供电；属开发类合作，非施工总包招标。', '意向征集',
    'DGMarket 类型：Invitation for Bids（原文为 Expression of Interest）；类别 Engineering Services；DGMarket 收录 2026-12-02', '2026-12-31', ''],
  ['118782795', 'NG', '联合国开发计划署（UNDP）迪克瓦 10kVA 太阳能逆变系统供货与安装询价', ['清洁能源/光伏', '电力电气'], 'UNDP', '尼日利亚博尔诺州迪克瓦（Dikwa）',
    '供货并安装 1 套 10kVA 太阳能逆变系统（小额询价）。', '询价',
    'DGMarket 类型：Invitation for Bids（原文为 Request for Quotation）；类别 Solar and Renewable；DGMarket 收录 2026-12-03', '2026-12-15', 'UNDP'],
  ['118782797', 'NG', '阿达马瓦州约拉市部分道路建设（第 1–2 标段）', ['道路桥梁'], 'Adamawa State Ministry of Works, Yola', '尼日利亚阿达马瓦州约拉',
    '阿达马瓦州工程部招标建设州内若干选定道路，分 1–2 两个标段，位于约拉。', '正式招标',
    'DGMarket 类型：Invitation for Bids（Invitation to Tender）；类别 Construction & Engineering；DGMarket 收录 2026-12-03', '2026-12-16', '州政府'],
  ['118914122', 'NG', '奥约州重点地点方向指示/道路标志安装资格预审', ['道路桥梁'], 'Ministry of Public Works and Transport, Oyo State', '尼日利亚奥约州',
    '在奥约州重点地点安装方向指示牌及道路标志，现为资格预审。', '资格预审',
    'DGMarket 类型：Invitation for Bids（Invitation for Prequalification）；类别 Construction & Engineering；DGMarket 收录 2026-12-07', '2026-12-14', '州政府'],
  ['118927252', 'NG', '卡诺州塔劳尼地方政府教育局（LGEA）办公楼建设资格预审', ['建筑基础设施'], 'Tarauni Local Government Council, Kano State', '尼日利亚卡诺州塔劳尼',
    '新建地方政府教育局（LGEA）办公楼，现为投标资格预审（小型地方政府建筑）。', '资格预审',
    'DGMarket 类型：Invitation for Bids（Pre-Qualification to Tender）；类别 Construction & Engineering；DGMarket 收录 2026-12-08；摘要未列截止日期', '', '地方政府'],
  ['118973851', 'NG', '奥约州农业企业发展署（OYSADA）法肖拉畜牧服务中心施工监理咨询意向征集', ['工程咨询', '建筑基础设施'], 'Oyo State Agribusiness Development Agency (OYSADA)', '尼日利亚奥约州法肖拉（Fashola）',
    '征集咨询公司，对法肖拉畜牧服务中心（LSC）施工工程进行监理。', '意向征集',
    'DGMarket 类型：Invitation for Bids（Request for Expressions of Interest）；类别 Construction & Engineering, Consultancy；DGMarket 收录 2026-12-09', '2026-12-22', '州政府（可能为国际项目资助，摘要未披露）'],
];
let added = 0;
for (const [id, country, title, sectors, entity, location, scope, stage, note, deadline, funder] of add) {
  const r = rows.get(id); if (!r) { console.log('missing', id); continue; }
  if (m.items.some((i) => i.dgmarket_url === dgu(id) || i.url === dgu(id))) continue;
  m.items.push({
    id: 'dg' + id, title, title_original: r.title, country, sectors, sector_raw: 'DGMarket 列表（本机人工分类）', entity, location, scope,
    ref_no: '', stage, stage_note: note, published_at: '', deadline, amount: '未披露', url: dgu(id), origin: 'DGMarket', origin_type: '会员来源',
    discovery: 'DGMarket 会员公告', dgmarket_url: dgu(id), dgmarket: true, funder, conditions: '',
    action: '查找采购方原始公告或联系采购方获取招标文件，核实资格、截止时间与提交方式后再决定是否参与。', risk: RISK,
    verified_at: today, verified_note: '2026-12-09 ego 浏览器读取 DGMarket 会员公告页摘要', terminal_at: null, added_at: now,
  });
  added++;
}
// 已在库（官方来源）且本次在 DGMarket 列表出现的：补充 DGMarket 链接
const link = { wbOP00480632: '118764184' };
const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const ghIds = ['118743662', '118743663', '118743664', '118794267', '118794268', '118794269', '118832669', '118832670', '118832671', '118897760', '118925538', '118971911', '118971912', '118971913', '118730169', '118764194'];
let linked = 0;
for (const id of ghIds) { const n = norm(rows.get(id)?.title).slice(0, 40); const it = m.items.find((i) => { const a = norm(i.title_original); return a && (a.includes(n) || n.includes(a.slice(0, 40))); }); if (it) link[it.id] = link[it.id] || id; }
for (const [iid, nid] of Object.entries(link)) { const it = m.items.find((i) => i.id === iid); if (it && !it.dgmarket_url) { it.dgmarket_url = dgu(nid); it.dgmarket = true; linked++; } }
const set = (id, s, note) => { const x = m.sources.find((y) => y.id === id); if (x) { x.status = s; x.checked_at = now; x.note = note; } else console.log('no source', id); };
const st = d.status;
set('dgmarket', '已核验并更新', `2026-12-09 09:46 UTC 第二次运行：ego 浏览器已登录会员会话读取成功（加纳 ${st.GH.total}、多哥 ${st.TG.total}、尼日利亚 ${st.NG.total}，去重后 ${new Set(d.rows.map((r) => r.noticeId)).size} 条）；新增 ${added} 条（Coginta 六处安全/ASM 执法哨所、莱基燃气 IPP 意向征集、UNDP 迪克瓦 10kVA 光伏逆变器询价、阿达马瓦州约拉道路 1–2 标段、奥约州道路标志资格预审、塔劳尼 LGEA 办公楼资格预审、OYSADA 施工监理咨询）；为 ${linked} 条已在库官方记录补充 DGMarket 链接（含多哥 161 kV 线路）；其余为采购计划、授标公告、非工程或已截止项目，未收录`);
m.meta.dgmarket_authorized = true;
const ghs = m.sources.find((y) => y.id === 'ghaneps'); if (ghs) { ghs.checked_at = now; ghs.note = '2026-12-09 09:45 UTC 复读 8 页 80 行，与 08:01 运行相比无新增公告；' + ghs.note; }
for (const id of ['wb-opps', 'wb-proc']) { const x = m.sources.find((y) => y.id === id); if (x) { x.checked_at = now; x.note = '2026-12-09 09:45 UTC 复读：候选 12 条，与早间一致，无新增；' + x.note; } }
const fin = new Date().toISOString();
m.meta.last_run = { started_at: started, finished_at: fin, result: '成功', runner: '本机任务（手动触发第二次）', note: `GHANEPS、世界银行复读无新增；DGMarket 会员会话本次读取成功，新增 ${added} 条、补链接 ${linked} 条；其余来源沿用当日 08:01 运行的检查结果（未重复筛查）。` };
m.meta.last_success_at = fin;
fs.writeFileSync(f, JSON.stringify(m, null, 2));
console.log({ added, linked, total: m.items.length });
