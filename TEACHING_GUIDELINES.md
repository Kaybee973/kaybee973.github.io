# Teaching guidelines

## Goal and audience

Teach professional AI engineering. The learner has backend and Go experience and is developing Python, maths, statistics and machine learning skills. Build towards independent system design, implementation, evaluation, deployment and troubleshooting. Use plain English, define terms when first introduced and explain how new ideas depend on previous ones. Introduce an analogy when it helps and describe where it stops applying.

Follow the 17-phase sequence in [REDESIGN_PLAN.md](REDESIGN_PLAN.md). Break fields into lessons with concrete objectives and connected topics. Introduce frameworks after the relevant concepts and foundations. Develop depth before breadth.

## Lesson structure

1. **Learning objectives** identify what a learner should explain, calculate, implement or diagnose.
2. **Prerequisite knowledge** revises the minimum prior knowledge and links to earlier lessons.
3. **Problem introduction** gives a realistic situation and the consequences of getting it wrong.
4. **Conceptual explanation** explains what the idea is, why it exists, the problem it solves, how it relates to earlier ideas, advantages, limitations and when it is a poor fit.
5. **Internal mechanisms** trace the data and intermediate state step by step. Describe relevant invariants, performance costs and failure modes.
6. **Visual explanations** use labelled diagrams, tables and interactive demonstrations where they help the learner test a prediction. Provide a text equivalent and an accessible way to operate controls.
7. **Manual worked examples** show all intermediate operations and interpret the result in the motivating scenario.
8. **Implementation from scratch** uses basic Python where appropriate. State inputs, outputs, edge cases and errors.
9. **Professional implementation** shows an equivalent library or framework implementation. Explain semantics and important differences. Introduce NumPy, Pandas, Scikit-learn, PyTorch and Transformers in context.
10. **Code walkthrough** explains meaningful lines, variable shapes, parameters, outputs, design decisions, time and space complexity, and debugging.
11. **Real-world applications** connect to production decisions, measurement, operational failures and trade-offs.
12. **Common misconceptions** use realistic examples and explain how to spot and correct each mistake.
13. **Summary and revision sheet** provides a concise post-lesson reference.
14. **Exercises and assessments** progress from worked practice to unseen scenarios, implementation, tests and decision-making.

A lesson can organise this material into subsections. Every substantial lesson should satisfy all 14 objectives. Explain an omission when it would be misleading to force a mathematical or coding example into a topic.

## Mathematics and Python

For each new formula, name every symbol and operation. Show intermediate results, units or scales where meaningful, and explain what the final value can and cannot support. Include graded practice. For cosine similarity, teach coordinates, dot products, magnitudes, square roots and division before combining them. Apply the same method to linear algebra, probability, statistics, gradient descent, cross-entropy, softmax, attention, loss functions and evaluation metrics.

Explain an algorithm before implementing it. Show a small working version, identify the expensive operations and compare to a professional implementation. Check normal inputs, boundaries and invalid inputs. Include executable examples, unit tests, expected results and at least one debugging exercise for an implementation lesson. Clearly label teaching simplifications and any production assumptions.

## Assessment standards

- Use engineering scenarios, data, code, calculations or design decisions for at least 80% of scored items. Use applied true-or-false and plausible distractors that reflect real mistakes. Mix single answer, multiple answer, numeric, code interpretation, debugging, system design and troubleshooting where appropriate.
- Increase difficulty from beginner through intermediate and advanced to professional. Assess learned prerequisites. Give multiple-answer, units, rounding and tolerance instructions where needed. Define rubrics and sample responses for designs with more than one defensible answer.
- Present prompts without answer feedback during the assessment. After submission, show score and percentage, learner and expected answers, explanations and every distractor's reasoning. Show mathematical steps, revision links and targeted fresh practice for weak concepts.
- Assign every scored item to the concepts it actually measures. Independently verify each answer, rationale and calculation. Trace code items using their stated inputs. Check ambiguous wording and boundary cases. Verify worked examples with code or independent arithmetic.
- Retain attempt history with item and concept evidence. Never reuse an identical question on a retake in the same question set. If the available bank is exhausted, explain that and stop offering identical items. Include cumulative revision assessments using earlier and current lessons as each phase grows.
- Treat lesson reading, lesson completion, an assessment attempt, the need for revision and demonstrated mastery as separate signals. State the mastery rule and use assessment evidence appropriate for the scope.

## Editorial review

Use primary documentation, research papers and reliable educational references. Link to sources near the claims they support. Check library behavior against the documented version when it affects an example. Verify independently that the examples run, their outputs agree with the text, and the interactive controls reinforce an idea that the learner can explain or predict. Keep summary text concise and invest the space in mechanisms, practice and realistic decisions.
