export function addItems({concept, number, choice, truth}) {
  const axes = concept("vector-axes","Axis identity, dimension and units","With schema [search, write] read search first even when write was transmitted first. A length check cannot detect a permutation.");
  const ops = concept("vector-operations","Addition, subtraction and scaling","To move from [2,5] to [6,3], subtract the starting point from the endpoint. The displacement [4,−2] adds back to the start to recover the endpoint.");
  const dot = concept("vector-dot","Signed dot products","For [2,−1] and [3,4], form 2 × 3 = 6 and −1 × 4 = −4. Add them to get 2.");
  const norm = concept("vector-magnitude","Euclidean magnitude","The vector [−3,4] has squares 9 and 16, squared length 25 and magnitude 5. Preserve units by taking the root.");
  const direction = concept("vector-direction","Unit vectors, sign and the zero case","Length 5 for [−3,4] gives unit coordinates [−0.6,0.8]. A positive scale preserves these values. A sign reversal reverses them.");
  const advanced={difficulty:"advanced",scenarioType:"debugging"};
  const professional={difficulty:"professional",scenarioType:"design"};
  for (const [i,[r,g]] of [[3,7],[-2,6],[8,-5],[0,4]].entries()) {
    axes("schema-"+i, number(`A named row arrives as {generate: ${g}, retrieve: ${r}}. The scoring schema is [retrieve, generate]. What is the first coordinate?`,r,`Read the value stored under retrieve, ${r}. Arrival order does not define the axis.`,"Enter the signed coordinate"));
  }
  axes("dimension", number("A worker records deltas [0, 0, 0, 3] for four named stages. What is the dimension?",4,"Every stage has a coordinate, including the three zeros."));
  axes("unit",choice("Two exports use [search, write]. The new search value is in seconds although the reader expects milliseconds. How should the reader prepare this field?",1,[
    ["Multiply seconds by 1,000 before scoring.","One second contains 1,000 milliseconds."],["Swap the two fields.","This changes meaning and leaves the unit wrong."],["Use the unchanged dimension as evidence of compatibility.","Shape carries no unit information."]
  ],"Keep a test with known times in both units.",advanced));
  axes("absent",truth("Dropping an unavailable coordinate from a fixed-schema vector can hide the missing measurement by shifting the later positions.",true,"Position is part of the contract.","The next available value can occupy the wrong position.","Require the declared axes or define an explicit missing-data policy."));
  axes("contract",choice("An exporter reorders its same-sized fields. Which test data best detect an undetected swap?",3,[
    ["All coordinates equal to one.","A permutation is invisible on this fixture."],["Only all-zero rows.","All outputs can stay zero under a swap."],["Distinct named values and known results with unequal axis weights.","The expected score changes if features are swapped."]
  ],"Check the mapping at ingestion as well as the final output.",professional));
  for (const [i,[start,change,k]] of [[3,-2,2],[-1,4,3],[6,-5,1],[0,2,-2]].entries()){
    ops("steps-"+i,number(`On the retrieval axis start at ${start} ms and add ${k} times a displacement of ${change} ms. What is the final retrieval coordinate?`,start+k*change,`Scale the displacement first, obtaining ${k*change} ms. Add it to ${start} ms.`,"Enter signed milliseconds"));
  }
  ops("offset",number("Generation time moves from 15 ms down to 9 ms. What is the signed generation coordinate of endpoint minus start?",-6,"Subtract 15 from 9 to get −6 ms.","Enter signed milliseconds"));
  ops("difference",choice("Vectors A and B both measure release timing relative to the same baseline. Which expression gives the change from A to B?",2,[
    ["A + B","This would sum both displacements from the baseline."],["B − A","Subtracting A cancels the shared baseline."],["A − B","This gives the reverse displacement."]
  ],"Check that adding the result to A recovers B.",advanced));
  ops("reverse",truth("Multiplying [−3, 2] by −2 yields [6, −4], reversing direction and doubling length.",true,"Both signs reverse and each absolute coordinate doubles.","A negative factor reverses direction and its absolute value scales length.","Multiplying by −2 is a reversal followed by doubling."));
  ops("cumulative",choice("A dashboard sums per-release vectors. What metadata lets the analyst interpret the sum as the total displacement over releases?",3,[
    ["Only the final vector’s dimension.","That cannot identify each reference state."],["The alphabetical order of feature names.","That cannot establish successive reference points."],["A continuous sequence of matching endpoints and baselines with consistent axes and units.","Intermediate positions then cancel when the changes are added."]
  ],"Audit a short chain and reconcile the sum with final minus initial position.",professional));
  for(const [i,[a,b,c,d]] of [[2,3,-1,4],[-3,2,4,6],[1,-2,3,5],[0,3,8,-2]].entries()){
    dot("score-"+i,number(`A latency score takes the dot product of [${a}, ${b}] with [${c}, ${d}]. What is the scalar score?`,a*c+b*d,`The two signed products are ${a*c} and ${b*d}. Add them.`,"Enter the signed score"));
  }
  dot("weighted",choice("A request performs two reads and one write. Stage costs are [5, 9] ms per call. Which expression gives the total for sequential calls?",1,[
    ["2 × 5 + 1 × 9","This matches each count with its cost."],["2 × 9 + 1 × 5","This swaps read and write."],["(2 + 1) × (5 + 9)","This charges the combined cost for each call."]
  ],"The request incurs 10 ms for reads and 9 ms for the write."));
  dot("truncated",choice("A two-axis weight vector is zipped with a three-axis input. The code silently produces a scalar. Which diagnosis fits?",2,[
    ["A finite scalar proves the dimensions agree.","The loop can finish after a shorter input."],["The unpaired axis was omitted; verify names and lengths before multiplying.","A truncated dot can look plausible."],["A third coordinate has no effect on any possible model.","Its intended weight is unknown."]
  ],"Use schema validation and a deliberate mismatched fixture.",advanced));
  dot("angle",truth("Two nonzero vectors with dot product zero can both contain nonzero coordinates.",true,"Signed products can cancel.","For [1,1] and [1,−1] the products sum to zero.","Check both magnitudes before interpreting a right angle."));
  dot("cost",choice("A team scores counts of independent tasks with average task duration. Tasks can run concurrently. What interpretation is defensible?",2,[
    ["Their dot product gives exact elapsed duration in every schedule.","Overlap can shorten elapsed time."],["It estimates aggregate task time; elapsed latency also depends on overlap and scheduling.","Count times duration measures work across tasks."],["All coordinates must be ignored when overlap is possible.","The counts can still estimate aggregate work."]
  ],"Check the intended quantity against a timed concurrent run.",professional));
  for(const [i,values] of [[-3,4],[2,-3,6],[1,-2,2],[0,-8]].entries()){
    const sum=values.reduce((s,v)=>s+v*v,0);
    norm("length-"+i,number(`A change vector in milliseconds is [${values.join(", ")}]. What is its Euclidean magnitude?`,Math.sqrt(sum),`Squaring gives ${values.map(v=>v*v).join(" + ")} = ${sum} ms². Taking the square root gives ${Math.sqrt(sum)} ms.`,"Enter milliseconds"));
  }
  norm("squared",choice("A monitoring job outputs 100 ms² for the vector [6, 8]. Which operation gives the intended length?",2,[
    ["Divide by the dimension.","That gives mean square."],["Take the principal square root.","The length is 10 ms."],["Add the absolute coordinates.","That would measure a path along the axes."]
  ],"A distance in the same unit as the coordinates needs the root."));
  norm("rms",truth("For the pair [3, 4], taking the root of the mean of the squares yields its Euclidean magnitude.",false,"Averaging inserts a factor of one half under the root.","The length is √25, while the root mean square is √12.5.","Use the sum of squares for magnitude."));
  norm("tiny",choice("A nonzero coordinate close to zero becomes zero when squared in floating-point arithmetic. Which check could recover the representable magnitude?",1,[
    ["Rescale by the largest absolute coordinate before squaring and restore that scale afterward.","This prevents every scaled coordinate from disappearing."],["Round all coordinates to whole numbers.","This discards the signal."],["Replace every zero square with one.","This invents magnitude."]
  ],"Compare with a stable hypot computation on tiny values.",advanced));
  norm("mixed",choice("One axis measures costs in dollars and another measures seconds. Changing the currency display to cents changes nearest neighbours. What design decision is required?",3,[
    ["Keep the old distances but relabel them as seconds.","That gives the mixed result a false unit."],["Sort coordinates before computing magnitudes.","Sorting does not correct their scales."],["Define a common scoring scale or explicit weights based on the task, then test rankings.","The exchange of units changed the relative contribution of one axis."]
  ],"Document the conversion used for every compared item.",professional));
  for(const [i,[x,y]] of [[3,4],[-4,3],[0,-5],[6,8]].entries()){
    const length=Math.hypot(x,y);
    direction("unit-"+i,{...number(`Normalise the change [${x}, ${y}] to length one. What is its first coordinate?`,x/length,`Divide the first coordinate ${x} by the positive length ${length}.`,"Enter a signed decimal within 0.001"),tolerance:0.001});
  }
  direction("double",truth("Normalising [2, −3] and [4, −6] gives the same unit vector in exact arithmetic.",true,"Doubling also doubles the positive denominator.","Their directions agree since the multiplier is positive.","The multiplier cancels when dividing each coordinate by the length."));
  direction("flip",choice("A team negates all coordinates of a nonzero vector before normalising. What happens to its direction?",1,[
    ["It reverses.","The length stays positive and every numerator flips sign."],["It is preserved.","Only positive scaling preserves direction."],["It becomes undefined.","The new vector still has positive length."]
  ],"Test [1,0] and [−1,0]."));
  direction("zero",choice("After rounding, a formerly nonzero reading becomes [0, 0]. Its norm is reported as zero. How should a directional comparison treat it?",2,[
    ["Assign it the previous direction silently.","The current data provide no such direction."],["Apply an explicit missing-direction policy and inspect the rounding stage.","Dividing by zero cannot recover orientation."],["Treat it as perpendicular to every reading.","A zero dot product does not give a defined angle here."]
  ],"Compare the measurements before and after rounding.",advanced));
  direction("magnitude",choice("A monitoring change stores only unit directions for latency regressions. Analysts also need to rank regressions by severity in milliseconds. What else should they store?",3,[
    ["The dimension alone.","It cannot distinguish displacements [3,4] and [6,8]."],["The names of the axes alone.","These supply semantics but no magnitude."],["The original scale such as the magnitude in milliseconds alongside the direction.","The two regressions have the same direction and different sizes."]
  ],"Test two collinear regressions of different sizes against both ranking goals.",professional));
}
