import assert from "node:assert/strict";

export function checkNumbers(questions) {
  const expectedIds = new Set(["axes-dimension","operations-offset"]);
  for (const family of ["axes-schema","operations-steps","dot-score","magnitude-length","direction-unit"]) {
    for (let i=0;i<4;i++) expectedIds.add(family+"-"+i);
  }
  for (const q of questions) {
    const id = q.id.split("-vector-").at(-1);
    assert.ok(expectedIds.delete(id),q.id);
    const values = q.prompt.match(/-?\d+(?:\.\d+)?/g).map(Number);
    let expected;
    if (id==="axes-dimension") expected=values.length;
    else if (id==="operations-offset") expected=values[1]-values[0];
    else if (id.startsWith("axes-schema")) expected=Number(q.prompt.match(/retrieve: (-?\d+)/)[1]);
    else if (id.startsWith("operations-steps")) {
      const [start,n,change]=values;
      expected=Array(Math.abs(n)).fill(change*Math.sign(n)).reduce((a,b)=>a+b,start);
    } else if (id.startsWith("dot-score")) {
      // Polarisation identity: (|u+v|² - |u-v|²)/4.
      const [x,y,a,b]=values;
      expected=((x+a)**2+(y+b)**2-(x-a)**2-(y-b)**2)/4;
    } else if (id.startsWith("magnitude-length")) expected=Math.hypot(...values);
    else {
      const [x,y]=values;
      expected=x/Math.sqrt(x*x+y*y);
    }
    assert.ok(Math.abs(expected-q.answer)<1e-12,q.id);
  }
  assert.equal(expectedIds.size,0);
}
