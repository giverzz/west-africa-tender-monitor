// 用 ego 浏览器读取 AfDB 列表与 UNGM（按国家筛选、近 8 天）。遇安全验证页只记录，不处理。
// 运行：ego-browser nodejs -e "await import('file:///C:/Users/31033/.claude/scheduled-tasks/west-africa-tender-daily/tools/round-ungm-afdb.mjs')"
const OUT = 'C:/Users/31033/.claude/scheduled-tasks/west-africa-tender-daily/data/ungm-afdb.json';
const fs = await import('node:fs/promises');
const task = await taskSpace('wat-ungm-afdb');
const page = task.page('p1');
const out = { fetched_at: new Date().toISOString(), afdb: {}, ungm: {} };
const M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const d = new Date(Date.now() - 8 * 86400000);
const since = `${String(d.getUTCDate()).padStart(2, '0')}-${M[d.getUTCMonth()]}-${d.getUTCFullYear()}`;
for (const [k, u] of Object.entries({ pn: 'procurement-notices', gpn: 'general-procurement-notices' })) {
  try {
    await page.goto('https://www.afdb.org/en/documents/category/' + u, { timeout: 30000 });
    await page.waitForTimeout(5000);
    out.afdb[k] = await page.evaluate(() => ({ title: document.title, text: document.body.innerText.slice(0, 12000),
      links: [...document.querySelectorAll('a')].map((a) => ({ t: a.textContent.trim().replace(/\s+/g, ' '), h: a.href })).filter((x) => x.t.length > 15) }));
  } catch (e) { out.afdb[k] = { error: String(e.message || e) }; }
}
for (const [code, id] of Object.entries({ GH: '2370', TG: '2494', NG: '2443' })) {
  try {
    await page.goto('https://www.ungm.org/Public/Notice', { timeout: 30000 });
    await page.waitForTimeout(4000);
    const applied = await page.evaluate(([cid, since]) => {
      const s = document.querySelector('#selNoticeCountry'); if (!s) return { error: 'no form: ' + document.title };
      s.value = cid;
      if (window.jQuery) window.jQuery(s).trigger('change').trigger('chosen:updated');
      const di = [...document.querySelectorAll('input')].find((i) => /publish/i.test(i.id + i.name));
      if (di) { di.value = since; di.dispatchEvent(new Event('change', { bubbles: true })); if (window.jQuery) window.jQuery(di).trigger('change'); }
      const b = [...document.querySelectorAll('button, a, input[type=button], input[type=submit]')].find((b) => /^search$/i.test((b.textContent || b.value || '').trim()));
      if (b) b.click();
      return { date: di && di.id, btn: !!b };
    }, [id, since]);
    await page.waitForTimeout(8000);
    out.ungm[code] = { applied, ...(await page.evaluate(() => ({
      total: (document.body.innerText.match(/Displaying results[^\n]*/) || [''])[0],
      rows: [...document.querySelectorAll('.tableRow')].map((tr) => ({ t: tr.innerText.replace(/\s*\n\s*/g, ' ~ ').trim(), href: (tr.querySelector('a') || {}).href || '' })).filter((r) => r.t.length > 40),
    }))) };
  } catch (e) { out.ungm[code] = { error: String(e.message || e) }; }
}
await fs.writeFile(OUT, JSON.stringify(out, null, 1), 'utf8');
for (const [k, v] of Object.entries(out.afdb)) { console.log('== AfDB', k, v.title, v.error || ''); for (const l of (v.links || []).filter((l) => /ghana|togo|nigeria/i.test(l.t))) console.log(' -', l.t, l.h); }
for (const [k, v] of Object.entries(out.ungm)) { console.log('== UNGM', k, v.total, JSON.stringify(v.applied), v.error || ''); for (const r of v.rows || []) console.log(' -', r.t.slice(0, 260), r.href); }
await task.finish({ keep: [] });
