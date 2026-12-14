import { statusFor } from "./assessment.mjs";

export function createCurriculum(roadmap, publications) {
  const entries = new Map(roadmap.map((phase, index) => [phase.id, { ...phase, number: index + 1 }]));
  const published = new Map();
  const routes = new Map();
  for (const publication of publications) {
    const entry = entries.get(publication.id);
    if (!entry || published.has(publication.id)) throw new Error(`Unknown or duplicate phase ${publication.id}`);
    const phase = { ...publication, ...entry };
    const scopes = new Map(phase.scopes.map((scope) => [scope.id, scope]));
    for (const lesson of [null, ...phase.lessons]) {
      const id = lesson?.id ?? phase.id;
      const scope = scopes.get(id);
      if (!scope || routes.has(id)) throw new Error(`Missing assessment or duplicate curriculum route ${id}`);
      routes.set(id, { phase, lesson, scope });
    }
    published.set(phase.id, phase);
  }
  return {
    phases: [...entries.values()].map((entry) => ({ ...entry, publication: published.get(entry.id) })),
    route(id, anchor = "") {
      const route = routes.get(id);
      const destination = route?.phase.redirects?.find((redirect) => redirect.from === id && redirect.anchors.includes(anchor));
      return destination ? routes.get(destination.to) : route;
    }
  };
}

export function activityFor(phase, id, lessons) {
  if (id !== phase.id) return lessons[id] ?? {};
  const activity = phase.lessons.map((lesson) => lessons[lesson.id]);
  return {
    started: activity.some((entry) => entry?.started || entry?.completed),
    completed: activity.every((entry) => entry?.completed)
  };
}

export function phaseStatus(phase, scope, record) {
  return statusFor(scope, activityFor(phase, scope.id, record.lessons), attemptsForPhase(phase, record.attempts));
}

export function attemptsForPhase(phase, attempts) {
  const ids = new Set([...phase.scopes.map(({ id }) => id), ...(phase.evidenceScopes ?? [])]);
  return attempts.filter((attempt) => ids.has(attempt.scope));
}

export function previousStatus(phase, scope, record) {
  const edition = phase.previousEdition;
  const previous = edition?.scopes.find((entry) => entry.id === scope.id);
  const saved = edition && record.editions?.[edition.id];
  if (!previous || !saved) return null;
  const attempts = record.attempts.filter((attempt) => attempt.bankVersion === edition.bankVersion
    && edition.scopes.some((entry) => entry.id === attempt.scope));
  const status = statusFor(previous, activityFor({ ...phase, lessons: edition.lessons }, scope.id, saved), attempts);
  return status === "Not started" ? null : status;
}
