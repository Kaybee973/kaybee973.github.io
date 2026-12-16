export const lesson = {
  id:"math-matrices", title:"Matrices, Tensors and Linear Transformations",
  prerequisites:["Trace a dot product from 4.2 and the query-by-document result in 4.3.", "Inspect a NumPy array’s shape and its units before applying arithmetic."],
  objectives:["Label each axis and predict an output shape before multiplying.", "Compute a matrix-vector and a matrix-matrix product by matching rows to columns.", "Apply identity, axis swap and scaling transforms to a point and check the order of composition.", "Diagnose an incorrect transpose, a broadcast and integer overflow in a batch calculation."],
  html:`
<h2 id="matrix-shape">Name what a row and a column describe</h2>
<p>You need a time estimate for three requests under two possible services. Each request runs two types of operation, reset and review. A <strong>matrix</strong> is a rectangular grid of numbers. Place requests in rows and operation types in columns. Each cell counts how many calls of that type the request makes. The <strong>shape</strong> lists the size of each axis in order. This grid has three rows and two columns, written (3, 2). Six entries alone cannot tell you which axis lists requests.</p>
<table><caption>Operation counts X</caption><thead><tr><th>Request</th><th>Reset calls</th><th>Review calls</th></tr></thead><tbody><tr><td>A</td><td>3</td><td>1</td></tr><tr><td>B</td><td>0</td><td>4</td></tr><tr><td>C</td><td>2</td><td>2</td></tr></tbody></table>
<table><caption>Costs W in milliseconds per call</caption><thead><tr><th>Service</th><th>Reset</th><th>Review</th></tr></thead><tbody><tr><td>East</td><td>2</td><td>5</td></tr><tr><td>West</td><td>1</td><td>3</td></tr></tbody></table>
<p>With Python’s zero-based indices, X[1][0] means “row B, reset” and equals zero. W[1][0] is 1 ms per reset in West. The matching indices in those two expressions describe different row axes. A row missing its review count would make a ragged list. Reject it under this contract. Assigning zero would claim a measured count. We assume independent fixed costs and sequential execution. If calls overlap, the sum estimates aggregate work and can exceed elapsed latency.</p>
<h2 id="matrix-vector">Score one request under both services</h2>
<p>Imagine writing request A as a column with coordinates 3 and 1. Multiplying W by this column asks each service for its estimate. Pair the East row [2, 5] with A. Multiply corresponding entries and add: 2 × 3 + 5 × 1 = 6 + 5 = 11 ms. For West, 1 × 3 + 3 × 1 = 3 + 3 = 6 ms. Stack the two answers in service order to get the column [11, 6]. The shared axis counts operation types. The output has one coordinate per service.</p>
<figure><pre>               A
            [  3  ] reset calls
            [  1  ] review calls
East [2 5]    → 11 ms
West [1 3]    →  6 ms</pre><figcaption>Slide one service row beside the fixed request column and calculate one dot product at a time.</figcaption></figure>
<p>Use the column [1, 0] as a diagnostic. A single reset yields [2, 1], exactly the first column of W. A single review [0, 1] yields [5, 3], the second column. Multiplying [3, 1] is therefore also three copies of [2, 1] plus one copy of [5, 3]. The two descriptions agree because multiplication distributes across addition. Unit inputs can reveal an axis swap even when the program runs successfully.</p>
<h2 id="matrix-batch">Score all three requests at once</h2>
<p>For X to multiply a cost table on its right, the right-hand table needs one <em>row</em> per operation type. Our stored W has one <em>column</em> per type. The <strong>transpose</strong> exchanges rows and columns. W transposed, written Wᵀ, has rows [2, 1] for reset and [5, 3] for review. The numbers are the same, but the entries needed for East now occupy its first column. In NumPy <code>W.T</code> represents this operation for a two-dimensional W.</p>
<pre><code>X               W transposed      X @ W.T
[3 1]           [2 1]             [11  6]
[0 4]     ×     [5 3]        =    [20 12]
[2 2]                             [14  8]
request × type  type × service    request × service</code></pre>
<p>Trace the last row to check every operation. For East, 2 × 2 + 2 × 5 = 4 + 10 = 14. For West, 2 × 1 + 2 × 3 = 2 + 6 = 8. For B, both results depend only on reviews, giving 4 × 5 = 20 and 4 × 3 = 12. The two inner dimensions match and identify the same type axis. The outer dimensions remain, so (3, 2) times (2, 2) gives (3, 2). In general, for an m-by-k left grid and k-by-n right grid, each of m × n outputs sums k products. Arithmetic work grows with m × k × n.</p>
<p>Download <a href="./examples/phase-04/matrices.py" download>matrices.py</a> and <a href="./examples/phase-04/test_matrices.py" download>test_matrices.py</a>. Start with one scalar accumulator per output. This loop computes row A.</p>
<pre><code>from matrices import COUNTS, COSTS, transpose, matmul, batch_cost, numpy_cost
right = transpose(COSTS)
output = []
for column_index in range(2):
    total = 0
    for type_index in range(2):
        total += COUNTS[0][type_index] * right[type_index][column_index]
    output.append(total)
print(output)  # [11, 6]</code></pre>
<p>In <code>matmul</code> we prepare each right-hand column once. For every left row the inner expression sums matching products and the surrounding list records the answer under the correct column. Python integers grow to hold their results. The NumPy path converts to fixed-width signed integers and uses <code>@</code> for matrix multiplication. Its safety bound uses the number of products times the largest possible product in the grids. This conservative bound can reject a safe sparse case. That is preferable here to silently wrapping a large result. <code>*</code> on NumPy arrays multiplies element by element with broadcasting when possible. That operation never implicitly sums the matched type axis.</p>
<p>Remove the transpose in a local copy. Because W is square, the result still has the expected shape. The first result becomes 3 × 2 + 1 × 1 = 7 and the next becomes 3 × 5 + 1 × 3 = 18. Comparing only shape lets the error through. An off-diagonal sentinel or both unit test inputs above distinguish the two orientations.</p>
<h2 id="matrix-transform">What the columns say about a transformation</h2>
<p>A matrix describes a <strong>linear transformation</strong> on column vectors. It respects addition and scalar multiplication. To see why, multiplying a row into the sum of two vectors lets you distribute each coordinate multiplication over that sum. The resulting two sums are exactly the separate row outputs. Zero maps to zero. A fixed setup charge added to every result would also charge the zero vector. Model that separately as an offset, giving an <strong>affine</strong> rule.</p>
<p>The identity matrix has ones on the diagonal and zeros elsewhere. Applied to [3, 4], its rows compute 1 × 3 + 0 × 4 = 3 and 0 × 3 + 1 × 4 = 4. A diagonal matrix S with rows [2, 0] and [0, 1] stretches the first axis by two, giving [6, 4]. A permutation matrix P with rows [0, 1] and [1, 0] exchanges the axes. Applying S and then P gives [4, 6]. Applying P and then S gives [8, 3]. Matrix multiplication generally depends on order, even when both orders fit.</p>
<pre><code>from matrices import transform, matmul
S = [[2, 0], [0, 1]]
P = [[0, 1], [1, 0]]
print(matmul(P, S))                     # [[0, 1], [2, 0]]
print(transform(matmul(P, S), [3, 4]))   # [4, 6]</code></pre>
<p>Read P × S × v from right to left when applying to a column v. Precomputing P × S can save repeated work for many inputs. Verify a point with unequal coordinates before changing the order in code. With our row-oriented request batch, applying the same column transformation to each input row requires putting its transpose on the right.</p>
<h2 id="matrix-tensor">Add a day axis without mixing requests</h2>
<p>In array programming a <strong>tensor</strong> is an array with a specified list of axes. A scalar has no axes, a vector has one and a matrix has two. Here, stack two days of (3, 2) request counts to get shape (2, 3, 2) with axes day, request and type. In the following example the first day uses our original counts. The second has a reset-only request, a review-only request and one of each.</p>
<pre><code>import numpy as np
from matrices import COUNTS, COSTS
days = np.array([COUNTS, [[1, 0], [0, 1], [1, 1]]])
scores = days @ np.array(COSTS).T
print(scores.shape)       # (2, 3, 2)
print(scores[1].tolist()) # [[2, 1], [5, 3], [7, 4]]</code></pre>
<p>NumPy applies the matrix product on the last two axes, reusing the same two-dimensional cost table for both days. Entry scores[1, 2, 1] is day two, third request, West. One reset and one review cost 1 + 3 = 4 ms. The shape is numerically identical to the input because there are two services and two types. Its final axis now indexes services. Keep names and fixture expectations alongside sizes.</p>
<p>Rearranging axes is different from reshaping the same flat entries. A reshape alone cannot in general exchange the meanings of day and request. For a tensor, <code>.T</code> reverses every axis. Use explicit axis indices when you intend to swap just two. A row-shaped batch of one has shape (1, k). A plain vector has shape (k,), so transposing that vector leaves its shape unchanged. Inspect <code>ndim</code> and <code>shape</code> before diagnosing an unexpected broadcast. See the <a href="?lesson=python-numpy">NumPy exercises</a>.</p>
<h3>Practice and checks</h3><ol><li>Replace the cost table by [[2, 5], [1, 3], [4, 2]]. Predict the shape and all three estimates for request B.</li><li>Change only the review cost in West from 3 to 4. Predict which output column changes and by how much in each row.</li><li>A plotting routine flattened both days and now labels the first three costs as three different requests. Identify the missing axis in that interpretation and repair the selection.</li></ol>
<details><summary>Compare the predictions</summary><p>The result is three requests by three services. B requests four reviews so the row is [20, 12, 8]. Increasing one review cost by one changes only West by the corresponding review count, giving column increments [1, 4, 2]. On day one, flattening the score grid begins with 11 and 6, both for request A. Select one day and one service, for example scores[0, :, 0], to plot the three East request costs [11, 20, 14].</p></details>
<p>Run <code>python matrices.py</code> and <code>python -m unittest -v test_matrices</code>. Review by labelling each axis, checking the shared unit, tracing one cell, then testing a unit input and a nonsymmetric fixture. Compare batched computation with one independent calculation per day.</p>
`};
