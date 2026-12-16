import assert from "node:assert/strict";

const batches = [
  { positions: [13, 14, 15], committed: true },
  { positions: [16, 17], committed: false }
];
const expected = {
  "grain-ledger": new Set(["R", "S", "R", "T", "T", "U"]).size,
  "pages-start": Array.from({ length: 27 }, (_, i) => i + 1).find(n => n > 18),
  "retry-budget": ["initial", "retry", "retry", "retry"].filter(call => call === "retry").length,
  "retry-calls": [["timeout", "ok"], ["ok"], ["timeout", "timeout", "ok"]].flat().length,
  "retry-remaining": 940 - (2 * 240 + 90 + 70 + 120),
  "commit-rollback": batches.filter(page => page.committed).flatMap(page => page.positions).at(-1),
  "commit-reopen": [9, 10, 11].filter(position => position > 11).length,
  "time-delay": (58 - 42) - (58 - 51),
  "time-peak": Math.max(22, 35, 29) - 5
};

export function checkNumbers(questions) {
  const fixed = new Set(Object.keys(expected));
  const pages = new Set(["4-17", "8-20", "13-13"]);
  const streams = new Set([20, 8, 13, 25]);
  for (const { id, prompt, answer } of questions) {
    const key = id.replace(/^03-data-engineering-ingest-/, "");
    if (key.startsWith("pages-reads-")) {
      // Enumerate positions and chunk them like the consumer, without division.
      const [after, through, size] = prompt.match(/\d+/g).map(Number);
      assert.ok(pages.delete(`${after}-${through}`), id);
      assert.ok(size > 0, id);
      const remaining = Array.from({ length: through - after }, (_, i) => after + i + 1);
      const reads = [];
      while (remaining.length) reads.push(remaining.splice(0, size));
      assert.equal(answer, reads.length, id);
    } else if (key.startsWith("time-late-")) {
      // A prior time more than the allowance ahead is enough to prove lateness.
      const ordered = prompt.match(/\d+/g).map(Number);
      const allowance = ordered.pop();
      assert.ok(streams.delete(ordered[0]), id);
      assert.equal(ordered.length, 5, id);
      assert.equal(allowance, 5, id);
      const late = ordered.filter((time, i) => ordered.slice(0, i).some(t => t - time > allowance));
      assert.equal(answer, late.length, id);
    } else {
      assert.ok(fixed.delete(key), id);
      assert.equal(answer, expected[key], id);
    }
  }
  assert.deepEqual([...fixed, ...pages, ...streams], []);
}
