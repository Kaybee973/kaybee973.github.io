import { publications } from "./content/catalog.mjs";
import { attemptsForPhase, createCurriculum, phaseStatus, previousStatus } from "./curriculum-model.mjs";
import { roadmap } from "./content/roadmap.mjs";
import { conceptEvidence, gradeAssessment, hasAnswer, questionCount, score, sectionHistory, selectQuestions, usedQuestions } from "./assessment.mjs";
import { createProgress } from "./progress.mjs";

const byId = (id) => document.getElementById(id);
const page = byId("main-content");
const current = new URLSearchParams(location.search).get("lesson");
const catalog = createCurriculum(roadmap, publications);
const anchor = new URL(location.href).hash.slice(1);
const { lesson, scope, phase } = catalog.route(current, anchor) ?? {};
const bank = phase?.bank;
const practical = phase?.practical;
const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const lessonURL = (id, anchor = "") => `?lesson=${encodeURIComponent(id)}${anchor ? "#" + encodeURIComponent(anchor) : ""}`;
const paragraphs = (items) => items.map((item) => `<p>${escape(item)}</p>`).join("");
const codeBlock = (code) => code ? `<div class="lesson-content"><pre tabindex="0"><code>${escape(code)}</code></pre></div>` : "";
const kindLabel = (kind) => kind === "revision" ? "Targeted reassessment" : "Full assessment";

let storage;
try {
  storage = window.localStorage;
} catch {
  storage = null;
}
const editions = publications.flatMap((entry) => entry.previousEdition ? [entry.previousEdition] : []);
const progress = createProgress(storage, { editions });
let activeAttempt = null;

function conceptLink(concept) {
  return `<a href="${lessonURL(concept.topic, concept.anchor)}">${escape(concept.title)}</a>`;
}

function phaseNavigation() {
  const items = phase.lessons.map((entry) => {
    const label = entry.id === lesson?.id ? ' aria-current="page"' : "";
    return `<a href="${lessonURL(entry.id)}"${label}>${escape(entry.title)}</a>`;
  }).join("");
  return `<nav aria-label="${escape(phase.title)} lessons">${items}
    <a href="${lessonURL(phase.id)}"${scope.id === phase.id ? ' aria-current="page"' : ""}>Cumulative assessment</a>
  </nav>`;
}

function legacyProgress(record) {
  const courseRows = Object.entries(record.legacy.course?.lessons ?? {});
  const grades = courseRows.filter(([, value]) => Number.isFinite(value?.best)).length;
  const pilot = record.legacy.pilot;
  return `<section class="review-panel" aria-labelledby="existing-progress">
    <h2 id="existing-progress">Existing course progress</h2>
    <ul>
      <li><a href="../#progress">Original lab progress</a>${courseRows.length ? ` · ${courseRows.length} saved lesson records, ${grades} with a recorded best score` : ""}</li>
      <li><a href="../lesson-review/#progress">Vector Similarity pilot</a> · ${pilot.attempts.length} saved assessment attempts${pilot.completed ? ", reading completed" : ""}</li>
    </ul>
  </section>`;
}

function roadmapPhase(entry, record) {
  const published = entry.publication;
  if (!published) return entry.preview
    ? `<p><a href="${escape(entry.preview.href)}">${escape(entry.preview.label)}</a> · Full phase planned</p>`
    : "<p>Planned</p>";
  const status = (id) => phaseStatus(published, published.scopes.find((item) => item.id === id), record);
  return `<p>Phase progress · ${status(published.id)}</p>
    <ul class="curriculum-lesson-list">${published.lessons.map((entry) => `<li>
      <a href="${lessonURL(entry.id)}">${escape(entry.title)}</a> · ${status(entry.id)}</li>`).join("")}
      <li><a href="${lessonURL(published.id)}">Cumulative assessment${published.practical ? " and practical exercise" : ""}</a></li>
    </ul>`;
}

function renderRoadmap() {
  const record = progress.read();
  const firstLesson = catalog.phases.find((entry) => entry.publication)?.publication.lessons[0];
  page.innerHTML = `<header class="review-heading"><h1>AI Engineering Lab curriculum</h1>
    <p>Follow the 17-phase roadmap and use the existing labs for more practice as the next phases are reviewed.</p>
    ${firstLesson ? `<div class="actions"><a class="button primary" href="${lessonURL(firstLesson.id)}">Start learning</a></div>` : ""}
  </header>
  <section class="review-panel" aria-labelledby="roadmap-title">
    <h2 id="roadmap-title">Learning roadmap</h2>
    <ol class="curriculum-path">${catalog.phases.map((entry) => `<li>
      <strong>${escape(entry.title)}</strong>
      <p>Prerequisites · ${escape(entry.prerequisites)}</p>
      ${roadmapPhase(entry, record)}
    </li>`).join("")}</ol>
  </section>${legacyProgress(record)}`;
}

function scopeForPhase() {
  return phase.scopes.find((entry) => entry.id === phase.id);
}

function renderScope() {
  const lessons = phase.lessons;
  const title = lesson?.title ?? scope.title;
  document.title = `${title} | AI Engineering Lab`;
  byId("contents").innerHTML = phaseNavigation();
  const previous = lessons[lessons.indexOf(lesson) - 1];
  const next = lessons[lessons.indexOf(lesson) + 1];
  page.innerHTML = `<div class="crumb"><a href="./">Curriculum roadmap</a><span aria-hidden="true">/</span>${escape(phase.title)}</div>
    <header class="review-heading">
      <h1>${escape(title)}</h1>
      ${lesson ? '<div class="actions"><a class="button primary" data-action="start-lesson" href="#objectives">Read lesson</a><a class="button secondary" href="#assessment">Go to assessment</a></div>'
        : '<p>Work through the lessons in this phase before taking the cumulative assessment.</p>'}
    </header>
    ${lesson ? `<article class="lesson-content review-lesson">
      <section aria-labelledby="objectives"><h2 id="objectives">Learning objectives</h2>
        <ul>${lesson.objectives.map((objective) => `<li>${escape(objective)}</li>`).join("")}</ul>
        <h3>Prerequisites</h3><ul>${lesson.prerequisites.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>
        ${previous ? `<p>Review <a href="${lessonURL(previous.id)}">${escape(previous.title)}</a> before proceeding.</p>` : ""}
      </section>${lesson.html}</article>
      <div class="review-lesson-controls"><label class="checkline"><input type="checkbox" id="completed"> I finished the lesson and worked through its practice.</label></div>` : ""}
    <section class="review-panel curriculum-assessment" id="assessment" aria-labelledby="assessment-title">
      <h2 id="assessment-title">${lesson ? "Scenario assessment" : "Cumulative assessment"}</h2>
      <p>Each full attempt has ${questionCount(scope)} fresh questions. Each is worth one point. Multiple-answer questions require the exact set of choices.</p>
      <div class="review-actions" id="assessment-actions">
        <button class="button primary" type="button" data-action="full">Start full assessment</button>
        <button class="button secondary" type="button" data-action="revision" id="revision-start" hidden>Practise weak concepts</button>
      </div>
      <p id="assessment-status" role="status"></p>
      <div id="assessment-screen"></div>
    </section>
    ${!lesson && practical ? practicalMarkup() : ""}
    <section class="review-panel curriculum-assessment" id="progress" aria-labelledby="progress-title">
      <h2 id="progress-title">Progress</h2>
      <p id="learning-status" role="status"></p>
      <p>Mastery requires ${lesson ? "finishing this lesson" : "finishing all lessons in this phase"}, scoring at least ${Math.round(scope.pass * 100)}% on a full assessment for this scope, and clearing every weakness using fresh questions.</p>
      <p id="storage-status"></p>
      <div id="history"></div>
    </section>
    <footer class="review-footer">
      <a href="./">Back to roadmap</a>
      ${lesson ? `<a href="${lessonURL(next?.id ?? phase.id)}">${escape(next?.title ?? scopeForPhase().title)}</a>` : ""}
    </footer>`;
  renderProgress();
  if (lesson) {
    // Keep wide examples reachable after a resize or a practice walkthrough opens.
    const scrollers = page.querySelectorAll(".review-lesson pre, .review-lesson table");
    const updateFocus = () => scrollers.forEach((node) => {
      node.tabIndex = node.scrollWidth > node.clientWidth ? 0 : -1;
    });
    updateFocus();
    window.addEventListener("resize", updateFocus);
    page.addEventListener("toggle", updateFocus, true);
  }
  if (anchor) {
    const target = byId(anchor);
    requestAnimationFrame(() => target?.scrollIntoView());
  }
}

function practicalMarkup() {
  return `<section class="review-panel" id="practical" aria-labelledby="practical-title">
    <h2 id="practical-title">${escape(practical.title)}</h2>
    <p>Practical coding exercise · self-reviewed</p>
    <p>${escape(practical.prompt)}</p>
    ${codeBlock(practical.cases)}
    ${practical.constraint ? `<p>${escape(practical.constraint)}</p>` : ""}
    ${practical.resources?.length ? `<ul>${practical.resources.map(({ href, label }) =>
      `<li><a href="${escape(href)}" download>${escape(label)}</a></li>`).join("")}</ul>` : ""}
    ${practical.tests ? `<p><a href="${escape(practical.tests)}" download>Download practical tests</a></p>` : ""}
    <form id="practical-form">
      <label for="practical-answer">${escape(practical.instructions ?? "Paste your Python code and rollout decision after running your tests.")}</label>
      <textarea id="practical-answer" required></textarea>
      <button class="button secondary" type="submit">Review against the rubric</button>
    </form>
    <div id="practical-feedback"></div>
  </section>`;
}

function renderProgress() {
  const record = progress.read();
  const phaseAttempts = attemptsForPhase(phase, record.attempts);
  const evidence = conceptEvidence(phaseAttempts);
  const history = sectionHistory(phaseAttempts);
  const earlier = phase.previousEdition;
  const attempts = record.attempts.filter((entry) => entry.scope === scope.id
    || (earlier && entry.bankVersion === earlier.bankVersion
      && earlier.scopes.some((candidate) => candidate.id === entry.scope)
      && entry.items.some((item) => scope.concepts.includes(item.concept))));
  const status = phaseStatus(phase, scope, record);
  const historical = previousStatus(phase, scope, record);
  byId("learning-status").textContent = status;
  byId("storage-status").textContent = record.available ? "Progress is saved in this browser."
    : "Browser storage is unavailable. Unsaved progress lasts for this page session.";
  if (lesson) byId("completed").checked = record.lessons[lesson.id]?.completed ?? false;
  byId("revision-start").hidden = !scope.concepts.some((id) => evidence.get(id)?.correct === false);
  const rows = scope.concepts.map((id) => {
    const result = evidence.get(id);
    const state = result?.improved ? "Improved" : result?.correct ? "Correct in latest attempt" : result ? "Needs revision" : "Not yet assessed";
    const concept = bank.concepts[id];
    const counts = Array.from(history.get(id) ?? [], ([anchor, { total, misses }]) => {
      const section = anchor === concept.anchor ? "" : conceptLink({ ...concept, anchor, title: anchor.replaceAll("-", " ") }) + " · ";
      return `<br>${section}${misses} missed out of ${total} across attempts`;
    }).join("");
    return `<tr><th scope="row">${conceptLink(concept)}</th><td>${state}${counts}</td></tr>`;
  }).join("");
  byId("history").innerHTML = `${historical ? `<p>Earlier edition progress · ${escape(historical)}</p>` : ""}<div class="review-tables"><table>
    <thead><tr><th scope="col">Concept</th><th scope="col">Latest evidence</th></tr></thead>
    <tbody>${rows}</tbody></table></div>
    <h3>Attempt history</h3>${attempts.length ? [...attempts].reverse().map((attempt) => {
      const points = score(attempt);
      return `<details class="details"><summary>${escape(date.format(attempt.submittedAt))} · ${kindLabel(attempt.kind)}${earlier && attempt.bankVersion === earlier.bankVersion ? " · Earlier edition" : ""} · ${points.correct}/${points.total} (${points.percentage}%)</summary>
        <div>${attempt.items.map((item, index) => itemFeedback(item, index)).join("")}</div></details>`;
    }).join("") : "<p>Attempts appear here after submission.</p>"}`;
}

function responseInput(question, index) {
  const name = escape(question.id);
  if (question.type === "number") {
    return `<label for="numeric-${index}">${escape(question.inputLabel)}</label>
      <input id="numeric-${index}" type="number" inputmode="decimal" step="any" name="${name}" required>`;
  }
  const multiple = question.type === "multiple";
  return `${multiple ? '<p class="review-question-help">Select all that apply.</p>' : ""}
    ${question.options.map((option) => `<label class="option">
      <input type="${multiple ? "checkbox" : "radio"}" name="${name}" value="${escape(option.id)}"${multiple ? "" : " required"}>
      <span>${escape(option.text)}</span></label>`).join("")}`;
}

function questionMarkup(question, index) {
  return `<fieldset class="question-card">
    <legend>${index + 1}. ${escape(question.prompt)}</legend>
    ${bank.progressive ? `<p class="review-question-help">Difficulty · ${escape(question.difficulty)}</p>` : ""}
    ${codeBlock(question.code)}${responseInput(question, index)}
    ${question.hint ? `<details class="details"><summary>Hint</summary><p>${escape(question.hint)}</p></details>` : ""}
  </fieldset>`;
}

function itemFeedback(item, index) {
  const choices = item.options?.length ? `<ul class="review-option-results">${item.options.map((option) =>
    `<li><strong>${escape(option.text)}</strong> · ${option.correct ? "Correct option" : "Incorrect option"}
      <p>${escape(option.rationale)}</p></li>`).join("")}</ul>` : "";
  const concept = Object.hasOwn(bank.concepts, item.concept) ? bank.concepts[item.concept] : null;
  const currentRevision = bank.questions.find((question) => question.id === item.questionId)?.revision;
  const revision = concept && { ...concept, ...currentRevision };
  return `<details class="details"${item.correct ? "" : " open"}><summary>${index + 1}. ${item.correct ? "Correct" : "Review"} · ${escape(item.prompt)}</summary>
    <div>${codeBlock(item.code)}
      <dl><dt>Your answer</dt><dd>${escape(item.learnerAnswer)}</dd><dt>Expected answer</dt><dd>${escape(item.expectedAnswer)}</dd></dl>
      ${paragraphs(item.explanation ?? [])}${choices}
      ${revision ? `<p>Review ${conceptLink(revision)}.</p>` : ""}
    </div></details>`;
}

function beginAssessment(kind) {
  const record = progress.read();
  const { questions, unavailable } = selectQuestions(bank, scope, attemptsForPhase(phase, record.attempts), kind);
  const status = byId("assessment-status");
  if (!questions.length) {
    status.textContent = unavailable.length
      ? "There are too few unseen questions for this assessment. Revisit the concepts in Progress."
      : "There are no weak concepts to reassess.";
    return;
  }
  if (lesson) progress.start(lesson.id);
  activeAttempt = { questions, kind };
  status.textContent = unavailable.length
    ? `No unseen items remain for ${unavailable.map((id) => bank.concepts[id].title).join(", ")}.` : "";
  byId("assessment-actions").hidden = true;
  byId("assessment-screen").innerHTML = `<form id="assessment-form">
    <h3 id="attempt-title" tabindex="-1">${kindLabel(kind)} · ${questions.length} questions</h3>
    ${questions.map(questionMarkup).join("")}
    <p id="answer-error" class="form-error" role="status" hidden>Answer every question before submitting.</p>
    <div class="actions">
      <button type="submit" class="button primary">Submit and review</button>
      <button type="button" class="button secondary" data-action="leave">Leave assessment</button>
    </div>
  </form>`;
  byId("attempt-title").focus();
  renderProgress();
}

function resetAssessment() {
  activeAttempt = null;
  byId("assessment-actions").hidden = false;
  byId("assessment-screen").replaceChildren();
  byId("assessment-status").textContent = "";
}

function showFeedback(attempt) {
  const points = score(attempt);
  const weak = [...new Set(attempt.items.filter((item) => !item.correct).map((item) => item.concept))];
  byId("assessment-screen").innerHTML = `<div class="quiz-feedback${weak.length ? " retry" : ""}">
    <h3 id="attempt-result" tabindex="-1">${points.correct} of ${points.total} correct (${points.percentage}%)</h3>
    ${weak.length ? `<h4>Review these concepts</h4><ul>${weak.map((id) => `<li>${conceptLink(bank.concepts[id])}
      <p>${escape(bank.concepts[id].correction)}</p></li>`).join("")}</ul>`
      : "<p>All responses were correct.</p>"}
  </div>${attempt.items.map(itemFeedback).join("")}`;
  byId("attempt-result").focus();
}

function attemptID() {
  return [...crypto.getRandomValues(new Uint32Array(4))].map((value) => value.toString(16).padStart(8, "0")).join("");
}

async function submitAssessment(form) {
  const draft = activeAttempt;
  const { questions, kind } = draft;
  const values = new FormData(form);
  const answers = Object.fromEntries(questions.map((question) => {
    const name = question.id;
    const value = question.type === "number" ? form.elements.namedItem(name).valueAsNumber
      : question.type === "multiple" ? values.getAll(name) : values.get(name);
    return [name, value];
  }));
  const missing = questions.find((question) => !hasAnswer(question, answers[question.id]));
  if (missing) {
    byId("answer-error").hidden = false;
    Array.from(form.elements).find((input) => input.name === missing.id)?.focus();
    return;
  }
  const commit = () => {
    if (activeAttempt !== draft) return;
    const seen = usedQuestions(attemptsForPhase(phase, progress.read().attempts));
    if (questions.some((question) => seen.has(question.id))) {
      resetAssessment();
      renderProgress();
      byId("assessment-status").textContent = "Some questions were submitted in another tab. Start a new assessment to receive fresh questions.";
      page.querySelector('[data-action="full"]').focus();
      return;
    }
    const attempt = gradeAssessment(questions, answers, {
      id: attemptID(), submittedAt: Date.now(), scope: scope.id, kind, bankVersion: bank.version
    });
    progress.record(attempt);
    resetAssessment();
    renderProgress();
    showFeedback(attempt);
  };
  if (navigator.locks) {
    try {
      await navigator.locks.request("ai-engineering-lab-curriculum-attempt", commit);
    } catch {
      byId("assessment-status").textContent = "The submission did not finish. Try submitting again.";
    }
  } else {
    commit();
  }
}

if (scope) {
  const canonicalId = lesson?.id ?? phase.id;
  if (canonicalId !== current) history.replaceState(null, "", lessonURL(canonicalId, anchor));
  renderScope();
  page.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (action === "start-lesson") {
      progress.start(lesson.id);
      renderProgress();
    } else if (action === "full" || action === "revision") {
      beginAssessment(action);
    } else if (action === "leave") {
      resetAssessment();
      page.querySelector('[data-action="full"]').focus();
    }
  });
  page.addEventListener("change", (event) => {
    if (event.target.id === "completed") {
      progress.complete(lesson.id, event.target.checked);
      renderProgress();
    }
  });
  page.addEventListener("submit", (event) => {
    if (event.target.id === "assessment-form" && activeAttempt) {
      event.preventDefault();
      submitAssessment(event.target);
    } else if (event.target.id === "practical-form") {
      event.preventDefault();
      const answer = byId("practical-answer");
      if (!answer.value.trim()) {
        answer.focus();
        return;
      }
      byId("practical-feedback").innerHTML = `<h3 id="practical-rubric" tabindex="-1">Self-review rubric</h3>
        <p>Check each criterion against your implementation and test results.</p>
        <ol>${practical.rubric.map((item) => `<li>${escape(item)}</li>`).join("")}</ol>
        ${practical.workedDecision ? `<h4>Worked decision</h4><p>${escape(practical.workedDecision)}</p>` : ""}
        ${practical.solution ? `<p><a href="${escape(practical.solution)}" download>Compare with the reference implementation</a></p>` : ""}`;
      byId("practical-rubric").focus();
    }
  });
} else {
  renderRoadmap();
}
