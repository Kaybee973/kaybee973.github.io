const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const path = require("node:path");
const { after, test } = require("node:test");
const vm = require("node:vm");

const directory = path.resolve(__dirname, "..");
const html = readFileSync(path.join(directory, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="\.\/([^"]+)" defer>/g)].map((match) => match[1]);
const runtime = vm.createContext({ window: {} });
for (const script of scripts) {
  const program = new vm.Script(readFileSync(path.join(directory, script), "utf8"), { filename: script });
  if (script !== "app.js") program.runInContext(runtime);
}

const { COURSE_UNITS: units, AI_ML_PRACTICE, FOCUSED_PRACTICE, ENGINEERING_PRACTICE,
  ORAL_PROMPTS, ENGINEERING_ORAL_PROMPTS } = runtime.window;
const bank = [...AI_ML_PRACTICE, ...FOCUSED_PRACTICE, ...ENGINEERING_PRACTICE];
const newLabIds = new Set([
  "rag-indexing", "rag-grounding", "fine-tuning-data", "fine-tuning-lora",
  "llm-evaluation", "mlops-release", "mlops-monitoring",
]);
const scratch = mkdtempSync(path.join(tmpdir(), "lab-checks-"));
after(() => rmSync(scratch, { recursive: true, force: true }));

const python = process.env.LAB_PYTHON || "python3";

function runPython(args) {
  return spawnSync(python, args, { cwd: scratch, encoding: "utf8", timeout: 30000 });
}

function assertPassed(result) {
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
}

function checkQuestion(question) {
  assert.ok(question.prompt.trim());
  assert.ok(question.explanation.trim());
  assert.ok(question.options.length >= 3);
  assert.equal(new Set(question.options).size, question.options.length);
  assert.ok(Number.isInteger(question.correct));
  assert.ok(question.correct >= 0 && question.correct < question.options.length);
}

test("course has unique lessons, complete study materials, and valid internal links", () => {
  const ids = new Set(units.map((unit) => unit.id));
  assert.equal(ids.size, units.length);
  assert.equal(scripts.at(-1), "app.js");
  for (const id of newLabIds) assert.ok(ids.has(id), id);
  for (const unit of units) {
    assert.ok(unit.sections.length >= 4, unit.id);
    assert.ok(unit.objectives.length >= 3, unit.id);
    assert.ok(unit.exercises.length >= 3, unit.id);
    assert.ok(unit.quiz.length >= 4, unit.id);
    assert.ok(unit.lab.steps.length >= 3, unit.id);
    for (const question of unit.quiz) checkQuestion(question);
    for (const section of unit.sections) {
      assert.ok(section.title.trim() && section.body.trim(), unit.id);
      for (const [, id] of section.body.matchAll(/href="#lesson\/([^/]+)\//g)) {
        assert.ok(ids.has(id), id);
      }
    }
  }
});

test("the mock bank and spoken practice have valid answers and lesson references", () => {
  const ids = new Set(units.map((unit) => unit.id));
  const topics = new Set(bank.map((question) => question.topic));
  for (const topic of ["RAG", "Fine-tuning", "LLM evaluation", "MLOps"]) {
    assert.ok(topics.has(topic), topic);
  }
  assert.equal(new Set(bank.map((question) => question.prompt)).size, bank.length);
  for (const question of bank) {
    checkQuestion(question);
    assert.ok(ids.has(question.lesson), question.lesson);
  }
  for (const item of [...ORAL_PROMPTS, ...ENGINEERING_ORAL_PROMPTS]) {
    assert.ok(item.prompt.trim() && item.answer.trim());
  }
});

for (const unit of units) {
  test(`${unit.id}: starter compiles and reference solution runs`, () => {
    const starter = path.join(scratch, `${unit.id}_starter.py`);
    const solution = path.join(scratch, `${unit.id}_solution.py`);
    writeFileSync(starter, unit.lab.starter);
    writeFileSync(solution, unit.lab.solution);
    assertPassed(runPython(["-m", "py_compile", starter]));
    const args = unit.id === "python-data" ? ["test"] : [];
    assertPassed(runPython([solution, ...args]));
    if (unit.id === "python-data") {
      writeFileSync(path.join(scratch, "tasks.json"), '[{"status":"queued"},{"status":"done"}]');
      const result = runPython([solution]);
      assertPassed(result);
      assert.match(result.stdout, /Queued: 1/);
    }
    if (newLabIds.has(unit.id)) {
      const incomplete = runPython([starter]);
      assert.ifError(incomplete.error);
      assert.equal(incomplete.status, 1, incomplete.stdout + incomplete.stderr);
      assert.match(incomplete.stderr, /NotImplementedError/);
    }
  });
}
