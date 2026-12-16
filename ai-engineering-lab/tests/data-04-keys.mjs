import assert from "node:assert/strict";

const digits = text => text.match(/\d+/g).map(Number);
const rows = item => item.code.split("\n").map(line => line.split(/\s+/));

function pooled({ prompt }) {
  // Construct a ticket-level population, then count measured tickets across queues.
  const [sizeA, knownA, sizeB, knownB] = digits(prompt);
  const queue = (size, known) => {
    assert.ok(known >= 0 && known <= size && size > 0);
    return Array.from({ length: size }, (_, index) => index < known);
  };
  const tickets = [...queue(sizeA, knownA), ...queue(sizeB, knownB)];
  const scaled = tickets.filter(Boolean).length * 100;
  assert.equal(scaled % tickets.length, 0);
  return scaled / tickets.length;
}

const checks = {
  "profile-known": () => [null, 0, 0, 7, null, 5].filter(value => value !== null).length,
  "profile-truthiness": ({ code }) => {
    const waits = JSON.parse(code.split("\n")[0].split(" = ")[1].replaceAll("None", "null"));
    return waits.filter(w => !w && w !== null).length;
  },
  "profile-points": ({ prompt }) => {
    const [first, sizeA, last, sizeB] = digits(prompt);
    assert.equal(sizeA, sizeB);
    return (first - last) * 100 / sizeA;
  },
  "profile-pooled-early": pooled,
  "profile-pooled-late": pooled,
  "profile-pooled-weekend": pooled,
  "quarantine-balance": ({ prompt }) => {
    const [total, accepted, held] = digits(prompt);
    return total - (accepted + held);
  },
  "quarantine-conflict": item => {
    const pairs = rows(item);
    return pairs.filter(([id, wait]) => pairs.some(([key, other]) => id === key && wait !== other)).length;
  },
  "lineage-impact": item => {
    const edges = rows(item);
    const reached = new Set(["D"]);
    for (const input of reached) {
      for (const [source, , result] of edges) if (source === input) reached.add(result);
    }
    return reached.size - 1;
  },
  "lineage-trace": ({ prompt }) => {
    const [before, after] = digits(prompt);
    // Compare the represented data directly under the no-collision assumption.
    function representations(wait) {
      const event = { id: "E", ticket: "T", queue: "access", wait };
      const delivery = [event], accepted = [event], selected = [event];
      const counts = { access: [1, Number(wait !== null), Number(wait === null)] };
      return [delivery, accepted, selected, counts].map(data => JSON.stringify(data));
    }
    const previous = representations(before);
    return representations(after).filter((value, i) => value !== previous[i]).length;
  },
  "cutoff-visible": ({ prompt }) => {
    const [a, b, c, d, e, f, cutoff] = digits(prompt);
    return [[a, b], [c, d], [e, f]].filter(pair => Math.max(...pair) <= cutoff).length;
  },
  "cutoff-decrease": () => {
    const waits = [null, null, null, null, null, 0, 4, 6];
    waits.splice(0, 3, 1, 2, 3);
    return waits.filter(w => w === null).length * 100 / waits.length;
  },
  "cutoff-transfer": item => {
    const [cutoff] = digits(item.prompt);
    const eligible = rows(item).filter(([, , event, visible]) => Math.max(event, visible) <= cutoff);
    const latest = new Map(eligible.sort((a, b) => a[2] - b[2]).map(row => [row[0], row]));
    return [...latest.values()].filter(([, queue, , , wait]) => queue === "billing" && wait !== "None").length;
  },
  "scope-last": ({ prompt }) => {
    const [start, duration] = digits(prompt);
    return Array.from({ length: duration }, (_, i) => start + i).at(-1);
  },
  "scope-requests": item => {
    const [start, duration] = digits(item.prompt);
    const window = new Set(Array.from({ length: duration }, (_, i) => start + i));
    return rows(item).filter(([role, now, held, visible]) =>
      role === "shift_lead" && window.has(Number(now)) && Number(held) === 0 && Number(visible) > 0).length;
  }
};

export function checkNumbers(questions) {
  const remaining = new Map(Object.entries(checks));
  for (const item of questions) {
    const key = item.id.replace(/^03-data-engineering-quality-/, "");
    assert.ok(remaining.has(key), item.id);
    assert.equal(item.answer, remaining.get(key)(item), item.id);
    remaining.delete(key);
  }
  assert.equal(remaining.size, 0, "Unchecked answers " + [...remaining.keys()].join(", "));
}
