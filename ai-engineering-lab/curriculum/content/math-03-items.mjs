export function addItems({concept, number, choice, truth}) {
  const unit=concept("similarity-unit","Normalising compatible embeddings","The vector [−6,8] has length 10, so its unit vector is [−0.6,0.8]. Compare named axes and encoder versions before applying this operation.");
  const cos=concept("similarity-cosine","Computing cosine from both magnitudes","For [1,0] and [3,4] the numerator is 3 and the denominator is 1 × 5. Their ratio is 0.6.");
  const metrics=concept("similarity-metrics","Ranking by inner product, angle and distance","On unit vectors, a cosine of 0.5 yields squared Euclidean distance 2 − 2 × 0.5 = 1. Sort that distance upward.");
  const impl=concept("similarity-implementation","Exact manual and library ranking","Two queries and five documents produce a 2 by 5 score array. Keep the document IDs aligned with the five columns as you rank each row.");
  const search=concept("similarity-retrieval","Diagnosing evidence retrieval","Trace eligible IDs, exact scores, deployed candidates and text lookup separately. A missing eligible chunk cannot be recovered by resorting the same candidates.");
  const advanced={difficulty:"advanced",scenarioType:"debugging"};
  const pro={difficulty:"professional",scenarioType:"design"};
  for(const [i,[x,y,k]] of [[3,4,2],[-5,12,3],[0,-7,4],[8,6,2]].entries()){
    const length=Math.hypot(x,y)*k;
    unit("length-"+i,number(`A document [${x}, ${y}] is multiplied by positive ${k} before normalisation. Which length should divide its new coordinates?`,length,`The initial length is √(${x*x} + ${y*y}) = ${Math.hypot(x,y)}. Positive scaling multiplies that length by ${k}.`));
  }
  unit("schema",choice("A query encoder and a document encoder both output 768 coordinates. Which fact supports comparing their directions?",2,[
    ["Both outputs fit the same array shape.","This establishes dimension alone."],["Their documented training and preprocessing place query and document in a compatible space.","Coordinate correspondence requires that contract."],["Both arrays contain negative values.","Signs alone say nothing about axis compatibility."]
  ],"Test known relevant pairs in the intended encoding mode."));
  unit("row",choice("A notebook divides each document by the length of the whole document matrix. What should an engineer inspect?",1,[
    ["Each row’s length after division.","One divisor for the entire matrix usually leaves different row lengths."],["Only the number of documents.","The count stays the same under either division."],["Only the signs of coordinates.","Positive divisors preserve signs."]
  ],"Check each nonzero row independently for unit length.",advanced));
  unit("opposite",truth("Multiplying both coordinates of one nonzero document by −3 before normalising preserves its original direction.",false,"Negative scaling flips both coordinates.","The new unit vector is the negative of the original.","Trace [1,0] to [−3,0] and then [−1,0]."));
  unit("migration",choice("A new encoder has the same dimension as the previous one. What supports a safe index switch?",3,[
    ["Keep all old document vectors and switch queries immediately.","The two generations may occupy incompatible spaces."],["Normalise the old document rows again.","A norm cannot convert one learned basis to another."],["Build a compatible collection, compare labelled retrieval and switch the encoder/index pair together.","This tests relevance and avoids mixed versions."]
  ],"Keep the tested pair identifiable during rollback.",pro));
  for(const [i,[x,y,a,b]] of [[1,2,2,2],[3,4,4,-3],[-1,0,3,4],[2,2,-3,-3]].entries()){
    const top=x*a+y*b;
    cos("ratio-"+i,{...number(`The query is [${x}, ${y}] and the document is [${a}, ${b}]. Calculate cosine similarity to three decimal places.`,top/(Math.hypot(x,y)*Math.hypot(a,b)),`The signed dot is ${top}. Divide by √${x*x+y*y} × √${a*a+b*b}.`,"Enter a signed score to three decimal places"),tolerance:0.0005,difficulty:i<2?"beginner":"intermediate"});
  }
  cos("roots",number("The two squared lengths are 18 and 8. What denominator should divide their dot product?",12,"Multiply the roots: √18 × √8 = √144 = 12."));
  cos("zero",choice("A scoring job obtains numerator 0 and denominator 0 for a query-document pair. How should this fixture be classified under the lesson’s contract?",3,[
    ["Exactly perpendicular.","That requires two nonzero directions."],["Identical directions.","The ratio cannot establish a direction here."],["Invalid directional comparison.","At least one vector has length zero."]
  ],"Trace whether the zero first appeared during encoding, quantisation or loading."));
  cos("range",choice("A hand implementation returns cosine 1.9 for ordinary finite vectors. What should the reviewer do first?",2,[
    ["Clamp to 1 and approve the output.","This would hide a substantial calculation error."],["Recompute the signed dot and both separate lengths on that pair.","A large bound violation calls for retracing the formula."],["Increase the retrieval threshold to 2.","That does not correct the score."]
  ],"Check precedence, axes and whether either length was omitted.",advanced));
  cos("negative",truth("For compatible nonzero vectors a cosine of −0.5 can be mathematically correct.",true,"An obtuse angle gives a negative projection.","Cosine ranges from −1 to 1.","Interpreting semantic relevance still requires evidence for the task."));
  for(const [i,s] of [0.75,0,-0.5,1].entries()){
    metrics("squared-"+i,{...number(`For two unit vectors cosine is ${s}. What is their squared Euclidean distance?`,2-2*s,`Expand the square: 1 + 1 − 2 × (${s}) = ${2-2*s}.`,"Enter squared distance"),difficulty:i%2?"intermediate":"beginner"});
  }
  metrics("raw",choice("For query [1,0], document A is [0.8,0.6] and B is [3,4]. Which wins by raw dot and which by cosine?",2,[
    ["A wins both.","Raw dot is 0.8 for A and 3 for B."],["B wins raw dot and A wins cosine.","Cosines are 0.8 and 3/5 = 0.6."],["B wins both.","Its larger magnitude raises the raw dot."]
  ],"Compute lengths before assuming a score ordering.",advanced));
  metrics("operator",number("A search operator returns 1 minus cosine. A result has distance 0.27. What is its cosine similarity?",0.73,"Solve 0.27 = 1 − score to obtain 0.73.","Enter the similarity"));
  metrics("distance",truth("If all query and document rows have length one, sorting by increasing squared Euclidean distance preserves descending cosine order in exact arithmetic.",true,"Squared distance equals 2 − 2 times cosine.","This relationship holds on unit vectors.","A consistent tie rule is needed when scores agree."));
  metrics("training",choice("The encoder was trained with a raw inner-product objective. What evidence would support replacing its scorer with cosine?",1,[
    ["Compare both scorers on representative labelled queries and inspect magnitude effects.","Normalisation can discard a signal used by the learned scorer."],["Check that all outputs have the same dimension.","Both metrics already accept those vectors."],["Count how many documents have positive norms.","That verifies a precondition but cannot assess relevance."]
  ],"Examine decisions on the same eligible corpus with the same labels.",pro));
  for(const [i,[queries,docs,features]] of [[2,7,3],[4,6,2],[1,9,4],[5,3,8]].entries()){
    impl("scores-"+i,number(`An exact search scores ${queries} queries against ${docs} documents with ${features} coordinates per vector. How many scalar similarities appear in the pairwise result?`,queries*docs,`One result per pair gives ${queries} × ${docs}. The coordinate count affects arithmetic per score.`));
  }
  impl("axis",choice("The result has shape (1, 3). Which operation gets one score per document for this query?",1,[
    ["Select the first row.","That row contains three values aligned with document rows."],["Select the first column.","This selects one document for each query."],["Average every row.","This loses individual scores."]
  ],"Verify the correspondence with a three-document fixture."));
  impl("ties",choice("Two articles tie exactly and ingest order changes between rebuilds. Which ordering rule is reproducible?",3,[
    ["Use position in the latest file.","That position changes with ingestion order."],["Drop every tied article.","This loses candidates."],["Sort by full score then by stable unique article ID.","The secondary key is independent of ingest order."]
  ],"Keep full precision for ranking and round presentation separately.",advanced));
  impl("small",truth("Scaling each nonzero row by its own positive maximum absolute coordinate before computing cosine preserves its exact mathematical direction.",true,"The positive scale cancels during normalisation.","A positive scalar preserves orientation.","The transformation also helps avoid underflow in norm computations."));
  impl("cache",choice("An exact search precomputes unit article vectors. Which event requires checking or rebuilding that cache?",2,[
    ["A user repeats an unchanged query.","The document encodings are unchanged."],["A source chunk or its document encoder changes.","Either can change the vector and its direction."],["The result page changes its font.","Typography does not alter numeric inputs."]
  ],"Track chunk ID, content version and encoding settings with the cached row.",pro));
  search("missing",choice("The only accepted article was removed by an index filter before scoring. Where should debugging start?",2,[
    ["The generator temperature.","The article never reached the generator."],["The filter, eligible corpus and index version.","Check whether the article belongs in this candidate set."],["The final tie breaker.","It only acts on returned candidates."]
  ],"Trace the earliest step where the expected ID disappears.",{difficulty:"beginner"}));
  search("lookup",choice("The scorer returns the correct chunk ID but the text loader supplies another article. What should be inspected first?",3,[
    ["Cosine arithmetic.","The fixture already returned the expected ID."],["The query dimension.","A dimension error does not explain this verified ID-to-text mismatch."],["The ID mapping and collection version used to fetch text.","The failure occurred after ranking."]
  ],"Record the selected ID and the ID attached to the passage actually sent.",{difficulty:"beginner"}));
  search("recall",number("There are five distinct known relevant articles for a query. An exact eligible top ten contains three of them. What fraction of the five did this output retrieve?",0.6,"Three of five is 3/5 = 0.6.","Enter a fraction as a decimal"));
  search("agreement",truth("Matching the exact scorer’s top result on a fixed query proves that result is relevant to a reader.",false,"Agreement tests implementation on the same representation.","Relevance requires independent judgements about the reader’s task.","Inspect labels or evaluate a representative query set."));
  search("shortlist",choice("The exact scorer ranks R first. The approximate search returns candidates A, B and C. Re-scoring them still misses R. What follows?",1,[
    ["Check candidate generation and its filters.","R cannot win a rerank of a set that excludes it."],["Increase the display precision.","Formatting cannot add an ID."],["Reverse the ordering of the three candidates.","No ordering of those IDs includes R."]
  ],"Compare eligible IDs and candidate coverage before reranking.",advanced));
  search("mismatch",choice("The shapes agree but every previously relevant pair scores poorly after restoring a saved index. Which checks address the observed change? Select all that apply.",[1,3],[
    ["Compare query and index encoder versions with the last working pair.","A restore can mix model versions."],["Assume the longest candidate is most relevant.","Length alone cannot validate semantics."],["Replay known queries against exact scores on the restored vectors.","This isolates the encoding and score calculation from approximate search."]
  ],"Record the full collection, preprocessing, and scorer versions.",advanced));
  search("gate",choice("A team wants to publish a new index after its synthetic arithmetic tests pass. What additional comparison bears directly on retrieval quality?",2,[
    ["Use only the synthetic scores again.","They check arithmetic on hand-picked numbers."],["Compare labelled queries under the same filters, inspecting misses by query type.","This measures relevant returns under the intended conditions."],["Count coordinates in the new embeddings.","Dimension does not measure relevance."]
  ],"Include difficult queries and representative languages or products.",pro));
  search("ground",choice("A relevant passage reaches the generator but the answer contradicts that passage. Which evidence best locates the failure?",3,[
    ["Only the largest cosine score.","It cannot show what text the generator received."],["Only the number of indexed articles.","Corpus size does not identify the supplied evidence."],["The actual query, retrieved text and answer claims under the tested prompt.","This enables checking support claim by claim."]
  ],"Verify the evidence the generator actually saw before changing the retrieval metric.",pro));
}
