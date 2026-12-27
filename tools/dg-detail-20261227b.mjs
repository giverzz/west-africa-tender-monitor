const fs = await import('node:fs/promises');
const task = await taskSpace('dgmarket-detail-1227b'); const page = task.page('p1'); const out = {};
for (const id of ['119628096','119484440','119628095','119628099','119572426','119668844','119513940']) {
  try { await page.goto(`https://www.dgmarket.com/tenders/np-notice.do?keywords=&noticeId=${id}`, { timeout: 30000 }); } catch (e) { if (!/navigation committed/.test(String(e.message))) { out[id] = 'ERR ' + e.message; continue; } }
  out[id] = await page.evaluate(() => document.body.innerText.replace(/\n\s*\n+/g, '\n'));
}
await fs.writeFile('C:/Users/31033/.claude/scheduled-tasks/west-africa-tender-daily/data/dgmarket-details-2026-12-27.json', JSON.stringify(out, null, 1));
for (const k in out) { const i = out[k].search(/Publication Date|Country:/); console.log('=====', k, out[k].slice(Math.max(0, i - 300), i + 2600)); }
await task.finish({ keep: [] });
