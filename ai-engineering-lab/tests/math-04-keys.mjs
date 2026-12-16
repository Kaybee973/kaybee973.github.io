import assert from "node:assert/strict";
export function checkNumbers(questions) {
  const fixed=new Map([["shape-index",[[3,4],[2,8],[6,1]][1][1]],["batch-cell",3+2+2+2+2+5+5]]);
  const ids=new Set(fixed.keys());
  for (const family of ["shape-cells","vector-estimate","batch-work","transform-compose","tensor-batch"])
    for(let i=0;i<4;i++) ids.add(family+"-"+i);
  for(const q of questions){
    const id=q.id.split("-matrix-").at(-1);
    assert.ok(ids.delete(id),q.id);
    const ns=q.prompt.match(/-?\d+/g).map(Number);
    const [a,b,c,d]=ns;
    let expected=fixed.get(id);
    if(expected===undefined){
      if(id.startsWith("shape")) expected=Array.from({length:a},()=>Array(b).fill(0)).flat().length;
      if(id.startsWith("vector")) expected=[...Array(c).fill(a),...Array(d).fill(b)].reduce((n,v)=>n+v,0);
      if(id.startsWith("batch")) {
        assert.equal(b,c);
        expected=0;
        for(let row=0;row<a;row++) for(let col=0;col<d;col++) for(let k=0;k<b;k++) expected++;
      }
      if(id.startsWith("transform")) expected=[c*a,b].reverse()[1];
      if(id.startsWith("tensor")) expected=Array.from({length:a},()=>Array.from({length:b},()=>Array(d).fill(0))).flat(2).length;
    }
    assert.equal(q.answer,expected,q.id);
  }
  assert.equal(ids.size,0);
}
