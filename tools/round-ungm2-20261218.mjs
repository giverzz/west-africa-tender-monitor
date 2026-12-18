// 2026-12-18：UNGM 按国家近一周，滚动加载全部行并读取 notice id
const OUT = 'C:/Users/31033/.claude/scheduled-tasks/west-africa-tender-daily/data/ungm2-20261218.json';
const fs = await import('node:fs/promises');
const task = await taskSpace('wat-ungm2-20261218');
const page = task.page('p1');
const out = { fetched_at: new Date().toISOString(), ok: true, countries: {} };
const IDS = { GH: '2370', TG: '2494', NG: '2443' };
try {
  for (const [code, id] of Object.entries(IDS)) {
    await page.goto('https://www.ungm.org/Public/Notice', { timeout: 90000 });
    await page.waitForTimeout(6000);
    await page.evaluate((cid) => {
      const s = document.querySelector('#selNoticeCountry'); s.value = cid;
      if (window.jQuery) window.jQuery(s).trigger('change').trigger('chosen:updated');
      const d = document.querySelector('#txtNoticePublishedFrom'); d.value = '11-Dec-2026';
      if (window.jQuery) window.jQuery(d).trigger('change');
      const btn = [...document.querySelectorAll('button, a, input[type=button], input[type=submit]')].find((b) => /^(search|rechercher)$/i.test((b.textContent || b.value || '').trim()));
      if (btn) btn.click();
    }, id);
    await page.waitForTimeout(12000);
    for (let i = 0; i < 6; i++) { await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(3500); }
    out.countries[code] = await page.evaluate(() => [...document.querySelectorAll('.tableRow')].map((tr) => ({
      t: tr.innerText.replace(/\s*\n\s*/g, ' ~ ').replace(/\t/g, ' ~ ').trim(),
      nid: tr.getAttribute('data-noticeid') || (tr.querySelector('[data-noticeid]') || {}).dataset?.noticeid || '',
      html: tr.outerHTML.slice(0, 300),
    })).filter((r) => r.t.length > 40 && !/^~? ?Title ~ Deadline/.test(r.t)));
  }
} catch (e) { out.ok = false; out.error = String(e.message || e); }
await fs.writeFile(OUT, JSON.stringify(out, null, 1), 'utf8');
for (const [k, v] of Object.entries(out.countries)) { console.log('== ' + k + ' ' + v.length); for (const r of v) console.log(' ' + r.nid + ' | ' + r.t.slice(0, 170)); }
if (!out.ok) console.log(out.error);
await task.finish({ keep: [] });
