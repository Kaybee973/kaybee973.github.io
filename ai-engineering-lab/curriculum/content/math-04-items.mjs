export function addItems({concept,number,choice,truth}){
  const shape=concept("matrix-shape","Named axes and matrix shape","A request-by-stage table with four requests and three stages has shape (4,3). Entry [2,1] is the third request, second stage.");
  const vector=concept("matrix-vector","One output per matrix row","With cost row [2,5] and count column [3,1], the service estimate is 2 × 3 + 5 × 1 = 11.");
  const batch=concept("matrix-batch","Row by column and transpose","Three request rows of width two times a type-by-service grid of shape (2,4) produces three rows of four totals.");
  const transform=concept("matrix-transform","Linearity and order of transformations","Double x then swap axes on [1,3] to obtain [3,2]. Swapping first gives [3,1] and doubling x then gives [6,1].");
  const tensor=concept("matrix-tensor","Leading batch axes and shape diagnostics","Counts (4 days, 3 requests, 2 types) times costs (2 types, 5 services) yields (4,3,5). One entry identifies one day, request and service.");
  const debug={difficulty:"advanced",scenarioType:"debugging"};
  const design={difficulty:"professional",scenarioType:"design"};
  for(const [i,[requests,types]] of [[4,3],[2,6],[7,2],[1,5]].entries()){
    shape("cells-"+i,number(`A nonempty count table has ${requests} request rows and ${types} type columns. How many entries must a complete rectangular export supply?`,requests*types,`Each row needs ${types} counts, so multiply ${requests} by ${types}.`));
  }
  shape("index",number("Rows A, B and C contain [3,4], [2,8] and [6,1]. In zero-based Python indexing what is X[1][1]?",8,"Index one selects the second row, then its second value."));
  shape("ragged",choice("One of 14 request rows lacks its review-count field. How should the fixed-schema reader handle the export?",2,[
    ["Drop the last column from every row.","This would remove valid measurements."],["Flag the row for correction.","The contract requires a count of each type."],["Assume no review calls.","A missing measurement cannot establish zero."]
  ],"Validate each row before forming the numeric grid."));
  shape("ambiguous",truth("Six flattened values alone establish that a dataset has three request rows and two operation columns.",false,"The same six values also fit two rows of three.","Axis order and sizes require metadata.","Recover the producer’s schema before reshaping."));
  shape("drift",choice("A producer exchanges two operation columns. Shape and row sums still match. Which test can detect the change?",1,[
    ["Pass a request with unequal named counts and predict each cost from named rates.","The swap can change the matched products."],["Count all entries.","The count stays the same."],["Sum every coordinate in the table.","A permutation preserves the sum."]
  ],"Use asymmetrical fixtures to verify column identity.",design));
  for(const [i,[a,b,c,d]] of [[2,5,3,1],[4,1,0,6],[3,6,2,3],[7,2,4,0]].entries()){
    vector("estimate-"+i,number(`A service cost row is [${a}, ${b}] ms per operation. The request column contains [${c}, ${d}] corresponding call counts. What total does this row produce?`,a*c+b*d,`The contributions are ${a*c} and ${b*d} ms. Add them.`,"Enter milliseconds"));
  }
  vector("basis",choice("A 3-by-2 cost table acts on the column [0,1]. Which result should the test expect?",2,[
    ["The table’s second row.","That row has only two entries."],["The table’s second column.","The first input contributes zero and the second copies its coefficient."],["A vector of all ones.","Each service can quote a different cost."]
  ],"A basis input isolates one type across the services."));
  vector("bias",truth("For a pure matrix-times-vector cost model with finite coefficients, a request column of all zeros yields an output of all zeros.",true,"Every product is zero.","A fixed setup cost would require a separate term.","A nonzero measurement at zero requests tests the suitability of the model."));
  vector("swap",choice("A basis input [1,0] returns the review cost across all services. What error is most directly supported if the costs are known correct by name?",3,[
    ["Slow machine arithmetic.","Slowness cannot swap the returned column."],["A missing row sum.","Adding all services would change output shape."],["The reset/review axis order is reversed somewhere on the input path.","The basis selects the first numeric column."]
  ],"Trace named coordinates immediately before the multiply.",debug));
  vector("parallel",choice("A planner uses a service row dotted with call counts to predict request completion time. Two calls can overlap. Which change addresses the mismatch?",1,[
    ["Model overlap or use observed elapsed latency to validate predictions.","Aggregate call duration can exceed wall time."],["Change every nonzero cost to one.","That loses duration information."],["Reverse the service order.","Service order does not model overlap."]
  ],"Identify whether the target is aggregate work or elapsed time.",design));
  for(const [i,[r,k,n]] of [[3,2,4],[4,3,2],[1,5,3],[2,4,2]].entries()){
    batch("work-"+i,number(`Multiply a (${r}, ${k}) request grid by a (${k}, ${n}) cost grid. If each output cell sums all matching products, how many scalar multiplications occur?`,r*k*n,`The ${r*n} output cells each use ${k} products.`));
  }
  batch("cell",number("The second request row is [1,4,2]. West’s type costs in the corresponding column are [3,2,5]. What is this output cell in milliseconds?",21,"Multiply then add: 1 × 3 + 4 × 2 + 2 × 5 = 21.","Enter milliseconds"));
  batch("inner",choice("The count grid has shape (5,3). The cost grid stores two service rows each with three operation columns. Which calculation yields (5,2)?",2,[
    ["costs @ counts","The inner sizes would be 3 and 5."],["counts @ costs.T","Operation type becomes the matched inner axis."],["counts * costs","This neither matches these shapes nor sums the operations."]
  ],"Name each axis on both grids before moving it."));
  batch("square",truth("When the cost matrix is square, omitting its transpose always produces the same estimated times.",false,"Equal shapes allow computation but do not fix values.","A nonsymmetric cost grid distinguishes the orientations.","Use a basis request and check the named service totals."));
  batch("overflow",choice("A NumPy int64 cost turns negative although all counts and rates are positive. What would help confirm the cause?",3,[
    ["Replace negative totals with zero.","This hides the source of a bad total."],["Reverse the request rows.","Row order cannot prevent overflow."],["Recompute the suspect cell with Python integers and compare against the dtype range.","This distinguishes an unrepresentable sum from a sign error in the inputs."]
  ],"Validate ranges before executing fixed-width arithmetic.",design));
  for(const [i,[x,y,k]] of [[3,4,2],[-2,5,3],[4,-1,-2],[0,6,4]].entries()){
    transform("compose-"+i,number(`Start with [${x}, ${y}]. Multiply the first coordinate by ${k}, leave the second coordinate alone, then swap coordinates. What is the second coordinate of the result?`,k*x,`Immediately before the swap the first coordinate is ${k*x}, so it becomes the second.`,"Enter a signed number"));
  }
  transform("identity",truth("Applying the 2-by-2 identity matrix twice to a displacement returns the original displacement.",true,"Both applications copy both coordinates.","Each row selects the matching coordinate.","The identity has ones on its diagonal and zeros elsewhere."));
  transform("translate",choice("A display rule adds 5 to each coordinate even at input [0,0]. Which description fits?",2,[
    ["Pure matrix multiplication on the two input coordinates.","That maps zero to zero."],["A linear part plus an offset.","The offset accounts for the image of zero."],["A swap of the two axes.","A swap still fixes zero."]
  ],"Check the image of the origin before calling a map linear."));
  transform("order",choice("An engineer applies S first and then P to a column vector v. What product can be precomputed?",1,[
    ["P @ S","The rightmost factor acts on v first."],["S @ P","This applies P first."],["P + S","This adds the outputs of separate maps."]
  ],"Test with a stretch and a swap on a point with unequal coordinates.",debug));
  transform("calibration",choice("A camera team precomputes two coordinate transforms into one matrix. Which validation is most informative before release?",3,[
    ["Verify that the result has four entries.","That only checks storage size."],["Test the zero vector only.","Every linear composition fixes zero."],["Compare the two-step and composed results on each basis vector in order.","A linear map’s columns are its images of the basis vectors."]
  ],"A basis test verifies both transformation order and axis mapping for a linear map.",design));
  for(const [i,[days,requests,types,services]] of [[2,3,2,4],[4,1,3,2],[1,5,4,3],[3,2,5,1]].entries()){
    tensor("batch-"+i,number(`A stack has ${days} days, ${requests} requests per day and ${types} counts per request. Each request receives one estimate for each of ${services} services. How many scalar estimates does the output contain?`,days*requests*services,`Multiply days × requests × services. The matched type axis has already been summed.`));
  }
  tensor("day",choice("A result has axes [day, request, service]. How can a plot select all request estimates in East (service 0) on the second day?",2,[
    ["scores[0, :, 1]","This chooses day one and the second service."],["scores[1, :, 0]","Index 1 selects the second day and the colon keeps the request axis."],["scores[:, 1, 0]","This follows one request across days."]
  ],"Fix the day and service axes and retain the request axis."));
  tensor("singleton",truth("For a one-dimensional NumPy array of shape (3,), reading .T automatically gives shape (3,1).",false,"Transposing reverses existing axes and there is only one.","An explicit singleton axis makes a column grid.","Inspect ndim and shape before multiplication."));
  tensor("reshape",choice("A developer exchanges the names of day and request and uses reshape on an old array. What should be checked against the original?",1,[
    ["Several named cells, including positions where day and request differ.","Reshape can preserve flat order while assigning wrong labels."],["Only the total number of entries.","Reshaping preserves that count."],["Only the global sum.","Permutations preserve the global sum."]
  ],"Swap the axes explicitly if the task is to transpose them.",debug));
  tensor("mix",choice("All batches use the same type-by-service cost matrix in a prototype. Next month each day has its own costs. Which reference check guards against using one table for every day?",3,[
    ["Use two identical cost tables in the test.","Reusing one table then looks correct."],["Only inspect the output shape.","Both implementations can produce the same shape."],["Use different rates on two days and compare with an independent per-day calculation.","The selected cost matrix must correspond to the same day as each request."]
  ],"Include a repeated request whose expected costs differ across days.",design));
}
