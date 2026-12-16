export function addItems({ concept, number, choice, truth }) {
  const signed = concept("algebra-signed", "Signed arithmetic and error direction",
    "A reservation of 8 ms compared with a measurement of 11 ms has signed error 8 − 11 = −3 ms. The worker used three milliseconds more than reserved.");
  const ratios = concept("algebra-ratios", "Rates, denominators and units",
    "For 12 requests over 60 ms, divide 12 by 0.060 seconds to get 200 requests per second. Pool counts and elapsed times over the same interval.");
  const fn = concept("algebra-functions", "Functions, budgets and the measured domain",
    "For 5 + 3n ≤ 16, subtract 5 and divide by 3 to get n ≤ 11/3. Counts are whole, so check n = 3 and n = 4. They need 14 and 17 ms.");
  const roots = concept("algebra-roots", "Powers, roots and error scale",
    "For errors −2 and 4, square to get 4 and 16. Their mean is 10 ms². The RMSE is √10 ≈ 3.16 ms.");
  const growth = concept("algebra-growth", "Exponents, logarithms and capacity",
    "Three doublings change 5 jobs per minute to 10, 20 and then 40. A target of 41 needs a fourth doubling. Check the capacity on both sides.");
  const design = {difficulty:"advanced",scenarioType:"design"};
  signed("clock",choice("Measured errors change sign after a logger update. The prediction service is unchanged. Which checks could establish whether the recorded change is real? Select all that apply.",[1,3],[
    ["Recompute errors on the same rows from raw start and end times.","Reconstruction tests the recorded subtraction."],
    ["Discard all negative errors before recomputing.","This hides one direction of error."],
    ["Check the unit and sign convention used before and after the update.","Both affect the comparison."]
  ],"Pair the same batch IDs and recompute both versions on one convention.",design));
  ratios("pooled",choice("One shift runs twice as long as another. Which weighting of the shift throughputs recovers total requests divided by total elapsed time?",2,[
    ["Give the shifts equal weight.","The durations differ."],["Weight by each shift’s share of the total time.","Multiplying throughput by time recovers each count."],["Weight by each shift’s maximum batch size.","This does not recover the elapsed denominator."]
  ],"Multiply each rate by its elapsed time, add the resulting counts and divide by total time.",design));
  fn("regime",choice("For counts above four a second worker starts, adding setup time and changing the per-request cost. Which timing model would let a reviewer inspect this change?",1,[
    ["Fit and check a rule on each side of the switch, including counts four and five.","This exposes the boundary and the two observed rates."],["Use only count zero and extrapolate its timing.","One point supplies no slope."],["Round all counts to four.","That removes the boundary of interest."]
  ],"Compare errors around the switch and farther away under the same worker policy.",design));
  roots("combine",choice("A dashboard stores RMSE and batch count for each window. Which calculation recovers RMSE across all batches?",3,[
    ["Average the window RMSE values.","A square root before pooling changes the result."],["Add the two squared RMSE values and take the root.","This omits the relative numbers of observations."],["Square each RMSE, weight by batch count, divide the sum by total count, then take the root.","Each count times the squared RMSE recovers a window’s sum of squares."]
  ],"Reconstruct squared errors before applying the final root. Use compatible units across windows.",design));
  growth("load",choice("Observed pool throughput rises from 9 to 18 to 27 as the worker count doubles twice. Which conclusion follows?",2,[
    ["A logarithm guarantees the next capacity is 54.","A transformation cannot establish a growth law."],["The second step gained a factor of 1.5. Test the actual bottleneck before predicting the next capacity.","Divide 27 by 18 and compare with the assumed factor two."],["The first step gained less than a factor of two.","18 divided by 9 is two."]
  ],"Inspect per-worker utilization and shared limits at each measured capacity.",design));
  for (const [i, [base, rate, count, observed]] of [[5,3,4,19],[8,2,5,15],[4,7,3,25],[9,5,2,26]].entries()) {
    const prediction = base + rate * count;
    signed("reservation-" + i, number(`A batch has ${count} requests. Reserve ${base} ms once plus ${rate} ms per request. The timer reports ${observed} ms. Find prediction minus observation.`,
      prediction - observed, `Processing takes ${rate} × ${count} ms under the rule. The reservation is ${prediction} ms, so the signed error is ${prediction} − ${observed} = ${prediction-observed} ms.`, "Enter signed milliseconds"));
  }
  signed("direction", choice("The error trace reads −7 ms for prediction minus observation. Which entry belongs in the incident report?", 2, [
    ["The worker finished 7 ms early.", "That would give a positive difference."],
    ["The measured duration exceeded the reservation by 7 ms.", "Adding 7 to the prediction recovers the observation."],
    ["The elapsed duration was negative.", "A difference can be negative with two positive durations."]
  ], "Inspect the subtraction order before interpreting its sign."));
  signed("precedence", choice("A notebook prints −9 for the expression -3**2. Which edit computes the squared error when the observed signed error is −3?", 1, [
    ["(-3)**2", "The negative value is the base of the power."],["-(3*3)", "Negation still happens after multiplication."],["(-3)*3", "Only one factor has the error's sign."]
  ], "Use the same signed value for both factors.", { scenarioType:"debugging" }));
  signed("reverse", truth("Two teams use opposite subtraction orders on the same paired timings. Both teams can obtain the same mean squared error.", true, "Squaring either sign gives the same value.", "Reversing the sign changes the signed mean but preserves the squares.", "For a difference of 5 or −5, both squares are 25."));
  signed("handoff", choice("A release report combines old errors recorded as actual minus forecast with new errors recorded as forecast minus actual. What would support a valid bias comparison?", 3, [
    ["Take the absolute value of all errors.", "This loses the direction required for bias."],["Sort by error before taking each mean.", "Sorting leaves the conflicting sign conventions intact."],["Recover each convention and express matched rows in the same order and unit.", "Then a given direction has one meaning across releases."]
  ], "Verify one early and one late batch by subtracting the two raw timings.", {difficulty:"professional",scenarioType:"design"}));
  for (const [i,[a,b,t,u]] of [[3,9,30,70],[2,6,10,30],[9,3,80,70],[4,11,40,60]].entries()) {
    const answer = 1000*(a+b)/(t+u);
    ratios("throughput-"+i,number(`A single busy worker completes ${a} requests in ${t} ms and then ${b} requests in ${u} ms, with no gap. What is the observed throughput over both batches?`,answer,`Divide ${a+b} requests by (${t} + ${u})/1000 seconds to obtain ${answer} requests/s.`,"Enter requests per second"));
  }
  ratios("zero",choice("Both prediction and observation are zero. The report divides their difference by the observation. Which entry preserves the meaning?",3,[
    ["100%", "A zero denominator gives no basis for a percentage."],["0%", "A zero absolute difference exists but the relative calculation divides by zero."],["Undefined relative error, absolute difference zero", "This records both pieces of information."]
  ],"State the denominator and how many rows lack a defined rate.", {difficulty:"advanced",scenarioType:"troubleshooting"}));
  ratios("units",choice("A monitor multiplies milliseconds per request by requests. Which quantity does that product estimate?",1,[
    ["Processing milliseconds","The request units cancel."],["Requests per second","A throughput uses counts divided by time."],["Milliseconds squared","Only one factor carries time."]
  ],"For 5 ms/request and 7 requests, the product is 35 ms."));
  ratios("percentage",number("A 50 ms reservation ran for 40 ms. By what percentage of the measured duration did the reservation exceed the observation?",25,"Divide the excess 10 by the observed 40, then multiply 0.25 by 100.","Enter percent"));
  ratios("overlap",choice("Two workers each process 6 requests during the very same 40 ms interval. How should a team measure service throughput during that interval?",2,[
    ["Divide 12 by 0.080 seconds.","This denominator measures combined worker time."],["Divide 12 by 0.040 seconds.","The elapsed service interval is 40 ms."],["Divide 6 by 0.040 seconds.","This describes only one worker."]
  ],"Choose elapsed service time for fleet throughput. Worker time answers a different capacity question.",{difficulty:"professional",scenarioType:"design"}));
  for (const [i,[base,rate,budget]] of [[4,3,15],[5,4,25],[8,6,13],[3,5,41]].entries()) {
    const n=Math.floor((budget-base)/rate);
    fn("budget-"+i,number(`An estimate of ${base} + ${rate}n ms applies to whole counts n from 0 through 8. What is the largest count whose estimate fits a ${budget} ms reservation?`,n,`Subtract ${base} ms, divide by ${rate} ms/request and round down. Count ${n} fits at ${base+rate*n} ms. The next count would take ${base+rate*(n+1)} ms.`,"Enter whole requests"));
  }
  fn("intercept", choice("The measured rule T(n) = 5 + 2n ms applies at n = 0. What observation would challenge its intercept?",2,[
    ["Four requests take 13 ms.","This agrees with the rule."],["The empty batch consistently takes 12 ms.","The rule assigns 5 ms at zero."],["Adding one request adds two ms.","This agrees with the slope."]
  ],"Evaluate the function at zero to isolate its intercept."));
  fn("slope",number("On a straight timing graph, 2 requests take 9 ms and 6 take 19 ms. Find the slope.",2.5,"Change in time is 10 ms over 4 additional requests, or 2.5 ms per request.","Enter ms per request"));
  fn("small",truth("A worker with a fixed 9 ms setup can fit a zero-request batch inside an 8 ms budget under the same timing rule.",false,"A zero count still incurs the setup.","Nine milliseconds exceeds the budget even at count zero.","Check the intercept before rounding a calculated count."));
  fn("domain",choice("A planner wants to guarantee a deadline for 80 requests using a line fitted on counts 0–8. What evidence should precede that commitment?",1,[
    ["Measure the larger counts and variability under the intended load.","The operating range and tail behaviour both matter."],["Compute the line with more decimal places.","More precision cannot validate extrapolation."],["Check only the intercept at zero.","This cannot reveal saturation at larger counts."]
  ],"Use measurements near the proposed load and compare deadline misses as well as average latency.",{difficulty:"professional",scenarioType:"design"}));
  for(const [i,[a,b]] of [[-3,4],[0,6],[-5,-5],[2,7]].entries()){
    const value=Math.sqrt((a*a+b*b)/2);
    roots("rms-"+i,{...number(`Two paired timing errors are ${a} and ${b} ms. What is their root mean squared error? Round to two decimal places.`,value,`Their squares sum to ${a*a+b*b} ms². Divide by two before taking the square root to obtain approximately ${value.toFixed(2)} ms.`,"Enter milliseconds to two decimal places"),tolerance:0.005,difficulty:i<2?"beginner":"intermediate"});
  }
  roots("product",number("Two vector lengths are √12 and √3 in the same coordinate system. What numerical denominator results from multiplying the lengths?",6,"Multiply the radicands to get 36, then take the principal root, 6."));
  roots("units",choice("A loss chart averages squared residuals measured from times in seconds. What unit belongs on the mean squared error axis?",3,[
    ["Seconds","Taking the root would return to seconds."],["Requests per second","The computation never counts requests per second."],["Seconds squared","Squaring a duration squares its unit. Averaging keeps that unit."]
  ],"Check every operation against the original unit."));
  roots("cancellation",truth("If signed timing errors sum to zero, their RMSE must also be zero.",false,"Opposite errors can cancel before squaring.","Errors of −2 and +2 have RMS 2.","Every squared error must vanish for the RMSE to vanish."));
  roots("shape",choice("An array subtraction on 100 matched time pairs returns shape (100,100), and the final mean is a scalar. What should a reviewer do?",1,[
    ["Check both input axes and align each prediction with its own observation before recomputing.","The square array can contain comparisons between different batches."],["Accept because the mean has scalar shape.","A final reduction can hide a wrong pairing."],["Divide the mean by 100.","Scaling cannot recover the intended pairs."]
  ],"Check a small fixture with distinct outcomes and known pairs.",{difficulty:"professional",scenarioType:"debugging"}));
  for(const [i,[base,target]] of [[6,48],[6,49],[10,9],[7,70]].entries()){
    let capacity=base,k=0; while(capacity<target){capacity*=2;k++;}
    growth("double-"+i,number(`A worker pool starts at ${base} jobs/min and doubles each step. How many whole additional steps first meet or exceed ${target} jobs/min?`,k,`Starting at ${base}, after ${k} steps the capacity is ${capacity} jobs/min.`));
  }
  growth("inverse",number("A measured capacity grew from 5 to 160 requests per second through exact doublings. What is log base 2 of the capacity ratio?",5,"The ratio is 160/5 = 32. Five factors of two multiply to 32."));
  growth("axis",choice("Points at 10, 20 and 40 jobs/min appear equally far apart on a log₂ vertical axis. What does equal spacing mean here?",2,[
    ["Equal additions of ten jobs/min.","The additions are ten and twenty."],["Equal ratios of two.","Each step increases log₂ capacity by one."],["Equal time to process every job.","The plot describes capacity, not individual times."]
  ],"Compare successive quotients as well as differences."));
  growth("rounding",truth("For a target just above a power of two, rounding the required number of doublings to the nearest integer always covers the target.",false,"The nearest integer may round down.","A target of 17 from 1 exceeds the capacity after four steps.","Check capacity at the candidate step and the previous step."));
  growth("precision",choice("An integer quota service receives target 2**60 + 1 and start 1. Its float logarithm reports exactly 60. How should it decide whether 60 steps cover the target?",3,[
    ["Trust the printed logarithm.","The low-order unit may disappear in a float."],["Always allocate one further step for every target.","This overallocates exact powers of two."],["Compare the exact integer capacity at step 60 to the original integer target.","The integer comparison reveals a shortage of one."]
  ],"Check the original boundary before committing a resource decision.",{difficulty:"professional",scenarioType:"design"}));
}
