import assert from "node:assert/strict";

const queues = [["R1", "R2", "R3", "R4"], [], ["G1", "G2"]];
const waits = [12, 18, 1, 2, 3, 3, 4, 5]; // Two groups with means 15 and 3.
const index = [["A", 1], ["A", 6], ["A", 6], ["A", 9], ["B", 4]];
const expected = {
  "keys-rollback": 9 + 2,
  "joins-padded": queues.flatMap(matches => matches.length ? matches : [null]).length,
  "groups-known": [null, 0, 6, null, 8, 0, null].filter(n => n !== null).length,
  "groups-weight": waits.reduce((a, b) => a + b) / waits.length,
  "windows-partitions": new Set(["K", "K", "L", "M", "M", "M"]).size,
  "plans-range": index.filter(([q, at]) => q === "A" && at <= 6).length
};

export function checkNumbers(questions) {
  const fixed = new Set([...Object.keys(expected), "windows-tie"]);
  let generated = 0;
  for (const { id, prompt, code, answer } of questions) {
    const key = id.replace(/^03-data-engineering-sql-/, "");
    if (key.startsWith("joins-contacts-")) {
      // Materialise each pair (or the unmatched row) independently of the formula.
      const [a, b, ca, cb] = prompt.match(/\d+/g).map(Number);
      const events = [...Array(a).fill("A"), ...Array(b).fill("B")];
      const contacts = [...Array(ca).fill("A"), ...Array(cb).fill("B")];
      const joined = events.flatMap(queue => {
        const partners = contacts.filter(q => q === queue);
        return partners.length ? partners : [null];
      });
      assert.equal(answer, joined.length, id);
      generated++;
    } else {
      assert.ok(fixed.delete(key), id);
      if (key === "windows-tie") {
        const cutoff = Number(prompt.match(/cutoff (\d+)/)[1]);
        const visible = code.split("\n\n")[0].split("\n").map(line => line.split(/\s+/))
          .filter(row => Number(row[2]) <= cutoff);
        visible.sort((a, b) => b[1] - a[1] || b[2] - a[2] || b[0].localeCompare(a[0]));
        assert.equal(answer, Number(visible[0][3]), id);
      } else {
        assert.equal(answer, expected[key], id);
      }
    }
  }
  assert.deepEqual([...fixed], []);
  assert.equal(generated, 4);
}
