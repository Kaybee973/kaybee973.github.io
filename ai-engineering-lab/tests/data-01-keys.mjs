import assert from "node:assert/strict";

export function checkNumbers(questions) {
  const answers = new Map([
    ["grain-tickets", new Set(["A", "A", "B", "A", "C", "B"]).size],
    ["grain-density", 17 - 6],
    ["grain-case", new Set(["B", "b", "01", "1", "01", "B"]).size],
    ["missing-count", [null, 0, 0, 5, null, 3].filter(v => v !== null).length],
    ["missing-bias", (18 / 3 - 18 / 4) * 60],
    ["version-minutes", 540 / 60],
    ["version-valid", [0, 30, 60, 119, 180, 240].filter(v => v % 60 === 0).length],
    ["format-width", ["E9", "001", "access", "4", "7", ""].length],
    ["clocks-delay", 23 - 16],
    ["clocks-inclusive", [[1, 6], [5, 5], [3, 7], [6, 6], [7, 7]]
      .filter(([event, available]) => event <= 6 && available <= 6).length]
  ]);
  for (const q of questions) {
    const name = q.id.replace(/^03-data-engineering-contract-/, "");
    if (name.startsWith("format-chunks-")) {
      const [rows, groupSize, columns] = q.prompt.match(/\d+/g).map(Number);
      assert.ok(groupSize > 0);
      let chunks = 0;
      for (let start = 0; start < rows; start += groupSize) chunks += columns;
      assert.equal(q.answer, chunks, q.id);
    } else {
      assert.equal(q.answer, answers.get(name), q.id);
      answers.delete(name);
    }
  }
  assert.equal(answers.size, 0);
}
