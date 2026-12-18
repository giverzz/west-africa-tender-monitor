import fs from 'fs';
const p = 'data/master.json'; const m = JSON.parse(fs.readFileSync(p, 'utf8'));
const g = JSON.parse(fs.readFileSync('data/ghaneps.json', 'utf8'));
const w = JSON.parse(fs.readFileSync('data/wb-candidates.json', 'utf8'));
const now = new Date().toISOString(); const today = '2026-12-18';
const STARTED = '2026-12-18T08:00:31Z';
let added = 0;
const url = 'https://www.ungm.org/Public/Notice/325626';
if (!m.items.some((i) => i.url === url || i.ref_no === '30000038347')) {
  m.items.push({
    id: 'ungm325626', title: '加纳东北区 Jimbale 三孔钢筋混凝土箱涵建设（GHA043）',
    title_original: 'GHA043: CONSTRUCTION OF JIMBALE CULVERT (NORTH EAST REGION)', country: 'GH',
    sectors: ['道路桥梁', '水利灌溉'], sector_raw: 'UNGM：Invitation to bid（涵洞土建工程）',
    entity: '国际移民组织 IOM（加纳，沿海国家稳定机制 CSSM）', location: '加纳东北区 Yunyoo-Nasuan 区 Jimbale 河道交叉口',
    scope: '拆除并重建 1 座三孔钢筋混凝土箱涵（每孔 3m×3m），含土方、路堤与防冲刷、钢筋混凝土、道路引线与排水结构、交通疏导及环境社会健康安全措施；工期为进场后 4 个月。',
    ref_no: '30000038347', stage: '正式招标', stage_note: 'UNGM 类型：Invitation to bid；按关键人员资质、类似基础设施经验、技术方法、进度计划及完整性评审；鼓励现场踏勘。',
    published_at: '2026-12-14', deadline: '2027-01-10 23:59', amount: '未披露', url, origin: 'UNGM（IOM 发布）', origin_type: '国际机构官方',
    discovery: 'UNGM 按国家近一周公告筛查（本机 ego 浏览器）', dgmarket_url: '', dgmarket: false, funder: 'IOM 沿海国家稳定机制（CSSM）',
    conditions: '需在 IOM 供应商门户注册（新供应商需先注册）后响应；具体资格要求以招标文件为准。',
    action: '在 IOM 供应商门户注册并下载招标文件，安排现场踏勘；截止 2027-01-10 23:59（GMT）。',
    risk: '小型单体涵洞工程、工期短，位于加纳北部安全敏感地区；金额未披露，适合本地合作伙伴，以 IOM 招标文件为准。',
    verified_at: today, verified_note: '2026-12-18 读取 UNGM 公告详情页（截止时间与工程范围）', terminal_at: null, added_at: now,
  });
  added++;
}
const ghUrls = new Set(g.rows.map((r) => r.url)); const wbIds = (w.candidates || w).map((r) => r.id);
let ver = 0;
for (const i of m.items) {
  if (i.added_at === now) continue;
  if (ghUrls.has(i.url) || wbIds.some((id) => i.url && i.url.endsWith(id))) { i.verified_at = today; ver++; }
}
const S = (k, status, note) => { const s = m.sources.find((x) => x.name.includes(k)); if (s) { s.status = status; s.checked_at = now; s.note = note; } else console.log('no source', k); };
S('GHANEPS', '已核验无新增', `读取 8 页共 ${g.rows.length} 条；未收录的条目均为医疗设备、车辆、家具、IT、工具、双层床等非工程采购，或已于此前收录并按规则清理的已截止土建项目，本次无新增。`);
S('世界银行 Business', '已核验无新增', 'wb-fetch 读取 GH/TG/NG 各 80 条，候选 11 条，其中 10 条已收录（核验日期刷新）；1 条为吉加瓦州 AGILE 项目电脑/投影仪采购（IT 设备），非工程范围，未收录。');
S('世界银行 Procurement', '已核验无新增', '同上，新增 0。');
S('DGMarket', '未获授权', '2026-12-18 ego 浏览器读取 DGMarket 列表时停在安全验证页面，按规则未绕过、未输入任何信息；既有 DGMarket 记录保持原核验日期。');
S('公共采购局 PPA', '可访问，未逐条筛查', '2026-12-18 首页 HTTP 200；招标列表为动态加载，本次未逐条筛查。');
S('道路与公路部', '可访问，未逐条筛查', '2026-12-18 首页 HTTP 200；公告列表需动态加载，本次未逐条筛查。');
S('DNCCP 公共采购', '可访问，未逐条筛查', '2026-12-18 首页 HTTP 200，列表为动态加载，静态页面无公告条目。');
S('OSMAPT', '访问失败', '2026-12-18 连接超时/无响应（curl 40 秒内无返回）。');
S('CEET', '可访问，未逐条筛查', '2026-12-18 HTTP 200，但返回页面仅约 4KB 框架内容，无公告条目。');
S('InterCom', '已核验无新增', '2026-12-18 读取招标列表：可见条目日期为 2026 年 6—9 月，均已过时或已处理，无新增。');
S('NOCOPO', '可访问，未逐条筛查', '2026-12-18 HTTP 200；公告列表为动态加载，本次未逐条筛查。');
S('尼日利亚公共采购局 BPP', '可访问，未逐条筛查', '2026-12-18 首页 HTTP 200；本次未逐条筛查。');
S('REA', '可访问，未逐条筛查', '2026-12-18 HTTP 200；静态页面仅有栏目导航，无具体招标条目。');
S('NEP', '可访问，未逐条筛查', '2026-12-18 HTTP 200；静态页面无具体条目。');
S('NDDC', '可访问，未逐条筛查', '2026-12-18 HTTP 200，返回内容仅 781 字节（需登录/动态加载），未逐条筛查。');
S('Procurement Notices', '访问失败', '2026-12-18 返回 HTTP 403（站点拒绝自动访问）。');
S('General Procurement', '访问失败', '2026-12-18 返回 HTTP 403（站点拒绝自动访问）。');
S('UNGM', '已核验并更新', '2026-12-18 用 ego 浏览器按加纳/多哥/尼日利亚筛选 2026-12-11 起发布的公告（GH 19、TG 17、NG 29 条，含多国通用公告）：新增 1 条 IOM 加纳 Jimbale 涵洞施工招标；未收录 UNDP 加纳办公室粉刷、UNDP 尼日利亚办公室改造设计监理（机构自身采购）、UNDP 全球办公室光伏长期协议（非三国项目）、FAO 尼日利亚苗圃围栏（零星小工程）及其余非工程采购。');
m.meta.dgmarket_authorized = false;
m.meta.last_run = { started_at: STARTED, finished_at: now, result: '成功', runner: '本机任务', note: `GHANEPS 与世界银行读取成功（均无新增工程项目），刷新 ${ver} 条既有记录核验日期；UNGM 新增 ${added} 条；DGMarket 停在安全验证页未读取；AfDB 403、OSMAPT 超时；其余来源可访问但多为动态加载，未逐条筛查。` };
m.meta.last_success_at = now;
fs.writeFileSync(p, JSON.stringify(m, null, 1)); console.log('added', added, 'verified', ver);
