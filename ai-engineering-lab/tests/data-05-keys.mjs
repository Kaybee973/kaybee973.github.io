import assert from "node:assert/strict";

// Recompute the fixed fixtures independently of the content constructors.
const eligible = [[7, 8, 0], [9, 21, null], [11, 23, 4], [18, 19, 5]];
const waits = [null, 0, 8, null, 5];
const cutoffs = [10, 20, 22, 29, 30, 33];
const training = [0, 4, 8];
const actual = ["P", "R", "P", "T", "R"];
const expected = {
  "cutoff-count": eligible.filter(([, arrival]) => arrival <= 21).length,
  "equivalence-trace": waits.filter(wait => wait !== null).length,
  "equivalence-work": 140 * 12,
  "split-validation": cutoffs.filter(t => t >= 20 && t < 30).length,
  "split-fitted": training.reduce((sum, wait) => sum + wait, 0) / training.length,
  "manifest-missing": [0, null, 9, 0, null, 1].filter(wait => wait === null).length,
  "gates-coverage": ["P", "Q", "R", "S", "T"].filter(ticket => !actual.includes(ticket)).length
};

export function checkNumbers(questions) {
  const fixed = new Set(Object.keys(expected));
  let generated = 0;
  for (const { id, prompt, answer } of questions) {
    const key = id.replace(/^03-data-engineering-pipeline-/, "");
    if (key.startsWith("cutoff-age-")) {
      const end = Number(prompt.match(/end of minute (\d+)/)[1]);
      const history = Array.from(prompt.matchAll(/\((\d+), (\d+)\)/g),
        ([, seen, received]) => [Number(seen), Number(received)]);
      assert.ok(history.length >= 3 && history.every(([a, b]) => a <= b), id);
      const ages = history.filter(([, received]) => received <= end).map(([seen]) => end - seen);
      assert.ok(ages.length, id);
      assert.equal(answer, Math.min(...ages), id);
      generated++;
    } else {
      assert.ok(fixed.delete(key), id);
      assert.equal(answer, expected[key], id);
    }
  }
  assert.deepEqual([...fixed], []);
  assert.equal(generated, 4);
}
