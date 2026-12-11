// 2026-12-11 本机任务：翻译云端收录 4 条、GHANEPS 新增 1 条、来源状态
import fs from 'fs'; import crypto from 'crypto';
const f = 'data/master.json'; const m = JSON.parse(fs.readFileSync(f, 'utf8'));
const g = JSON.parse(fs.readFileSync('data/ghaneps.json', 'utf8'));
const w = JSON.parse(fs.readFileSync('data/wb-candidates.json', 'utf8')); const wc = w.candidates || w.items || w;
const started = process.argv[2]; const now = new Date().toISOString(); const today = '2026-12-11';
const GACT = '登录 GHANEPS 下载招标文件，核实资格、保证金与工程量；属国内竞争性招标，外资承包商需确认是否可参与。';
const GRISK = '来自 GHANEPS 官方列表，工程范围依据标题整理，金额未披露，需以招标文件为准。';
const tr = {
  d5552aecfa24: { title: '科托巴比（Kotobabi）基础学校幼儿园教学楼建设', location: '加纳大阿克拉大区特马西市（Kotobabi）', scope: '特马西市议会为科托巴比基础学校新建 1 栋幼儿园（KG）教学楼（地方政府小型教育建筑）。', sectors: ['建筑基础设施'] },
  '8bcdf468fb99': { title: '泰基曼宗戈 M/A 学校两层 12 间教室楼（含图书馆、教师办公室、更衣室及机械化钻井）建设', location: '加纳博诺东大区泰基曼市', scope: '泰基曼市议会系列标包第 24 号：新建 1 栋两层 12 间教室楼，配套图书馆、教师公共办公室、更衣室，并打 1 眼机械化供水钻井。', sectors: ['建筑基础设施'] },
  '3f45e6968e76': { title: '阿杰伊科乔（Adjei Kojo）产科楼建设', location: '加纳大阿克拉大区特马西市（Adjei Kojo）', scope: '特马西市议会在阿杰伊科乔新建 1 栋产科（妇产）医疗楼（地方政府医疗建筑）。', sectors: ['建筑基础设施'] },
  '94436d5809aa': { title: '贡贝州巴兰加灌溉项目可研复核更新、一期详细设计与施工监理及二期扩建准备咨询意向征集', location: '尼日利亚贡贝州巴兰加（Balanga）', scope: '世界银行 SPIN（尼日利亚可持续电力与灌溉）项目贡贝州项目执行单位征集咨询公司：复核更新巴兰加灌溉项目可行性研究，完成一期（既有工程）详细工程设计与施工监理，并编制二期扩建方案（QCBS 选择）。', sectors: ['水利灌溉', '工程咨询'],
    deadline: '2026-12-23 16:00', action: '准备意向书（公司资质、类似灌溉项目设计与监理业绩、关键人员），按公告要求以密封信封递交贡贝州水资源部 SPIN 项目执行单位；可与当地咨询公司组成联合体。',
    risk: '世界银行官方公告；仅为意向征集，入围短名单后才有建议书邀请。截止时刻：公告原文为 2026-12-23 下午 4:00（当地时间），云端自动收录时误记为 04:00，本次已更正为 16:00；以纸质密封信封递交。' },
};
let translated = 0;
for (const [id, t] of Object.entries(tr)) {
  const it = m.items.find((i) => i.id === id); if (!it) { console.log('missing', id); continue; }
  Object.assign(it, { action: GACT, risk: GRISK }, t, { sector_raw: it.country === 'GH' ? 'GHANEPS 列表（本机人工分类）' : '世界银行公告（本机人工分类）', verified_at: today, verified_note: `${today} 复核${it.country === 'GH' ? ' GHANEPS 官方列表原标题' : '世界银行公告正文'}并整理中文信息` });
  delete it.auto_ingested; translated++;
}
const rows = Object.fromEntries(g.rows.map((r) => [r.resourceId, r]));
const add = [['4207881', '泰基曼宗戈复临会初中（Zongo Adventist JHS）6 间教室楼（含 6 位水冲厕所、图书馆、教师办公室、电脑室）建设', '加纳博诺东大区泰基曼市',
  '泰基曼市议会系列标包第 20 号：新建 1 栋 6 间教室楼，配套 6 位水冲厕所、图书馆、教师公共办公室及电脑室。']];
let added = 0;
for (const [rid, title, loc, scope] of add) {
  const r = rows[rid]; if (!r || m.items.some((i) => i.url === r.url)) continue;
  m.items.push({ location: loc, ref_no: '', amount: '未披露', dgmarket_url: '', dgmarket: false, funder: '', conditions: '', action: GACT,
    risk: GRISK + ' GHANEPS 列表显示截止时间为 2027-12-28 10:00，同一业主同系列标包（第 24 号）截止为 2026-12-28 10:00，年份可能为录入错误，请以招标文件为准。',
    verified_at: today, terminal_at: null, added_at: now, id: crypto.createHash('sha1').update(r.url).digest('hex').slice(0, 12),
    title, title_original: r.title_original, country: 'GH', sectors: ['建筑基础设施'], sector_raw: 'GHANEPS 列表（本机人工分类）', entity: r.entity, scope,
    stage: '正式招标', stage_note: r.procedure, published_at: r.published_at, deadline: r.deadline, url: r.url, origin: 'GHANEPS', origin_type: '政府官方',
    discovery: 'GHANEPS 当前招标列表（本机任务）', verified_note: `${today} GHANEPS 官方列表读取` });
  added++;
}
const rid = new Set(g.rows.map((r) => r.resourceId)); const wurls = new Set(wc.map((r) => r.url));
let upd = 0; for (const i of m.items) { const k = (i.url || '').match(/ghaneps.*resourceId=(\d+)/)?.[1]; if ((k && rid.has(k)) || wurls.has(i.url)) { if (i.verified_at !== today) { i.verified_at = today; upd++; } } }
const set = (id, s, note) => { const x = m.sources.find((y) => y.id === id); if (x) { x.status = s; x.checked_at = now; x.note = note; } else console.log('no source', id); };
const ok = `${today} 本机 HTTP 200 可访问，未逐条筛查`;
for (const id of ['ppa', 'mrh', 'dnccp', 'nocopo', 'nep']) set(id, '可访问，未逐条筛查', ok);
set('ceet', '可访问，未逐条筛查', `${today} HTTP 200，静态页面仅约 4 KB，未读出公告条目，未逐条筛查`);
set('nddc', '可访问，未逐条筛查', `${today} HTTP 200，但页面仅约 0.8 KB（脚本加载），未读出公告条目，未逐条筛查`);
set('ungm', '可访问，未逐条筛查', `${today} HTTP 200（此前为 403），但公告列表由脚本加载，静态页面未读出公告条目，未逐条筛查`);
set('bpp', '访问失败', `${today} 本机请求返回 HTTP 301 跳转后未取得页面；未筛查`);
set('osmapt', '访问失败', `${today} 本机请求 osmapt.armp.tg 无响应（HTTP 000）；既有记录保持原样`);
set('rea', '已核验无新增', `${today} 招标页显示 “No tenders matching your search criteria”，无开放招标`);
set('intercom', '已核验无新增', `${today} 读取招标列表（13 条），最新发布为 2026-09-14，均为此前已核查项目（PRIMA-TOGO 乡村道路咨询、CEET 路灯材料限制性招标、AT2ER 阿戈埃—尼耶韦光伏资格预审等），无新增`);
for (const id of ['afdb', 'afdb-gpn']) set(id, '访问失败', `${today} 本机请求返回 HTTP 403；既有 AfDB 记录保持原样`);
set('ghaneps', '已核验并更新', `${today} 本机读取 8 页 80 行；新增 1 条（泰基曼 Zongo Adventist JHS 6 间教室楼，截止年份显示 2027 疑为录入错误，已在风险中注明）；翻译复核云端收录 3 条（科托巴比幼儿园教学楼、泰基曼 12 间教室楼、阿杰伊科乔产科楼）；其余未在库公告为车辆、家具、IT（含 ECG Cyber Arc 续费、电动车）、医疗设备、碳粉、体检服务等非工程采购，或已截止的小型工程，未收录；刷新 ${upd} 条核验日期（含世界银行）`);
const wbn = `${today} 本机读取加纳/多哥/尼日利亚开放工程类候选 ${wc.length} 条；${wc.length - 2} 条已在库并刷新核验日期；翻译复核云端收录的贡贝州巴兰加灌溉咨询意向征集（截止时刻更正为 16:00）；2 条（吉加瓦州、卡诺州 AGILE 数字设备供货）为 IT 采购，已排除；无新增`;
set('wb-opps', '已核验并更新', wbn); set('wb-proc', '已核验并更新', wbn);
set('dgmarket', '未获授权', `${today} ego 浏览器读取时 DGMarket 显示安全验证页面（dgmarket.json：ok=false、logged_in=false），按规则不绕过、不输入账号密码；保留既有 DGMarket 记录及其核验日期`);
m.meta.dgmarket_authorized = false;
const fin = new Date().toISOString();
m.meta.last_run = { started_at: started, finished_at: fin, result: '成功', runner: '本机任务', note: `GHANEPS、世界银行已读取；新增 ${added} 条，翻译复核云端收录 ${translated} 条，刷新核验 ${upd} 条；DGMarket 遇安全验证未读取；AfDB 403、OSMAPT 无响应、BPP 跳转失败；REA、InterCom 已核验无新增；其余来源可访问但未逐条筛查。` };
m.meta.last_success_at = fin;
fs.writeFileSync(f, JSON.stringify(m, null, 2)); console.log({ added, translated, upd, total: m.items.length });
