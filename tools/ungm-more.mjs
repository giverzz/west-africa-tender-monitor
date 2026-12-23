// UNGM 指定国家近 8 天公告：滚动加载全部结果并输出公告号。用法同 round-ungm-afdb.mjs
const fs = await import('node:fs/promises');
const task = await taskSpace('wat-ungm-more');
const page = task.page('p1');
const M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const d = new Date(Date.now() - 8 * 86400000);
const since = `${String(d.getUTCDate()).padStart(2, '0')}-${M[d.getUTCMonth()]}-${d.getUTCFullYear()}`;
const res = {};
for (const [code, id] of Object.entries({ GH: '2370', TG: '2494', NG: '2443' })) {
  await page.goto('https://www.ungm.org/Public/Notice', { timeout: 30000 });
  await page.waitForTimeout(3000);
  res[code] = await page.evaluate(async ([cid, since]) => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const s = document.querySelector('#selNoticeCountry'); s.value = cid; window.jQuery && window.jQuery(s).trigger('change');
    const di = document.querySelector('#txtNoticePublishedFrom'); di.value = since; window.jQuery && window.jQuery(di).trigger('change');
    [...document.querySelectorAll('button, a, input')].find((b) => /^search$/i.test((b.textContent || b.value || '').trim())).click();
    await wait(6000);
    let n = -1;
    for (let i = 0; i < 6; i++) { const c = document.querySelectorAll('.tableRow').length; if (c === n) break; n = c;
      window.scrollTo(0, document.body.scrollHeight); for (const e of document.querySelectorAll('*')) if (e.scrollHeight > e.clientHeight + 50 && e.clientHeight > 100) e.scrollTop = e.scrollHeight; await wait(2500); }
    return [...document.querySelectorAll('.tableRow')].map((tr) => ({ id: tr.dataset.noticeid || tr.outerHTML.slice(0, 200), t: tr.innerText.replace(/\s+/g, ' ').trim() }));
  }, [id, since]);
}
await fs.writeFile('C:/Users/31033/.claude/scheduled-tasks/west-africa-tender-daily/data/ungm-all.json', JSON.stringify(res, null, 1));
for (const k in res) { console.log(k, res[k].length); for (const r of res[k]) if (!/Multiple dest|External Collab/.test(r.t)) console.log(' -', r.id, r.t.slice(0, 260)); }
await task.finish({ keep: [] });
