const PRESETS = [
  { label: "Starting example", values: [3, 4, 3, 4] },
  { label: "Double B", values: [3, 4, 6, 8] },
  { label: "Longer, different direction", values: [3, 4, 0, 15] },
  { label: "Perpendicular", values: [3, 4, 4, -3] },
  { label: "Opposite directions", values: [3, 4, -3, -4] },
  { label: "Zero vector B", values: [3, 4, 0, 0] },
];

const PLOT_SIZE = 400;
const COORDINATE_LIMIT = 16;
const PLOT_STEP = (PLOT_SIZE / 2 - 40) / COORDINATE_LIMIT;
const LABEL_TICKS = [-COORDINATE_LIMIT, -COORDINATE_LIMIT / 2, COORDINATE_LIMIT / 2, COORDINATE_LIMIT];
const ORIGIN = PLOT_SIZE / 2;
const VECTOR_COLORS = { A: "#176445", B: "#394c8a" };

export function calculateVectorSimilarity([ax, ay], [bx, by]) {
  const dot = ax * bx + ay * by;
  const squaredA = ax ** 2 + ay ** 2;
  const squaredB = bx ** 2 + by ** 2;
  const magnitudeA = Math.sqrt(squaredA);
  const magnitudeB = Math.sqrt(squaredB);
  const denominator = magnitudeA * magnitudeB;
  const cosine = denominator === 0
    ? null
    : Math.max(-1, Math.min(1, dot / denominator));
  return { dot, squaredA, squaredB, magnitudeA, magnitudeB, denominator, cosine };
}

function formatNumber(number) {
  return String(Math.round(number * 1000) / 1000).replace("-", "−");
}

function evaluated(number) {
  const rounded = Math.round(number * 1000) / 1000;
  return `${number === rounded ? "=" : "≈"} ${formatNumber(number)}`;
}

function operand(number) {
  const value = formatNumber(number);
  return number < 0 ? `(${value})` : value;
}

function radical(squared, magnitude) {
  return Number.isInteger(magnitude) ? formatNumber(magnitude) : `√${squared}`;
}

function explainSimilarity({ cosine, magnitudeA, magnitudeB }) {
  if (cosine === null) {
    const zeroVectors = magnitudeA === 0 && magnitudeB === 0
      ? "both vectors have"
      : `vector ${magnitudeA === 0 ? "A" : "B"} has`;
    return `Cosine similarity is undefined because ${zeroVectors} zero length.`;
  }
  if (cosine === 0) return "The vectors are perpendicular, forming a 90° angle.";
  if (Math.abs(cosine - 1) < 1e-12) return "The vectors point in the same direction.";
  if (Math.abs(cosine + 1) < 1e-12) return "The vectors point in opposite directions.";
  return cosine > 0
    ? "The angle between the vectors is smaller than 90°."
    : "The angle between the vectors is larger than 90°.";
}

function drawPlot(context, a, b) {
  context.clearRect(0, 0, PLOT_SIZE, PLOT_SIZE);
  context.font = "12px system-ui, sans-serif";
  context.strokeStyle = "#d7e0d7";
  context.lineWidth = 1;
  context.beginPath();
  for (let tick = -COORDINATE_LIMIT; tick <= COORDINATE_LIMIT; tick++) {
    const position = ORIGIN + PLOT_STEP * tick;
    context.moveTo(position, ORIGIN - PLOT_STEP * COORDINATE_LIMIT);
    context.lineTo(position, ORIGIN + PLOT_STEP * COORDINATE_LIMIT);
    context.moveTo(ORIGIN - PLOT_STEP * COORDINATE_LIMIT, position);
    context.lineTo(ORIGIN + PLOT_STEP * COORDINATE_LIMIT, position);
  }
  context.stroke();

  context.strokeStyle = "#718078";
  context.beginPath();
  context.moveTo(ORIGIN - PLOT_STEP * COORDINATE_LIMIT, ORIGIN);
  context.lineTo(ORIGIN + PLOT_STEP * COORDINATE_LIMIT, ORIGIN);
  context.moveTo(ORIGIN, ORIGIN - PLOT_STEP * COORDINATE_LIMIT);
  context.lineTo(ORIGIN, ORIGIN + PLOT_STEP * COORDINATE_LIMIT);
  context.stroke();
  context.fillStyle = "#44524b";
  context.textAlign = "center";
  for (const tick of LABEL_TICKS) {
    context.fillText(formatNumber(tick), ORIGIN + tick * PLOT_STEP, ORIGIN + 16);
  }
  context.textAlign = "right";
  for (const tick of LABEL_TICKS) {
    context.fillText(formatNumber(tick), ORIGIN - 9, ORIGIN - tick * PLOT_STEP + 4);
  }
  context.textAlign = "left";
  context.fillText("x", ORIGIN + PLOT_STEP * COORDINATE_LIMIT + 12, ORIGIN + 4);
  context.fillText("y", ORIGIN - 3, ORIGIN - PLOT_STEP * COORDINATE_LIMIT - 12);
  context.fillText("0", ORIGIN + 7, ORIGIN + 16);

  drawVector(context, a, "A", false);
  drawVector(context, b, "B", true);
}

function drawVector(context, [x, y], label, dashed) {
  const endX = ORIGIN + x * PLOT_STEP;
  const endY = ORIGIN - y * PLOT_STEP;
  context.strokeStyle = VECTOR_COLORS[label];
  context.fillStyle = VECTOR_COLORS[label];
  context.lineWidth = dashed ? 2.5 : 4;

  if (x === 0 && y === 0) {
    context.beginPath();
    context.arc(ORIGIN, ORIGIN, dashed ? 8 : 4, 0, 2 * Math.PI);
    context.stroke();
  } else {
    const angle = Math.atan2(endY - ORIGIN, endX - ORIGIN);
    context.setLineDash(dashed ? [5, 4] : []);
    context.beginPath();
    context.moveTo(ORIGIN, ORIGIN);
    context.lineTo(endX, endY);
    context.stroke();
    context.setLineDash([]);
    context.beginPath();
    context.moveTo(endX, endY);
    context.lineTo(endX - 11 * Math.cos(angle - 0.48), endY - 11 * Math.sin(angle - 0.48));
    context.lineTo(endX - 11 * Math.cos(angle + 0.48), endY - 11 * Math.sin(angle + 0.48));
    context.closePath();
    context.fill();
  }

  context.font = "bold 15px system-ui, sans-serif";
  context.textAlign = dashed ? "left" : "right";
  const labelX = endX + (dashed ? 12 : -12);
  const labelY = endY + (dashed ? -9 : 15);
  context.strokeStyle = "#f6f9f4";
  context.lineWidth = 5;
  context.strokeText(label, labelX, labelY);
  context.fillText(label, labelX, labelY);
}

export function mountSimilarityDemo(container) {
  const inputs = [0, 1, 2, 3].map((index) => {
    const vector = index < 2 ? "A" : "B";
    const coordinate = index % 2 === 0 ? "x" : "y";
    const value = PRESETS[0].values[index];
    return `<label class="similarity-demo__control">
      <span>${coordinate} coordinate</span>
      <span class="similarity-demo__value" aria-hidden="true">${value}</span>
      <input type="range" min="-${COORDINATE_LIMIT}" max="${COORDINATE_LIMIT}" step="1" value="${value}" aria-label="Vector ${vector} ${coordinate} coordinate">
    </label>`;
  });
  container.classList.add("similarity-demo");
  container.innerHTML = `
    <h3>Explore cosine similarity</h3>
    <p>Change either vector with the sliders. Try <strong>Starting example</strong> and then <strong>Double B</strong>. Compare the dot product and cosine before and after doubling B's coordinates.</p>
    <div class="similarity-demo__layout">
      <figure class="similarity-demo__plot">
        <canvas width="${PLOT_SIZE}" height="${PLOT_SIZE}" aria-hidden="true"></canvas>
        <figcaption>
          <span class="similarity-demo__legend"><i aria-hidden="true"></i> Solid A</span>
          <span class="similarity-demo__legend"><i class="similarity-demo__dashed" aria-hidden="true"></i> Dashed B</span>
          <span>Arrows start at (0, 0). A ring at the origin shows zero length.</span>
        </figcaption>
      </figure>
      <div class="similarity-demo__panel">
        <fieldset class="similarity-demo__fieldset"><legend>Vector A</legend>${inputs[0]}${inputs[1]}</fieldset>
        <fieldset class="similarity-demo__fieldset"><legend>Vector B</legend>${inputs[2]}${inputs[3]}</fieldset>
        <div class="similarity-demo__presets" role="group" aria-label="Example vectors">
          ${PRESETS.map(({ label }) => `<button type="button" aria-pressed="false">${label}</button>`).join("")}
        </div>
      </div>
    </div>
    <dl class="similarity-demo__work">
      <div><dt>Coordinates</dt><dd data-step="coordinates"></dd></div>
      <div><dt>Dot product</dt><dd data-step="dot"></dd></div>
      <div><dt>Magnitude of A</dt><dd data-step="magnitude-a"></dd></div>
      <div><dt>Magnitude of B</dt><dd data-step="magnitude-b"></dd></div>
      <div><dt>Product of magnitudes</dt><dd data-step="denominator"></dd></div>
      <div><dt>Cosine similarity</dt><dd data-step="cosine"></dd></div>
    </dl>
    <p class="similarity-demo__result" data-step="meaning" role="status" aria-atomic="true"></p>
  `;

  const controls = [...container.querySelectorAll('input[type="range"]')];
  const values = [...container.querySelectorAll(".similarity-demo__value")];
  const presets = [...container.querySelectorAll(".similarity-demo__presets button")];
  const steps = Object.fromEntries([...container.querySelectorAll("[data-step]")].map(
    (element) => [element.dataset.step, element],
  ));
  const canvas = container.querySelector("canvas");
  const density = globalThis.devicePixelRatio || 1;
  canvas.width = Math.round(PLOT_SIZE * density);
  canvas.height = Math.round(PLOT_SIZE * density);
  const context = canvas.getContext("2d");
  context?.scale(canvas.width / PLOT_SIZE, canvas.height / PLOT_SIZE);

  function update() {
    const coordinates = controls.map((control) => Number(control.value));
    const [ax, ay, bx, by] = coordinates;
    const vectorA = [ax, ay];
    const vectorB = [bx, by];
    const result = calculateVectorSimilarity(vectorA, vectorB);
    const { dot, squaredA, squaredB, magnitudeA, magnitudeB, denominator, cosine } = result;
    values.forEach((output, index) => { output.textContent = formatNumber(coordinates[index]); });
    presets.forEach((button, index) => {
      const active = PRESETS[index].values.every((value, position) => value === coordinates[position]);
      button.setAttribute("aria-pressed", String(active));
    });

    const lengthProduct = `${radical(squaredA, magnitudeA)} × ${radical(squaredB, magnitudeB)}`;
    steps.coordinates.textContent = `A = (${vectorA.map(formatNumber).join(", ")}), B = (${vectorB.map(formatNumber).join(", ")})`;
    steps.dot.textContent = `${operand(ax)} × ${operand(bx)} + ${operand(ay)} × ${operand(by)} = ${formatNumber(dot)}`;
    steps["magnitude-a"].textContent = `√(${operand(ax)}² + ${operand(ay)}²) = √${squaredA} ${evaluated(magnitudeA)}`;
    steps["magnitude-b"].textContent = `√(${operand(bx)}² + ${operand(by)}²) = √${squaredB} ${evaluated(magnitudeB)}`;
    steps.denominator.textContent = `${lengthProduct} ${evaluated(denominator)}`;
    steps.cosine.textContent = cosine === null
      ? `${formatNumber(dot)} ÷ 0 is undefined`
      : `${formatNumber(dot)} ÷ (${lengthProduct}) ${evaluated(cosine)}`;
    steps.meaning.textContent = cosine === null
      ? explainSimilarity(result)
      : `Cosine similarity ${evaluated(cosine)}. ${explainSimilarity(result)}`;
    if (context) drawPlot(context, vectorA, vectorB);
  }

  controls.forEach((control) => control.addEventListener("input", update));
  presets.forEach((button, index) => {
    button.addEventListener("click", () => {
      controls.forEach((control, position) => {
        control.value = String(PRESETS[index].values[position]);
      });
      update();
    });
  });
  update();
}
