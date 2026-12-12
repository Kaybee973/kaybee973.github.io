import bank from "./content/cosine-assessment.mjs";
import { conceptResults, gradeAssessment, learningStatus, score, selectQuestions } from "./assessment.mjs";
import { createProgress } from "./progress.mjs";
import { mountSimilarityDemo } from "./similarity-demo.mjs";

const byId = (id) => document.getElementById(id);
const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const label = (word) => word.charAt(0).toUpperCase() + word.slice(1);
const paragraphs = (items) => items.map((item) => `<p>${escape(item)}</p>`).join("");
const markupCode = (code) => code ? `<div class="lesson-content"><pre><code>${escape(code)}</code></pre></div>` : "";
const kindLabel = (kind) => kind === "revision" ? "Targeted revision" : "Full assessment";
const formatTime = (time) => new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(time);

let storage;
try {
  storage = window.localStorage;
} catch {
  storage = null;
}
const progress = createProgress(storage);
const conceptIds = Object.keys(bank.concepts);
const lesson = byId("lesson-content");
const assessment = byId("assessment-screen");
const assessmentStatus = byId("assessment-status");
const tierInput = byId("assessment-tier");
let activeAttempt = null;

function focusHeading(id) {
  const heading = byId(id);
  if (heading) heading.focus();
}

async function loadLesson() {
  const url = new URL("./content/cosine-lesson.html", import.meta.url);
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Lesson request failed");
    const template = document.createElement("template");
    template.innerHTML = await response.text();
    for (const link of template.content.querySelectorAll("a[href]")) {
      const href = link.getAttribute("href");
      if (!href.startsWith("#")) link.href = new URL(href, response.url || url).href;
    }
    lesson.replaceChildren(template.content);
    byId("lesson-controls").hidden = false;
    if (location.hash.length > 1) {
      const target = byId(location.hash.slice(1));
      if (target && lesson.contains(target)) target.scrollIntoView();
    }
  } catch {
    lesson.innerHTML = '<p>The lesson material could not load. <a href="./content/cosine-lesson.html">Open the lesson text</a> or refresh the page.</p>';
    return;
  }
  const demo = byId("similarity-demo");
  try {
    mountSimilarityDemo(demo);
  } catch {
    if (demo) demo.textContent = "The interactive plot is unavailable. Use the examples below to work through the same calculations.";
  }
}

function revisionLink(concept, title) {
  return `<a href="${escape(concept.anchor)}">${escape(title ?? concept.title)}</a>`;
}

function weakConcepts(results) {
  return [...results].filter(([, result]) => !result.correct).map(([id]) => id).filter((id) => bank.concepts[id]);
}

function questionFeedback(item, index) {
  const choices = item.options?.length
    ? `<ul class="review-option-results">${item.options.map((option) =>
      `<li><strong>${escape(option.text)}</strong> <span>(${option.correct ? "Correct option" : "Incorrect option"})</span><p>${escape(option.rationale)}</p></li>`).join("")}</ul>`
    : "";
  return `<details class="details"${item.correct ? "" : " open"}>
    <summary>${index + 1}. ${item.correct ? "Correct" : "Review"} · ${escape(item.prompt)}</summary>
    <div>
      ${markupCode(item.code)}
      <p><strong>Your answer</strong> ${escape(item.learnerAnswer)}</p>
      <p><strong>Expected answer</strong> ${escape(item.expectedAnswer)}</p>
      ${paragraphs(item.explanation ?? [])}
      ${choices}
    </div>
  </details>`;
}

function renderProgress() {
  const record = progress.read();
  const status = learningStatus(record, conceptIds);
  const results = conceptResults(record.attempts);
  const weak = weakConcepts(results);
  byId("lesson-status").textContent = status;
  byId("lesson-complete").checked = record.completed;
  byId("lesson-start").textContent = record.started ? "Continue lesson" : "Start lesson";
  byId("storage-status").textContent = record.available
    ? "Review progress is saved in this browser."
    : "Browser storage is unavailable. Review progress lasts until you leave or reload this page.";
  byId("revision-start").hidden = weak.length === 0;

  if (!record.attempts.length) {
    byId("progress-screen").innerHTML = "<p>Your assessment history will appear after your first submission.</p>";
    return;
  }

  const latest = score(record.attempts.at(-1));
  const sessionRows = conceptIds.map((id) => {
    const result = results.get(id);
    const state = result?.improved ? "Improved" : result?.correct ? "Correct on latest question"
      : result ? "Needs revision" : "Not yet assessed";
    return `<tr><th scope="row">${revisionLink(bank.concepts[id])}</th><td>${state}</td></tr>`;
  }).join("");
  const history = [...record.attempts].reverse().map((attempt) => {
    const result = score(attempt);
    return `<details class="details"><summary>${formatTime(attempt.submittedAt)} · ${escape(kindLabel(attempt.kind))}
      · ${escape(label(attempt.tier ?? "unknown"))} · ${result.correct}/${result.total} (${result.percentage}%)</summary>
      <div>${attempt.items.map(questionFeedback).join("")}</div>
    </details>`;
  }).join("");
  byId("progress-screen").innerHTML = `<p>Latest score ${latest.correct} of ${latest.total} (${latest.percentage}%).</p>
    <div class="review-tables"><table><thead><tr><th scope="col">Concept</th><th scope="col">Latest result</th></tr></thead><tbody>${sessionRows}</tbody></table></div>
    <h3>Attempt history</h3>${history}`;
}

function questionMarkup(question, index) {
  const name = escape(question.id);
  let answer;
  if (question.type === "number") {
    answer = `<label for="answer-${index}">${escape(question.inputLabel ?? "Answer as a decimal")}</label>
      <input type="number" inputmode="decimal" step="any" id="answer-${index}" name="${name}" required>`;
  } else {
    const multiple = question.type === "multiple";
    answer = `${multiple ? '<p class="review-question-help">Select all that apply.</p>' : ""}
      ${question.options.map((option) => `<label class="option">
        <input type="${multiple ? "checkbox" : "radio"}" name="${name}" value="${escape(option.id)}"${multiple ? "" : " required"}>
        <span>${escape(option.text)}</span>
      </label>`).join("")}`;
  }
  return `<fieldset class="question-card">
    <legend>${index + 1}. ${escape(question.prompt)}</legend>
    <p class="review-meta">${escape(label(question.difficulty))}</p>
    ${markupCode(question.code)}${answer}
  </fieldset>`;
}

function beginAssessment(kind) {
  const record = progress.read();
  const tier = tierInput.value;
  const questions = selectQuestions(bank, record.attempts, tier, kind);
  if (!questions.length) {
    assessmentStatus.textContent = kind === "full"
      ? "You have used the fresh questions at this difficulty. Choose another level to continue."
      : "You have used the fresh questions for these concepts. Use the revision links in Lesson progress.";
    return;
  }
  activeAttempt = { questions, kind, tier };
  const expected = kind === "full" ? conceptIds.length : weakConcepts(conceptResults(record.attempts)).length;
  assessmentStatus.textContent = questions.length < expected
    ? `There are fresh questions for ${questions.length} of ${expected} concepts in this session.`
    : "";
  byId("assessment-start").hidden = true;
  assessment.innerHTML = `<h3 id="attempt-title" tabindex="-1">${kindLabel(kind)} · ${questions.length} questions</h3>
    <form id="assessment-attempt">
      ${questions.map(questionMarkup).join("")}
      <p id="attempt-error" class="form-error" role="status" hidden></p>
      <div class="actions">
        <button class="button primary" type="submit">Submit and review</button>
        <button class="button secondary" type="button" id="discard-attempt">Leave assessment</button>
      </div>
    </form>`;
  focusHeading("attempt-title");
}

function showFeedback(attempt) {
  const { correct, total, percentage } = score(attempt);
  const weak = [...new Set(attempt.items.filter((item) => !item.correct).map((item) => item.concept))];
  const suggestions = weak.length
    ? `<h3>Revision for this attempt</h3><ul>${weak.map((id) => {
      const concept = bank.concepts[id];
      return `<li>${revisionLink(concept)}. ${escape(concept.revision)}</li>`;
    }).join("")}</ul>`
    : "<p>All answers were correct on this attempt.</p>";
  assessment.innerHTML = `<div class="quiz-feedback${weak.length ? " retry" : ""}">
    <h3 id="attempt-result" tabindex="-1">${correct} of ${total} correct (${percentage}%)</h3>
    ${suggestions}
    </div>
    ${attempt.items.map(questionFeedback).join("")}`;
  focusHeading("attempt-result");
}

function submitAssessment(form) {
  const { questions, kind, tier } = activeAttempt;
  const values = new FormData(form);
  const answers = {};
  for (const question of questions) {
    const input = form.elements.namedItem(question.id);
    if (question.type === "multiple") answers[question.id] = values.getAll(question.id);
    else if (question.type === "number") answers[question.id] = input.valueAsNumber;
    else answers[question.id] = values.get(question.id);
    if (question.type === "multiple" && !answers[question.id].length) {
      const error = byId("attempt-error");
      error.textContent = "Select at least one answer for each multiple-answer question.";
      error.hidden = false;
      (input instanceof RadioNodeList ? input[0] : input)?.focus();
      return;
    }
  }
  const used = new Set(progress.read().attempts.flatMap((attempt) => attempt.items.map((item) => item.questionId)));
  if (questions.some((item) => used.has(item.id))) {
    activeAttempt = null;
    assessment.innerHTML = "";
    byId("assessment-start").hidden = false;
    assessmentStatus.textContent = "Some of these questions were submitted in another tab. Start a fresh assessment.";
    tierInput.focus();
    renderProgress();
    return;
  }
  const submittedAt = Date.now();
  const id = typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Array.from(crypto.getRandomValues(new Uint32Array(4)), (value) => value.toString(16).padStart(8, "0")).join("");
  const attempt = gradeAssessment(questions, answers, { id, tier, kind, submittedAt });
  progress.record(attempt);
  activeAttempt = null;
  assessmentStatus.textContent = "";
  byId("assessment-start").hidden = false;
  renderProgress();
  showFeedback(attempt);
}

byId("lesson-start").addEventListener("click", () => {
  progress.start();
  renderProgress();
  location.hash = "objectives";
});
byId("lesson-complete").addEventListener("change", (event) => {
  progress.start();
  progress.complete(event.currentTarget.checked);
  renderProgress();
});
byId("assessment-start").addEventListener("submit", (event) => {
  event.preventDefault();
  beginAssessment("full");
});
byId("revision-start").addEventListener("click", () => beginAssessment("revision"));
assessment.addEventListener("submit", (event) => {
  if (event.target.id !== "assessment-attempt" || !activeAttempt) return;
  event.preventDefault();
  submitAssessment(event.target);
});
assessment.addEventListener("click", (event) => {
  if (event.target.id !== "discard-attempt") return;
  activeAttempt = null;
  assessmentStatus.textContent = "";
  assessment.innerHTML = "";
  byId("assessment-start").hidden = false;
  tierInput.focus();
});

const design = byId("design-screen");
design.innerHTML = `<p>${escape(bank.design.prompt)}</p>
  <form id="design-response">
    <label for="design-answer">Write your rollout plan</label>
    <textarea id="design-answer" required></textarea>
    <button class="button secondary" type="submit">Compare with the rubric</button>
  </form><div id="design-feedback"></div>`;
design.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!byId("design-answer").value.trim()) return;
  byId("design-feedback").innerHTML = `<h3 id="design-result" tabindex="-1">Design rubric</h3>
    <p>Check each criterion against your plan. This exercise is self-assessed.</p>
    <ul>${bank.design.criteria.map((criterion) => `<li>${escape(criterion)}</li>`).join("")}</ul>
    <h3>Example rollout plan</h3>${paragraphs(bank.design.solution)}`;
  focusHeading("design-result");
});

window.addEventListener("storage", renderProgress);
byId("lesson-contents").open = !window.matchMedia("(max-width: 56rem)").matches;
renderProgress();
loadLesson();
