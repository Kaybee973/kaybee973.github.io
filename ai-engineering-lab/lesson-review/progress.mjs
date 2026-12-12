export const progressPrefix = "ai-engineering-lab:lesson-review:vector-similarity:v1:";
const attemptPrefix = progressPrefix + "attempt:";

export function createProgress(storage = null) {
  let available = storage !== null;
  const memory = new Map();

  function refresh() {
    if (!available) return;
    try {
      for (let i = 0; i < storage.length; i += 1) {
        const key = storage.key(i);
        if (!key?.startsWith(progressPrefix)) continue;
        try {
          memory.set(key, JSON.parse(storage.getItem(key)));
        } catch {
          // Ignore the malformed record and read the rest of the learner's history.
        }
      }
    } catch {
      available = false;
    }
  }

  function write(key, value) {
    memory.set(key, value);
    if (!available) return;
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch {
      available = false;
    }
  }

  return {
    read() {
      refresh();
      return {
        started: memory.get(progressPrefix + "started") === true,
        completed: memory.get(progressPrefix + "completed") === true,
        attempts: [...memory].filter(([key]) => key.startsWith(attemptPrefix))
          .map(([, value]) => value)
          .filter((value) => typeof value?.id === "string" && Number.isFinite(value.submittedAt)
            && Array.isArray(value.items) && value.items.length > 0
            && value.items.every((item) => typeof item?.questionId === "string"
              && typeof item.concept === "string" && typeof item.correct === "boolean"))
          .sort((a, b) => a.submittedAt - b.submittedAt || a.id.localeCompare(b.id)),
        available
      };
    },
    start() {
      write(progressPrefix + "started", true);
    },
    complete(value = true) {
      write(progressPrefix + "completed", value);
    },
    record(attempt) {
      write(attemptPrefix + attempt.id, attempt);
    }
  };
}
