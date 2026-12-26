// node test.mjs : each case is a way a fact-find goes wrong while it still looks right.
import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs'; import { check, turns } from './check.mjs';
const all = turns(readFileSync(new URL('./meeting.txt', import.meta.url), 'utf8')), money = { type: 'money' }, num = { type: 'number' };
const v = (f, value, quote, turn) => check(f, { value, quote, turn }, all).value;
assert.equal(v(money, 325000, 'our offer of 325,000 was accepted', 8), 325000, 'a proven field stays');
assert.equal(v({}, 'British', 'We are both British citizens', 3), null, 'a quote nobody said');
assert.equal(v(num, 30, "you'd be looking at 30 years?", 32), null, "the adviser's own suggestion is not the client's answer");
assert.equal(v(money, 32500, 'our offer of 325,000 was accepted', 8), null, 'a figure that is not in the quote');
assert.equal(v(money, 42500, '42,500.', 16), null, 'a salary the client corrected 21 lines later');
assert.equal(v({}, 'Through work', "There's something through work, I think", 39), null, 'a client who was not sure');
assert.equal(v({}, null, '', null), null, 'not discussed');
const want = JSON.parse(readFileSync(new URL('./expected.json', import.meta.url))), tpl = JSON.parse(readFileSync(new URL('./template.json', import.meta.url)));
let runs = 0, filled = 0, kept = 0;
for (const f of readdirSync(new URL('./answers', import.meta.url))) { runs++; const a = JSON.parse(readFileSync(new URL('./answers/' + f, import.meta.url)));
  for (const t of tpl) { const r = check(t, a.fields[t.field], all).value; if (want[t.field] === null) { assert.equal(r, null, `${f} ${t.field}`); kept++; } else if (r !== null) filled++; } }
assert.equal(filled, runs * 14, 'every field the clients did answer is still filled');
console.log(`all passed; ${runs} model runs, ${filled} proven fields kept, ${kept} open fields left empty`);
