// 2026-12-14 本机任务：核对 GHANEPS/世行/DGMarket，无新增工程类；SPIN 记录补 DGMarket 链接；刷新核验日期；来源状态
import fs from 'fs';
const f = 'data/master.json'; const m = JSON.parse(fs.readFileSync(f, 'utf8'));
const g = JSON.parse(fs.readFileSync('data/ghaneps.json', 'utf8'));
const w = JSON.parse(fs.readFileSync('data/wb-candidates.json', 'utf8'));
const dg = JSON.parse(fs.readFileSync('data/dgmarket.json', 'utf8'));
const started = process.argv[2]; const now = new Date().toISOString(); const today = '2026-12-14';

// 截止时间变化（GHANEPS 列表与库内不同）
const gBy = Object.fromEntries(g.rows.map((r) => [r.url, r]));
const changes = [];
for (const it of m.items) {
  const r = gBy[it.url];
  if (r && r.deadline && it.deadline && r.deadline !== it.deadline && !['中标', '取消'].includes(it.stage)) {
    changes.push(`${it.id}: ${it.deadline} -> ${r.deadline}`);
    it.verified_note = `${today} GHANEPS 列表显示截止时间由 ${it.deadline} 变更为 ${r.deadline}`;
    it.risk = `${it.risk || ''}（${today} 官方列表截止时间变更：${it.deadline} → ${r.deadline}）`.trim();
    it.deadline = r.deadline;
  }
}

// SPIN 用水者协会咨询：补 DGMarket 链接
const spin = m.items.find((i) => i.id === '225819054ded');
if (spin && !spin.dgmarket_url) {
  spin.dgmarket_url = 'https://www.dgmarket.com/tenders/np-notice.do?keywords=&noticeId=119127058';
  spin.dgmarket = true;
}

// 刷新核验日期
const gUrls = new Set(g.rows.map((r) => r.url));
const wUrls = new Set((w.candidates || []).map((r) => r.url));
const dgIds = new Set((dg.rows || []).map((r) => String(r.noticeId)));
let reverified = 0, dgRe = 0;
for (const it of m.items) {
  const id = ((it.dgmarket_url || '').match(/noticeId=(\d+)/) || [])[1];
  const inOff = gUrls.has(it.url) || wUrls.has(it.url);
  const inDg = id && dgIds.has(id);
  if ((inOff || inDg) && it.verified_at !== today) { it.verified_at = today; reverified++; if (!inOff) dgRe++; }
}

const S = Object.fromEntries(m.sources.map((s) => [s.id, s]));
const set = (id, status, note) => { if (S[id]) Object.assign(S[id], { status, checked_at: now, note }); };
set('ghaneps', changes.length ? '已核验并更新' : '已核验无新增', `${today} 本机读取当前招标列表 8 页（80 条）：工程/能源相关均已在库；新出现的 Bui 电力局工具采购、ECG CyberArk 软件续期、Krowor 床具等为非工程采购，排除；${changes.length ? '截止时间变更 ' + changes.length + ' 条；' : ''}共 ${reverified} 条记录刷新核验日期（含世界银行、DGMarket）。`);
const wbNote = `${today} 本机读取世界银行采购公告 API（加纳/多哥/尼日利亚），开放工程类候选 ${w.candidates.length} 条：12 条已在库；其余 2 条为吉加瓦州、卡诺州 AGILE 项目电脑/投影仪等 IT 设备采购（排除），无新增。`;
set('wb-opps', '已核验无新增', wbNote); set('wb-proc', '已核验无新增', wbNote);
const same = `${today} 本机 HTTP 200，页面文本与 2026-12-13 完全相同`;
set('ppa', '可访问，未逐条筛查', same + '；首页为导航，招标实际发布在 GHANEPS，未逐条筛查');
set('mrh', '可访问，未逐条筛查', same + '；首页“Featured Bids”由脚本加载，静态页面未读出公告条目');
set('dnccp', '可访问，未逐条筛查', same + '；首页仅见 2026 年采购计划（PPM）与公报，未逐条筛查');
set('osmapt', '访问失败', `${today} 本机请求 osmapt.armp.tg 无响应（HTTP 000）；既有记录保持原样`);
set('ceet', '可访问，未逐条筛查', `${today} HTTP 200，静态页面仅约 4 KB，未读出公告条目，未逐条筛查`);
set('intercom', '已核验无新增', `${today} 本机 HTTP 200，与 2026-12-13 相比仅行业筛选菜单顺序变化，招标列表无新条目`);
set('nocopo', '可访问，未逐条筛查', same + '，未逐条筛查');
set('bpp', '可访问，未逐条筛查', same + '；静态页面未读出招标公告条目');
set('rea', '已核验无新增', same + '；招标页显示 “No tenders matching your search criteria”');
set('nep', '可访问，未逐条筛查', same + '，未逐条筛查');
set('nddc', '可访问，未逐条筛查', `${today} HTTP 200，但页面仅约 0.8 KB（脚本加载），未读出公告条目，未逐条筛查`);
set('afdb', '访问失败', `${today} 本机请求返回 HTTP 403；既有 AfDB 记录保持原样`);
set('afdb-gpn', '访问失败', `${today} 本机请求返回 HTTP 403；既有 AfDB 记录保持原样`);
set('ungm', '可访问，未逐条筛查', `${today} HTTP 200，公告列表由脚本加载，静态页面未读出公告条目，未逐条筛查`);
const st = dg.status || {};
const dgOk = dg.ok && dg.logged_in;
if (dgOk) {
  set('dgmarket', '已核验无新增', `${today} ego 浏览器已登录会话读取近一周列表：加纳 ${st.GH?.total}、多哥 ${st.TG?.total}、尼日利亚 ${st.NG?.total}。工程类公告均已在库（阿丹滕警察局、教室楼为既有项目的重新刊登）；新出现的多为合同授标、采购计划、教材/IT/车辆/医疗物资及 NGO 服务，排除；奥约州秘书处桥下美化工程仅有标题、属景观美化，未收录；SPIN 用水者协会咨询补充 DGMarket 链接；${dgRe} 条记录凭 DGMarket 列表刷新核验日期。`);
  m.meta.dgmarket_authorized = true;
} else {
  set('dgmarket', '未获授权', `${today} DGMarket 读取失败或未登录，未尝试登录或绕过；既有记录保持原样。`);
  m.meta.dgmarket_authorized = false;
}
const coreOk = g.ok && (w.candidates || []).length > 0;
const fin = new Date().toISOString();
m.meta.last_run = { started_at: started, finished_at: fin, result: coreOk ? '成功' : '失败', runner: '本机任务',
  note: coreOk ? `本机更新：GHANEPS、世界银行、DGMarket 读取成功，无新增工程类公告；${changes.length ? '截止时间变更 ' + changes.length + ' 条；' : ''}刷新核验 ${reverified} 条；AfDB 403、OSMAPT 无响应，其余来源页面与昨日相同。`
               : 'GHANEPS 或世界银行读取失败' };
if (coreOk) m.meta.last_success_at = fin;
fs.writeFileSync(f, JSON.stringify(m, null, 2));
console.log({ changes, reverified, dgRe, coreOk, dgOk, items: m.items.length });
