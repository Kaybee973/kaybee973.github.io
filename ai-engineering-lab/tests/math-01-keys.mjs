import assert from "node:assert/strict";

export function checkNumbers(questions) {
  // Reconstruct each fixture from its displayed prompt independently of the bank.
  const fixed = new Map([
    ["percentage", 100 * (50 / 40 - 1)], ["slope", (19 - 9) / (6 - 2)],
    ["product", Math.sqrt(12 * 3)], ["inverse", Math.log2(160 / 5)]
  ]);
  const families = {reservation: 0, throughput: 0, budget: 0, rms: 0, double: 0};
  for (const q of questions) {
    const values = q.prompt.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    const variant = q.id.split("-").at(-1);
    let expected;
    if (fixed.has(variant)) {
      expected = fixed.get(variant);
      fixed.delete(variant);
    } else {
      const key = q.id.split("-").at(-2);
      assert.ok(Object.hasOwn(families, key), q.id);
      families[key]++;
      if (key === "reservation") {
        const [count, base, rate, observed] = values;
        expected = Array(count).fill(rate).reduce((a,b)=>a+b, base) - observed;
      } else if (key === "throughput") {
        const [a,t,b,u] = values;
        expected = (a+b)/((t+u)/1000);
      } else if (key === "budget") {
        const [base,rate,min,max,budget] = values;
        expected = Array.from({length:max-min+1}, (_,i)=>min+i).filter(n=>base+n*rate<=budget).at(-1);
      } else if (key === "rms") {
        expected = Math.hypot(...values)/Math.sqrt(values.length);
      } else {
        const [base, target] = values;
        expected = Math.max(0,Math.ceil(Math.log2(target/base)));
      }
    }
    assert.ok(Math.abs(expected-q.answer)<1e-10, q.id);
  }
  assert.equal(fixed.size,0);
  assert.ok(Object.values(families).every(n=>n===4));
}
