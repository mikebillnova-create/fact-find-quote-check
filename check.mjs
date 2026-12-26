// Checks a model's fact-find against the transcript. A field is kept only if code can prove it.
// node check.mjs answers/<file>.json   -> the filled fact-find, the missing list, and a score against expected.json
import { readFileSync } from 'node:fs';
const plain = s => String(s ?? '').toLowerCase().replace(/[’‘]/g, "'").replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
const digits = s => (String(s ?? '').replace(/(\d)[,\s](?=\d{3}\b)/g, '$1').match(/\d+(\.\d+)?/g) ?? []).map(Number);
export const turns = text => text.trim().split('\n').map(l => { const [, n, who, said] = /^\[(\d+)\] ([^:]+): (.*)$/.exec(l); return { n: +n, who, said }; });

export function check(field, a, all) {
  if (a?.value == null || a.value === '') return { value: null, why: 'not discussed or not decided' };
  const quote = plain(a.quote);
  const t = quote.length >= 3 && all.find(t => plain(t.said).includes(quote) && (a.turn == null || t.n === +a.turn)) || all.find(t => quote.length >= 3 && plain(t.said).includes(quote));
  if (!t) return { value: null, why: `quote is not in the transcript: "${a.quote}"` };
  if (!/^client/i.test(t.who)) return { value: null, why: `only the adviser said this, turn ${t.n}` };
  // "There's something through work, I think": the quote is real, the answer is not settled
  if (/\b(i think|i guess|not sure|i'd (need|have) to (check|look))\b/i.test(t.said)) return { value: null, why: `client was not sure, turn ${t.n}: "${t.said}"` };
  if (field.type) { // money and numbers: the figure itself has to be in the client's sentence
    const v = digits(a.value)[0];
    if (v === undefined || !digits(a.quote).includes(v)) return { value: null, why: `${a.value} is not in the quote of turn ${t.n}` };
    // read back later by the adviser and then corrected by a client: the old figure may not stay
    const again = all.find((x, i) => x.n > t.n && /^adviser/i.test(x.who) && digits(x.said).includes(v) && /^(sorry|no\b|actually)/i.test(all[i + 1]?.said ?? ''));
    if (again) return { value: null, why: `${a.value} was corrected in turn ${again.n + 1}` };
    return { value: v, turn: t.n, quote: a.quote };
  }
  return { value: a.value, turn: t.n, quote: a.quote };
}

const same = (want, got) => want === null ? got == null : typeof want === 'number' ? digits(got)[0] === want : plain(got).includes(plain(want));
if (process.argv[2]) {
  const here = new URL('./', import.meta.url), read = f => readFileSync(new URL(f, here), 'utf8');
  const all = turns(read('meeting.txt')), template = JSON.parse(read('template.json')), want = JSON.parse(read('expected.json'));
  const answer = JSON.parse(readFileSync(process.argv[2], 'utf8')); const s = { fields: 0, modelWrong: 0, wrongStopped: 0, wrongLeft: 0, rightKept: 0, rightLost: 0, emptyRight: 0 };
  for (const f of template) {
    const raw = answer.fields[f.field], r = check(f, raw, all), mOk = same(want[f.field], raw?.value), ok = same(want[f.field], r.value); s.fields++;
    if (!mOk) { s.modelWrong++; ok || r.value === null ? s.wrongStopped++ : s.wrongLeft++; }
    else if (want[f.field] === null) s.emptyRight++; else r.value === null ? s.rightLost++ : s.rightKept++;
    if (!process.argv.includes('--score')) console.log(r.value === null ? `MISSING  ${f.field}: ${r.why}` : `OK       ${f.field}: ${r.value}   <- turn ${r.turn}: "${r.quote}"`, mOk ? '' : '   [model was wrong]');
  }
  console.log(answer.model, JSON.stringify(s));
}
