import { progressPrefix as pilotPrefix } from "../lesson-review/progress.mjs";

export const progressPrefix = "ai-engineering-lab:curriculum:v1:";
const courseKey = "ai-engineering-lab-progress-v1";
const pilotLessonId = "cosine-similarity";
const legacyCourseKey = `${progressPrefix}legacy:course`;
const legacyPilotPrefix = `${progressPrefix}legacy:pilot:`;
const lessonPrefix = `${progressPrefix}lesson:`;
const attemptPrefix = `${progressPrefix}attempt:`;
const editionPrefix = `${progressPrefix}edition:`;

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isId = (value) => typeof value === "string" && value.trim().length > 0;

function readJSON(raw) {
  if (raw === undefined) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function isCourse(value) {
  return isRecord(value) && isRecord(value.lessons);
}

function isItem(item) {
  return isRecord(item) && isId(item.questionId) && isId(item.concept) && typeof item.correct === "boolean"
    && (item.explanation === undefined || (Array.isArray(item.explanation)
      && item.explanation.every((paragraph) => typeof paragraph === "string")))
    && (item.options === undefined || (Array.isArray(item.options) && item.options.every((option) => isRecord(option)
      && typeof option.text === "string" && typeof option.rationale === "string" && typeof option.correct === "boolean")));
}

function isAttempt(value) {
  return isRecord(value) && isId(value.id) && isId(value.kind)
    && Number.isFinite(value.submittedAt) && Math.abs(value.submittedAt) <= 8.64e15
    && Array.isArray(value.items) && value.items.length > 0
    && (value.tier === undefined || typeof value.tier === "string") && value.items.every(isItem)
    && new Set(value.items.map((item) => item.questionId)).size === value.items.length;
}

function isCurriculumAttempt(value) {
  return isAttempt(value) && isId(value.scope);
}

function attemptsFor(records, prefix, accepts) {
  const attempts = [];
  for (const [key, value] of records) {
    if (key.startsWith(prefix) && accepts(value) && key === `${prefix}${value.id}`) attempts.push(value);
  }
  return attempts.sort((a, b) => a.submittedAt - b.submittedAt || a.id.localeCompare(b.id));
}

function activityKey(id, field) {
  return `${lessonPrefix}${encodeURIComponent(id)}:${field}`;
}

function lessonActivity(records, pilot) {
  const lessons = new Map();
  if (pilot.started || pilot.completed) {
    lessons.set(pilotLessonId, { started: pilot.started || pilot.completed, completed: pilot.completed });
  }
  for (const [key, value] of records) {
    if (!key.startsWith(lessonPrefix) || typeof value !== "boolean") continue;
    const [encodedId, field] = key.slice(lessonPrefix.length).split(":");
    if (field !== "started" && field !== "completed") continue;
    try {
      const id = decodeURIComponent(encodedId);
      if (!isId(id) || key !== activityKey(id, field)) continue;
      const lesson = lessons.get(id) ?? { started: false, completed: false };
      lesson[field] = value;
      lessons.set(id, lesson);
    } catch {
      // A malformed key should not prevent other activity from loading.
    }
  }
  return Object.fromEntries(lessons);
}

export function createProgress(storage = null, { editions = [] } = {}) {
  let cached = new Map();
  const pending = new Map();
  let available = storage !== null;

  function refresh() {
    available = storage !== null;
    if (!storage) return false;
    try {
      const snapshot = new Map();
      const keys = new Set([courseKey]);
      for (let index = 0, count = storage.length; index < count; index += 1) {
        const key = storage.key(index);
        if (key?.startsWith(progressPrefix) || key?.startsWith(pilotPrefix)) keys.add(key);
      }
      for (const key of keys) {
        const raw = storage.getItem(key);
        if (raw !== null) snapshot.set(key, raw);
      }
      cached = snapshot;
      return true;
    } catch {
      available = false;
      return false;
    }
  }

  function save(key, raw) {
    if (cached.get(key) === raw) {
      pending.delete(key);
      return;
    }
    pending.set(key, raw);
    if (!available) return;
    try {
      storage.setItem(key, raw);
      cached.set(key, raw);
      pending.delete(key);
    } catch {
      available = false;
    }
  }

  function mirror(source, target, accepts, appendOnly = false) {
    const raw = cached.get(source);
    if (!accepts(readJSON(raw))) return;
    if (appendOnly && accepts(readJSON(cached.get(target)))) return;
    save(target, raw);
  }

  function migrate() {
    // Each copy commits independently, leaving the original record available if a write fails.
    mirror(courseKey, legacyCourseKey, isCourse);
    for (const field of ["started", "completed"]) {
      mirror(`${pilotPrefix}${field}`, `${legacyPilotPrefix}${field}`, (value) => typeof value === "boolean");
    }
    const sourcePrefix = `${pilotPrefix}attempt:`;
    for (const key of cached.keys()) {
      if (!key.startsWith(sourcePrefix)) continue;
      const id = key.slice(sourcePrefix.length);
      mirror(key, `${legacyPilotPrefix}attempt:${id}`, (value) => isAttempt(value) && value.id === id, true);
    }
  }

  function sync() {
    const refreshed = refresh();
    // Freeze earlier reading evidence before a revised lesson can change the same activity keys.
    if (refreshed) {
      for (const edition of editions) {
        const key = editionPrefix + edition.id;
        if (isRecord(readJSON(cached.get(key) ?? pending.get(key)))) continue;
        const snapshot = Object.fromEntries(edition.lessons.map(({ id }) => [id, {
          started: readJSON(cached.get(activityKey(id, "started"))) === true,
          completed: readJSON(cached.get(activityKey(id, "completed"))) === true
        }]));
        save(key, JSON.stringify(snapshot));
      }
    }
    for (const [key, raw] of pending) {
      if (key.startsWith(attemptPrefix) && isCurriculumAttempt(readJSON(cached.get(key)))) pending.delete(key);
      else if (key.startsWith(editionPrefix) && isRecord(readJSON(cached.get(key)))) pending.delete(key);
      else save(key, raw);
    }
    migrate();

  }

  return {
    read() {
      sync();
      const records = new Map([...cached, ...pending].map(([key, raw]) => [key, readJSON(raw)]));
      const pilot = {
        lessonId: pilotLessonId,
        started: records.get(`${legacyPilotPrefix}started`) === true,
        completed: records.get(`${legacyPilotPrefix}completed`) === true,
        attempts: attemptsFor(records, `${legacyPilotPrefix}attempt:`, isAttempt)
      };
      const course = records.get(legacyCourseKey);
      const snapshots = Object.fromEntries(editions.map(({ id }) => [id, records.get(editionPrefix + id)]));
      const lessons = lessonActivity(records, pilot);
      for (const edition of editions) {
        for (const { from, to } of edition.splits ?? []) {
          const prior = snapshots[edition.id]?.[from];
          if ((prior?.started || prior?.completed) && !Object.hasOwn(lessons, to)) {
            lessons[to] = { started: true, completed: false };
          }
        }
      }
      return {
        available,
        lessons,
        attempts: attemptsFor(records, attemptPrefix, isCurriculumAttempt),
        editions: snapshots,
        legacy: { course: isCourse(course) ? course : null, pilot }
      };
    },
    start(lessonId) {
      sync();
      save(activityKey(lessonId, "started"), JSON.stringify(true));
    },
    complete(lessonId, value = true) {
      sync();
      save(activityKey(lessonId, "started"), JSON.stringify(true));
      save(activityKey(lessonId, "completed"), JSON.stringify(value));
    },
    record(attempt) {
      if (!isCurriculumAttempt(attempt)) throw new TypeError("Invalid curriculum attempt.");
      sync();
      const key = `${attemptPrefix}${attempt.id}`;
      if (isCurriculumAttempt(readJSON(pending.get(key) ?? cached.get(key)))) return false;
      save(key, JSON.stringify(attempt));
      return true;
    }
  };
}
