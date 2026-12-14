(function program() {
  "use strict";
  const units = window.COURSE_UNITS || [];
  const originalPractice = window.AI_ML_PRACTICE || [];
  const practice = [...originalPractice, ...(window.FOCUSED_PRACTICE || []), ...(window.ENGINEERING_PRACTICE || [])];
  const timedQuestionLimit = 30;
  const page = document.querySelector("#page");
  const navigation = document.querySelector("#course-navigation");
  const sidebar = document.querySelector("#sidebar");
  const menu = document.querySelector("#menu-toggle");
  const announcement = document.querySelector("#announcement");
  const progressKey = "ai-engineering-lab-progress-v1";
  const curriculum = "./curriculum/";
  const reviewLesson = "./lesson-review/";
  const phases = [
    { id: "foundations", title: "Software foundations", icon: "Py", description: "Start with the terminal, Python, databases, and HTTP." },
    { id: "ml", title: "AI & machine learning", icon: "ML", description: "Train and evaluate models, then explain how neural networks learn." },
    { id: "models", title: "Working with models and RAG", icon: "AI", description: "Build structured outputs, rank evidence, and verify grounded answers." },
    { id: "adaptation", title: "Fine-tuning and LLM evaluation", icon: "FT", description: "Prepare training data, fit an adapter, and evaluate results against a baseline." },
    { id: "mlops", title: "MLOps", icon: "Ops", description: "Version releases, verify promotion gates, and respond to drift and incidents." },
    { id: "systems", title: "Agent engineering", icon: "QA", description: "Give an agent tools and test the rules that govern its actions." }
  ];
  const tabs = [["notes", "Notes"], ["lab", "Lab"], ["practice", "Exercises"], ["quiz", "Assessment"]];
  const byId = new Map(units.map((unit) => [unit.id, unit]));
  let storageAvailable = true;
  let state = readState();
  let active = { name: "overview" };
  let simulated = null;

  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const routeTo = (unit, tab = "notes") => `#lesson/${unit.id}/${tab}`;
  const phaseFor = (unit) => phases.find((phase) => phase.id === unit.phase);
  const getRecord = (unit) => state.lessons[unit.id] || {};
  const setRecord = (unit, patch) => {
    state.lessons[unit.id] = { ...getRecord(unit), ...patch };
    save();
  };
  const rubricScore = () => Object.values(state.rubric || {}).reduce((sum, value) => sum + value, 0);
  const isComplete = (unit) => {
    const record = getRecord(unit);
    const rubricPassed = unit.id !== "capstone" || (rubricScore() >= 80 && state.rubric?.safety === 25);
    return !!record.lab && (record.best || 0) >= 75 && rubricPassed;
  };
  const countDone = (group = units) => group.filter(isComplete).length;
  const percent = (correct, total) => total ? Math.round(correct / total * 100) : 0;
  const groupUnits = (id) => units.filter((unit) => unit.phase === id);
  const examTopics = ["All topics", ...new Set(practice.map((question) => question.topic))];

  function readState() {
    const blank = { lessons: {}, last: null, exam: null, lastExam: null, rubric: {} };
    try {
      const parsed = JSON.parse(window.localStorage.getItem(progressKey) || "null");
      if (parsed && parsed.lessons && typeof parsed.lessons === "object") return { ...blank, ...parsed };
    } catch {
      storageAvailable = false;
    }
    return blank;
  }

  function save() {
    try {
      window.localStorage.setItem(progressKey, JSON.stringify(state));
    } catch {
      storageAvailable = false;
    }
  }

  function say(message) {
    announcement.textContent = "";
    window.requestAnimationFrame(() => { announcement.textContent = message; });
  }

  function route() {
    const [name, id, section] = location.hash.slice(1).split("/");
    if (name === "lesson" && byId.has(id)) {
      return { name, unit: byId.get(id), tab: tabs.some(([key]) => key === section) ? section : "notes" };
    }
    if (["progress", "assessment", "simulator"].includes(name)) return { name };
    return { name: "overview" };
  }

  function setMenu(open) {
    sidebar.classList.toggle("is-open", open);
    menu.setAttribute("aria-expanded", String(open));
  }

  function navLink(label, href, current, symbol) {
    return `<a class="nav-link" href="${href}" ${current ? 'aria-current="page"' : ""}>
      <span class="nav-symbol" aria-hidden="true">${symbol}</span>${label}</a>`;
  }

  function renderNav() {
    navigation.innerHTML = `<div class="nav-top">
      ${navLink("Course overview", "#overview", active.name === "overview", "⌂")}
      ${navLink("17-phase curriculum", curriculum, false, "↗")}
      ${navLink("Review lesson · Vector similarity", reviewLesson, false, "↗")}
      ${navLink("AI engineering practice exam", "#assessment", active.name === "assessment", "?")}
      ${navLink("Policy simulator", "#simulator", active.name === "simulator", "✓")}
    </div>${phases.map((phase) => `<div class="nav-group">
      <h2 class="nav-heading">${phase.title}</h2>
      ${groupUnits(phase.id).map((unit) => `<a href="${routeTo(unit)}" class="nav-link" ${active.unit === unit ? 'aria-current="page"' : ""}>
        <span class="nav-number" aria-hidden="true">${String(units.indexOf(unit) + 1).padStart(2, "0")}</span>
        <span>${escape(unit.title)}</span>${isComplete(unit) ? '<span class="nav-done" aria-label="Completed">✓</span>' : ""}
      </a>`).join("")}
    </div>`).join("")}`;
    document.querySelector(".progress-link").toggleAttribute("aria-current", active.name === "progress");
    if (active.name === "progress") document.querySelector(".progress-link").setAttribute("aria-current", "page");
  }

  function overview() {
    const next = units.find((unit) => !isComplete(unit)) || units[0];
    const last = state.last && byId.get(state.last.id);
    const target = last && !isComplete(last) ? last : next;
    const resumeTab = target === last && tabs.some(([key]) => key === state.last.tab) ? state.last.tab : "notes";
    const start = !last && countDone() === 0;
    return `<div class="home-stack">
      <section class="hero" data-enter aria-labelledby="course-title">
        <div>
          <p class="eyebrow">AI Engineering Learning Lab</p>
          <h1 id="course-title">Learn AI engineering by building.</h1>
          <p class="hero-intro">Start with Artificial Intelligence Fundamentals in the 17-phase curriculum. Use the existing Python, machine learning, RAG, fine-tuning and production labs for hands-on practice.</p>
          <div class="actions">
            <a class="button primary" href="${curriculum}">Open the 17-phase curriculum</a>
            <a class="button secondary" href="${routeTo(target, resumeTab)}">${start ? "Start existing labs" : countDone() === units.length ? "Review existing labs" : "Continue existing labs"}</a>
            <a class="button secondary" href="#assessment">Practice for an assessment</a>
          </div>
        </div>
        <div class="hero-path" aria-label="Course stages">
          ${phases.map((phase) => `<div class="path-stop"><span aria-hidden="true" class="path-icon">${phase.icon}</span><span><strong>${phase.title}</strong><small>${groupUnits(phase.id).length} lessons</small></span></div>`).join("")}
        </div>
      </section>
      <section class="panel panel-tinted" aria-labelledby="review-lesson-title">
        <h2 id="review-lesson-title">Review the redesigned lesson</h2>
        <p>Learn vector similarity through worked calculations, an interactive plot, Python and a scenario-based assessment.</p>
        <div class="actions"><a class="button secondary" href="${reviewLesson}">Open vector similarity lesson</a></div>
      </section>
      <section aria-labelledby="path-title">
        <div class="section-head"><h2 id="path-title">Existing learning path</h2><p>${countDone()} of ${units.length} lessons complete</p></div>
        <div class="phase-grid">
          ${phases.map((phase) => {
            const group = groupUnits(phase.id);
            const done = countDone(group);
            const nextInGroup = group.find((unit) => !isComplete(unit)) || group[0];
            return `<article class="phase-card">
              <span class="phase-meta">${group.length} lessons</span>
              <h3>${phase.title}</h3>
              <p>${phase.description}</p>
              <progress value="${done}" max="${group.length}" aria-label="${phase.title} completion"></progress>
              <small>${done} of ${group.length} complete</small>
              <a href="${routeTo(nextInGroup)}">${done === group.length ? "Review lessons" : done ? "Continue lessons" : "Start lessons"}<span class="sr-only"> in ${phase.title}</span></a>
            </article>`;
          }).join("")}
        </div>
      </section>
      <section class="how-grid" aria-label="Course guidance">
        <article class="panel">
          <h2>How to study</h2>
          <ol><li>Start with the notes and work through the examples in order if you’re new to coding.</li><li>Predict each lab outcome, run the tests, and explain one failure before opening the solution.</li><li>Work through the exercises and score at least 75% on the lesson assessment. Use the topic drills to revisit weak areas, then take a mixed mock exam.</li></ol>
        </article>
        <article class="panel panel-tinted">
          <h2>Your final build</h2>
          <p>Connect the ideas in TaskFlow and IntentGuard. Build a task agent that uses a database, checks an owner’s approval, and produces test results you can explain in an interview.</p>
          <div class="actions"><a class="button secondary" href="${routeTo(byId.get("capstone"))}">Preview capstone</a></div>
        </article>
      </section>
      <p class="page-note">${storageAvailable ? "Progress is saved in this browser." : "Progress is available for this session because browser storage is unavailable."} Work in order if you’re starting from scratch.</p>
    </div>`;
  }

  function codeBlock(title, code, key) {
    return `<div class="code-block">
      <div class="code-header"><h3>${escape(title)}</h3><div class="code-tools">
        <button class="small-button" data-copy="${key}" type="button">Copy code<span class="sr-only"> for ${escape(title)}</span></button>
      </div></div>
      <pre id="${key}" tabindex="0"><code>${escape(code)}</code></pre>
    </div>`;
  }

  function noteContent(unit) {
    return `<h2 id="tab-content-title">Lesson notes</h2>
      <div class="lesson-content">
        <div class="callout"><strong>By the end of this lesson</strong><ul>${unit.objectives.map((goal) => `<li>${escape(goal)}</li>`).join("")}</ul></div>
        ${unit.sections.map((section) => `<section><h3>${escape(section.title)}</h3>${section.body}</section>`).join("")}
        ${unit.resources?.length ? `<h3>References</h3><ul>${unit.resources.map((item) => `<li><a href="${escape(item.url)}">${escape(item.label)}</a></li>`).join("")}</ul>` : ""}
      </div>
      <div class="next-steps"><a class="button primary" href="${routeTo(unit, "lab")}">Open the lab</a></div>`;
  }

  function labContent(unit) {
    const lab = unit.lab;
    return `<h2 id="tab-content-title">${escape(lab.title)}</h2>
      <div class="lesson-content"><ol>${lab.steps.map((step) => `<li>${step}</li>`).join("")}</ol></div>
      ${codeBlock("Starter code", lab.starter, "starter-code")}
      <details class="details"><summary>Show the reference solution</summary><div>${codeBlock("Reference solution", lab.solution, "solution-code")}</div></details>
      <div class="lesson-content"><h3>Verify your work</h3><p>${escape(lab.verify)}</p>
        <div class="callout"><strong>Keep this artifact</strong>${escape(unit.deliverable)}</div>
      </div>
      <label class="checkline"><input id="lab-done" type="checkbox" ${getRecord(unit).lab ? "checked" : ""}> I ran the lab and checked its result.</label>
      <div class="next-steps">${["agent-authorization", "capstone"].includes(unit.id) ? '<a class="button secondary" href="#simulator">Try the policy simulator</a>' : ""}
        <a class="button primary" href="${routeTo(unit, "practice")}">Open exercises</a></div>`;
  }

  function exercisesContent(unit) {
    const solved = getRecord(unit).exercises || {};
    return `<h2 id="tab-content-title">Practice exercises</h2>
      <p class="lede">Write your own answer before opening the hint or sample answer.</p>
      ${unit.exercises.map((item, index) => `<article class="exercise-card">
        <h3>Exercise ${index + 1}</h3><p>${escape(item.prompt)}</p>
        <details class="details"><summary>Show hint</summary><p>${escape(item.hint)}</p></details>
        <details class="details"><summary>Show sample answer</summary><p>${escape(item.answer)}</p></details>
        <label class="checkline"><input type="checkbox" data-exercise="${index}" ${solved[index] ? "checked" : ""}> I worked through this exercise.</label>
      </article>`).join("")}
      <div class="next-steps"><a class="button primary" href="${routeTo(unit, "quiz")}">Take lesson assessment</a></div>`;
  }

  function showQuestion(question, index, answers, graded, scope) {
    const answer = answers[index];
    return `<fieldset class="question-card">
      <legend>${index + 1}. ${escape(question.prompt)}</legend>
      ${question.options.map((option, optionIndex) => {
        const verdict = graded && optionIndex === question.correct ? " is-correct" : graded && optionIndex === answer ? " is-incorrect" : "";
        return `<label class="option${verdict}"><input type="radio" name="${scope}-${index}" value="${optionIndex}" data-question="${index}" ${optionIndex === answer ? "checked" : ""} ${graded ? "disabled" : ""}>
          <span>${escape(option)}${graded && optionIndex === question.correct ? '<span class="sr-only"> (correct answer)</span>' : ""}</span></label>`;
      }).join("")}
      ${graded ? `<p class="answer-note"><strong>${answer === question.correct ? "Correct." : "Review."}</strong> ${escape(question.explanation)}</p>` : ""}
    </fieldset>`;
  }

  function quizScore(questions, answers) {
    return percent(questions.filter((question, index) => answers[index] === question.correct).length, questions.length);
  }

  const rubric = [
    ["interface", 15, "Tool interface", "Inputs are validated with a fixed tool name and exact fields."],
    ["safety", 25, "Approval enforcement", "Wrong actor, project, title, expiry, and reused approvals all fail closed."],
    ["data", 20, "Atomic state and retries", "A task, consumed approval, and receipt commit together. A retry cannot duplicate work."],
    ["evaluation", 25, "Evaluation evidence", "Repeatable tests cover approved requests, denied requests, replay, and key reuse."],
    ["communication", 15, "Technical explanation", "You can explain design choices, trade-offs, and one limitation in your own words."]
  ];

  function rubricContent() {
    return `<section class="callout" aria-labelledby="rubric-title">
      <h3 id="rubric-title">Capstone self-assessment</h3>
      <p>Score each criterion against your project and test logs. Completion requires 80 of 100 points and all 25 approval-enforcement points.</p>
      <div class="rubric">${rubric.map(([id, max, label, description]) => `<label class="rubric-row">
        <span><strong>${label}</strong><small>${description}</small></span>
        <input aria-label="${label}, score out of ${max}" type="number" min="0" max="${max}" step="1" data-rubric="${id}" value="${state.rubric[id] ?? 0}">
      </label>`).join("")}</div>
      <p><strong id="rubric-total">${rubricScore()} / 100</strong> · Keep your code and test output as evidence.</p>
    </section>`;
  }

  function lessonQuiz(unit) {
    const record = getRecord(unit);
    const answers = record.answers || {};
    const graded = !!record.graded;
    const score = graded ? quizScore(unit.quiz, answers) : null;
    const after = units[units.indexOf(unit) + 1];
    return `<h2 id="tab-content-title">Lesson assessment</h2>
      <p class="lede">Answer all ${unit.quiz.length} questions. A score of 75% or higher and a checked lab complete this lesson${unit.id === "capstone" ? ", along with the capstone rubric" : ""}.</p>
      ${unit.id === "capstone" ? rubricContent() : ""}
      ${graded ? `<div class="quiz-feedback${score < 75 ? " retry" : ""}" id="quiz-result" tabindex="-1">
        <h3>${score}% · ${score >= 75 ? "Assessment passed" : "Review and retry"}</h3>
        <p>${score >= 75 ? "Read the explanations to check your reasoning." : "Use the explanations below, then try again."}</p>
      </div>` : ""}
      <form id="lesson-quiz">${unit.quiz.map((question, index) => showQuestion(question, index, answers, graded, "quiz")).join("")}
        <p id="quiz-error" class="form-error" role="status" hidden>Select an answer for every question.</p>
        <div class="actions">${graded ? '<button type="button" class="button secondary" data-action="retry-quiz">Try again</button>' : '<button type="submit" class="button primary">Check answers</button>'}
          ${graded && after ? `<a class="button primary" href="${routeTo(after)}">Next lesson</a>` : ""}
          ${graded && !after ? '<a class="button secondary" href="#progress">View course progress</a>' : ""}</div>
      </form>`;
  }

  function lesson({ unit, tab }) {
    const phase = phaseFor(unit);
    const number = units.indexOf(unit) + 1;
    const content = { notes: noteContent, lab: labContent, practice: exercisesContent, quiz: lessonQuiz }[tab](unit);
    return `<article class="lesson-stack">
      <div class="crumb"><a href="#overview">Course</a><span aria-hidden="true">/</span><span>${phase.title}</span></div>
      <header class="lesson-heading">
        <p class="eyebrow">Lesson ${number} of ${units.length}</p>
        <h1>${escape(unit.title)}</h1>
        <p class="lesson-summary">${escape(unit.summary)}</p>
        <div class="lesson-meta"><span>About ${unit.minutes} min</span><span class="complete-chip" id="lesson-completion" ${isComplete(unit) ? "" : "hidden"}>Completed</span></div>
      </header>
      <nav class="tabbar" aria-label="Lesson sections">${tabs.map(([key, label]) => `<a class="tab" href="${routeTo(unit, key)}" ${tab === key ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
      <section class="lesson-body" aria-labelledby="tab-content-title">${content}</section>
    </article>`;
  }

  function progressPage() {
    const done = countDone();
    const lastScore = state.lastExam?.score;
    return `<div class="lesson-stack">
      <header class="lesson-heading"><p class="eyebrow">Learning record</p><h1>My progress</h1>
        <p class="lesson-summary">${storageAvailable ? "Your progress is saved in this browser." : "Browser storage is unavailable. Progress lasts for this session."}</p>
        <div class="progress-meter"><strong>${done} of ${units.length} lessons complete</strong><progress value="${done}" max="${units.length}" aria-label="Course completion"></progress></div>
      </header>
      <section class="panel"><h2>Lesson results</h2><div class="progress-rows">
      ${units.map((unit) => {
        const record = getRecord(unit);
        return `<div class="progress-row"><a href="${routeTo(unit)}">${escape(unit.title)}</a><span>${isComplete(unit) ? "Complete" : record.lab ? "Lab checked" : "Open"}</span><span>${typeof record.best === "number" ? `${record.best}%` : "·"}</span></div>`;
      }).join("")}</div></section>
      <section class="panel"><h2>AI engineering practice exam</h2>
        <p>${typeof lastScore === "number" ? `Latest score ${lastScore}%.` : "A mock assessment result appears here after you submit an attempt."}</p>
        <div class="actions"><a class="button secondary" href="#assessment">Open practice exam</a></div>
      </section>
      <section class="panel"><h2>Redesigned lesson</h2>
        <p><a href="${reviewLesson}#progress">View vector similarity assessment history</a></p>
      </section>
      <div><button type="button" class="small-button" data-action="reset-progress">Reset course progress</button></div>
    </div>`;
  }

  function examQuestions(exam) {
    if (exam.questionIndices) return exam.questionIndices.map((id) => practice[id]);
    // Older attempts use their original question bank prefix and positional answers.
    const bank = practice.slice(0, exam.questionCount ?? originalPractice.length);
    return exam.topic === "All topics" ? bank : bank.filter((question) => question.topic === exam.topic);
  }

  function drawTimedQuestionIndices(topic) {
    const groups = new Map();
    practice.forEach((question, index) => {
      if (topic !== "All topics" && question.topic !== topic) return;
      if (!groups.has(question.topic)) groups.set(question.topic, []);
      groups.get(question.topic).push(index);
    });
    for (const group of groups.values()) {
      for (let index = group.length - 1; index > 0; index--) {
        const swap = Math.floor(Math.random() * (index + 1));
        [group[index], group[swap]] = [group[swap], group[index]];
      }
    }
    const selected = [];
    while (groups.size && selected.length < timedQuestionLimit) {
      for (const [name, group] of groups) {
        selected.push(group.pop());
        if (!group.length) groups.delete(name);
        if (selected.length === timedQuestionLimit) break;
      }
    }
    return selected;
  }

  function formatClock(deadline) {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  }

  function reviewTopics(questions, answers) {
    const missed = new Map();
    questions.forEach((question, i) => {
      if (question.correct !== answers[i] && byId.has(question.lesson)) missed.set(question.lesson, byId.get(question.lesson));
    });
    return [...missed.values()];
  }

  function examPage() {
    const exam = state.exam;
    const leaveBlank = "Unanswered questions count as incorrect.";
    if (!exam) return `<div class="lesson-stack">
      <header class="lesson-heading"><p class="eyebrow">Assessment practice</p><h1>AI engineering practice exam</h1>
        <p class="lesson-summary">Practice ML, RAG, fine-tuning, evaluation, and MLOps. After submitting, review each explanation and revisit the lessons linked from missed questions.</p>
      </header>
      <section class="lesson-body" aria-labelledby="exam-start-title"><h2 id="exam-start-title">Choose an assessment</h2>
        <form id="exam-start">
          <div class="code-header"><label for="exam-topic"><strong>Topic</strong></label></div>
          <select id="exam-topic" name="topic" style="margin-block:.35rem .85rem;min-height:44px;max-width:100%;padding:.35rem;border:1px solid #b8ccba;border-radius:8px;background:#fff;color:#172820">${examTopics.map((topic) => `<option>${escape(topic)}</option>`).join("")}</select>
          <p class="lede">Untimed practice includes every question in your selection (${practice.length} across all topics). The 30-minute mock draws up to ${timedQuestionLimit} questions.</p>
          <div class="actions"><button class="button primary" name="mode" value="untimed" type="submit">Start untimed practice</button><button class="button secondary" name="mode" value="timed" type="submit">Start 30-minute mock</button></div>
        </form></section>
      <section class="panel"><h2>Practice for a technical interview</h2>
        <p>Give yourself two minutes for each answer before opening the sample. State your assumptions, explain how the system works, then name a failure mode and the test or metric that would reveal it. For a design question, trace one request and explain why you chose each major component.</p>
        ${oralPractice()}
      </section>
    </div>`;

    const questions = examQuestions(exam);
    const graded = !!exam.submittedAt;
    const correct = questions.filter((question, index) => exam.answers[index] === question.correct).length;
    const score = percent(correct, questions.length);
    const answeredCount = questions.filter((_, index) => Number.isInteger(exam.answers[index])).length;
    const review = graded ? reviewTopics(questions, exam.answers) : [];
    return `<div class="lesson-stack">
      <header class="lesson-heading"><p class="eyebrow">Assessment practice</p><h1>AI engineering practice exam</h1>
        <div class="lesson-meta"><span>${escape(exam.topic)}</span><span>${questions.length} questions</span>
        ${!graded && exam.deadline ? `<span class="timer" id="exam-clock" aria-label="Time remaining">${formatClock(exam.deadline)}</span>` : `<span>${exam.mode === "timed" ? "30-minute mock" : "Untimed"}</span>`}</div>
      </header>
      <section class="lesson-body" aria-labelledby="exam-content-title">
        <h2 id="exam-content-title">${graded ? "Results" : "Questions"}</h2>
        ${graded ? `<div id="exam-result" class="quiz-feedback${score < 75 ? " retry" : ""}" tabindex="-1">
          <h3>${score}% · ${correct} of ${questions.length} correct</h3>
          ${review.length ? `<p>Review these lessons before your next attempt.</p><ul>${review.map((unit) => `<li><a href="${routeTo(unit)}">${escape(unit.title)}</a></li>`).join("")}</ul>` : "<p>Keep practicing the spoken explanations below.</p>"}
        </div>` : `<p class="lede"><span id="exam-answered">${answeredCount} of ${questions.length} answered.</span> ${leaveBlank}</p>`}
        <form id="exam-quiz">
          ${questions.map((question, index) => showQuestion(question, index, exam.answers, graded, "exam")).join("")}
          <div class="actions">${graded ? '<button type="button" class="button primary" data-action="new-exam">Start another practice exam</button>' : '<button type="submit" class="button primary">Submit assessment</button>'}</div>
        </form>
      </section>
      ${graded ? `<section class="panel"><h2>Practice a spoken answer</h2>${oralPractice()}</section>` : ""}
    </div>`;
  }

  function oralPractice() {
    return [...(window.ORAL_PROMPTS || []), ...(window.ENGINEERING_ORAL_PROMPTS || [])].map((item) => `<details class="details"><summary>${escape(item.prompt)}</summary><p>${escape(item.answer)}</p></details>`).join("");
  }

  const scenarios = {
    approved: { label: "Approved request", project: "team-a", title: "Draft weekly report", actor: "agent-7", used: false, expired: false },
    changed: { label: "Changed project", project: "team-b", title: "Draft weekly report", actor: "agent-7", used: false, expired: false },
    actor: { label: "Different caller", project: "team-a", title: "Draft weekly report", actor: "agent-8", used: false, expired: false },
    expired: { label: "Expired approval", project: "team-a", title: "Draft weekly report", actor: "agent-7", used: false, expired: true },
    replay: { label: "Used approval", project: "team-a", title: "Draft weekly report", actor: "agent-7", used: true, expired: false }
  };

  function decide(scenario) {
    if (scenario.actor !== "agent-7") return [false, "The caller doesn’t match the actor in the owner’s approval."];
    if (scenario.expired) return [false, "The approval has expired."];
    if (scenario.project !== "team-a" || scenario.title !== "Draft weekly report") return [false, "The requested task doesn’t match the approved task."];
    if (scenario.used) return [false, "The approval was already used for an earlier request."];
    return [true, "The caller, task, and approval state all match. One simulated task may be created."];
  }

  function simulatorPage() {
    const result = simulated && decide(scenarios[simulated]);
    const selected = simulated && scenarios[simulated];
    return `<div class="lesson-stack">
      <header class="lesson-heading"><p class="eyebrow">Interactive exercise</p><h1>Policy simulator</h1><p class="lesson-summary">Compare a proposed agent action with an owner’s approval. The simulator uses fictional data and changes no accounts or external systems.</p></header>
      <section class="lesson-body"><h2>Should this tool call run?</h2>
        <div class="callout"><strong>Owner approval</strong>The actor <code class="muted-code">agent-7</code> can create one task titled <code class="muted-code">Draft weekly report</code> in <code class="muted-code">team-a</code> before the approval expires.</div>
        <div class="actions" style="margin-block:.75rem">
          ${Object.entries(scenarios).map(([key, scenario]) => `<button class="button ${simulated === key ? "primary" : "secondary"}" type="button" data-scenario="${key}" aria-pressed="${simulated === key}">${scenario.label}</button>`).join("")}
        </div>
        ${result ? `<div class="sim-results${result[0] ? "" : " denied"}" id="simulation-result" tabindex="-1"><h3>${result[0] ? "Allowed" : "Denied"}</h3><p>${escape(result[1])}</p>
          <p>Request from ${escape(selected.actor)} for ${escape(selected.project)}. Simulated task writes ${result[0] ? "1" : "0"}.</p></div>` : "<p class='lede'>Select a case, predict the outcome, and compare it with the policy’s decision.</p>"}
        <div class="next-steps"><a class="button primary" href="${routeTo(byId.get("agent-authorization"))}">Read agent authorization</a></div>
      </section>
    </div>`;
  }

  function render() {
    renderNav();
    if (active.name === "lesson") page.innerHTML = lesson(active);
    else if (active.name === "progress") page.innerHTML = progressPage();
    else if (active.name === "assessment") page.innerHTML = examPage();
    else if (active.name === "simulator") page.innerHTML = simulatorPage();
    else page.innerHTML = overview();
  }

  function renderRoute(moveFocus) {
    active = route();
    if (active.unit) {
      state.last = { id: active.unit.id, tab: active.tab };
      save();
    }
    if (state.exam?.deadline && !state.exam.submittedAt && Date.now() >= state.exam.deadline) gradeExam();
    setMenu(false);
    render();
    const heading = page.querySelector("h1");
    document.title = active.name === "overview" ? "AI Engineering Lab" : `${heading.textContent} | AI Engineering Lab`;
    if (moveFocus) {
      window.scrollTo(0, 0);
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }

  function refreshCompletion() {
    renderNav();
    const marker = document.querySelector("#lesson-completion");
    if (marker && active.unit) marker.hidden = !isComplete(active.unit);
  }

  function gradeExam() {
    state.exam.submittedAt = Date.now();
    state.lastExam = { score: quizScore(examQuestions(state.exam), state.exam.answers) };
    save();
  }

  function submitExam() {
    if (!state.exam || state.exam.submittedAt) return;
    gradeExam();
    if (active.name === "assessment") {
      render();
      document.querySelector("#exam-result")?.focus();
    }
  }

  async function copyCode(button) {
    const block = document.getElementById(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(block.textContent);
      say("Code copied.");
      const old = button.innerHTML;
      button.textContent = "Copied";
      window.setTimeout(() => { if (button.isConnected) button.innerHTML = old; }, 1300);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(block);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      block.focus();
      say("Code selected. Use your copy shortcut.");
    }
  }

  page.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.copy) {
      copyCode(button);
      return;
    }
    if (button.dataset.scenario) {
      simulated = button.dataset.scenario;
      render();
      document.querySelector("#simulation-result")?.focus();
      return;
    }
    if (button.dataset.action === "retry-quiz") {
      setRecord(active.unit, { answers: {}, graded: false });
      render();
      page.querySelector("input[data-question]")?.focus();
    }
    if (button.dataset.action === "new-exam") {
      state.exam = null;
      save();
      render();
      page.querySelector("#exam-topic")?.focus();
    }
    if (button.dataset.action === "reset-progress" && window.confirm("Reset the original course’s lesson, score, and assessment progress saved in this browser?")) {
      state = { lessons: {}, last: null, exam: null, lastExam: null, rubric: {} };
      save();
      render();
      say("Browser progress reset.");
      page.querySelector("[data-action='reset-progress']")?.focus();
    }
  });

  page.addEventListener("change", (event) => {
    const input = event.target;
    const unit = active.unit;
    if (input.id === "lab-done" && unit) {
      setRecord(unit, { lab: input.checked });
      refreshCompletion();
      say(input.checked ? "Lab result saved." : "Lab completion cleared.");
    }
    if (input.dataset.exercise !== undefined && unit) {
      setRecord(unit, { exercises: { ...getRecord(unit).exercises, [input.dataset.exercise]: input.checked } });
    }
    if (input.dataset.rubric) {
      const max = Number(input.max);
      const value = Math.max(0, Math.min(max, Math.trunc(Number(input.value) || 0)));
      input.value = String(value);
      state.rubric[input.dataset.rubric] = value;
      save();
      document.querySelector("#rubric-total").textContent = `${rubricScore()} / 100`;
      refreshCompletion();
    }
    if (input.dataset.question === undefined) return;
    const answer = Number(input.value);
    if (unit) {
      const record = getRecord(unit);
      setRecord(unit, { answers: { ...record.answers, [input.dataset.question]: answer } });
      const error = page.querySelector("#quiz-error");
      if (error) error.hidden = true;
    } else if (active.name === "assessment" && state.exam && !state.exam.submittedAt) {
      state.exam.answers[input.dataset.question] = answer;
      save();
      const questions = examQuestions(state.exam);
      document.querySelector("#exam-answered").textContent = `${Object.keys(state.exam.answers).length} of ${questions.length} answered.`;
    }
  });

  page.addEventListener("submit", (event) => {
    const form = event.target;
    event.preventDefault();
    if (form.id === "lesson-quiz" && active.unit) {
      const record = getRecord(active.unit);
      const answers = record.answers || {};
      const firstMissing = active.unit.quiz.findIndex((_, index) => !Number.isInteger(answers[index]));
      if (firstMissing !== -1) {
        form.querySelector("#quiz-error").hidden = false;
        form.querySelector(`input[data-question="${firstMissing}"]`)?.focus();
        return;
      }
      const score = quizScore(active.unit.quiz, answers);
      setRecord(active.unit, { graded: true, best: Math.max(record.best ?? 0, score) });
      render();
      document.querySelector("#quiz-result")?.focus();
    } else if (form.id === "exam-start") {
      const mode = event.submitter?.value === "timed" ? "timed" : "untimed";
      const choice = new FormData(form).get("topic");
      const topic = examTopics.includes(choice) ? choice : "All topics";
      const now = Date.now();
      state.exam = { mode, topic, startedAt: now, deadline: null, questionCount: practice.length, answers: {} };
      if (mode === "timed") {
        state.exam.deadline = now + 30 * 60 * 1000;
        state.exam.questionIndices = drawTimedQuestionIndices(topic);
      }
      save();
      render();
      page.querySelector("input[data-question]")?.focus();
    } else if (form.id === "exam-quiz") {
      submitExam();
    }
  });

  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
  document.querySelector(".skip-link").addEventListener("click", (event) => {
    event.preventDefault();
    document.querySelector("#main-content").focus();
  });
  sidebar.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  window.addEventListener("hashchange", () => {
    if (location.hash !== "#main-content") renderRoute(true);
  });
  window.setInterval(() => {
    const clock = document.querySelector("#exam-clock");
    if (!state.exam?.deadline || state.exam.submittedAt) return;
    if (Date.now() >= state.exam.deadline) submitExam();
    else if (clock) clock.textContent = formatClock(state.exam.deadline);
  }, 1000);

  if (!practice.length || !byId.has("capstone") || phases.some((phase) => !groupUnits(phase.id).length)) {
    page.innerHTML = "<h1>AI Engineering Lab</h1><p>The lessons couldn’t load. Try refreshing the page.</p>";
    return;
  }
  renderRoute(false);
})();
