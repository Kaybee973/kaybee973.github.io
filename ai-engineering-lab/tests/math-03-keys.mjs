import assert from "node:assert/strict";

export function checkNumbers(questions) {
  const fixed = new Map([["cosine-roots",Math.sqrt(18*8)],["metrics-operator",73/100],["retrieval-recall",3/5]]);
  const ids = new Set(fixed.keys());
  for (const family of ["unit-length","cosine-ratio","metrics-squared","implementation-scores"]) {
    for(let i=0;i<4;i++) ids.add(family+"-"+i);
  }
  for (const q of questions) {
    const id=q.id.split("-similarity-").at(-1);
    assert.ok(ids.delete(id),q.id);
    let expected=fixed.get(id);
    if (expected===undefined) {
      const n=q.prompt.match(/-?\d+(?:\.\d+)?/g).map(Number);
      if(id.startsWith("unit-")) {
        const [x,y,k]=n;
        expected=Math.sqrt((x*k)**2+(y*k)**2);
      } else if(id.startsWith("cosine-")) {
        const [x,y,a,b]=n;
        const theta=Math.atan2(y,x)-Math.atan2(b,a);
        expected=Math.cos(theta);
      } else if(id.startsWith("metrics-")) {
        // Realise the two unit points in the plane, then measure their separation.
        const x=n[0], y=Math.sqrt(1-x*x);
        expected=(1-x)**2+y*y;
      } else {
        const [nq,nd]=n;
        expected=Array.from({length:nq},()=>Array(nd).fill(0)).flat().length;
      }
    }
    assert.ok(Math.abs(expected-q.answer)<1e-12,q.id);
  }
  assert.equal(ids.size,0);
}
