/** Turns the API's { category: [course] } answer into one list without duplicates. */
export function flatten(data) {
  const byId = new Map();
  for (const [category, list] of Object.entries(data ?? {})) {
    for (const course of list) if (!byId.has(course.id)) byId.set(course.id, { ...course, category });
  }
  return [...byId.values()];
}

export function selectCourses(courses, { category, query, sort, savedOnly, saved }) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const list = courses.filter((course) => {
    const text = `${course.title} ${course.description}`.toLowerCase();
    return (
      (category === "All" || course.category === category) &&
      (!savedOnly || saved.includes(course.id)) &&
      words.every((word) => text.includes(word))
    );
  });
  if (sort === "az") list.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "za") list.sort((a, b) => b.title.localeCompare(a.title));
  return list;
}

/** { All: 12, Design: 4, ... } so nobody opens an empty category. */
export function countByCategory(courses) {
  const counts = { All: courses.length };
  for (const { category } of courses) counts[category] = (counts[category] ?? 0) + 1;
  return counts;
}

export const STAGES = { "": "Not started", planned: "Planned", started: "In progress", done: "Finished" };

/** progress is { [courseId]: stage }. Only real stages are kept, so damaged data cannot break the page. */
export function setStage(progress, id, stage) {
  const { [id]: _old, ...rest } = progress;
  return stage && Object.hasOwn(STAGES, stage) ? { ...rest, [id]: stage } : rest;
}

export function progressText(progress) {
  const count = (stage) => Object.values(progress).filter((item) => item === stage).length;
  return Object.entries(STAGES)
    .filter(([stage]) => stage && count(stage))
    .map(([stage, label]) => `${count(stage)} ${label.toLowerCase()}`)
    .join(", ");
}

/** Splits a text into [{ text, hit }] parts. The query is never used as a pattern, so "c++" is safe. */
export function highlight(text, query) {
  const words = [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))].sort((a, b) => b.length - a.length);
  const lower = text.toLowerCase();
  const parts = [];
  let plain = "";
  for (let i = 0; i < text.length; ) {
    const word = words.find((item) => lower.startsWith(item, i));
    if (!word) {
      plain += text[i++];
      continue;
    }
    if (plain) parts.push({ text: plain, hit: false });
    plain = "";
    parts.push({ text: text.slice(i, i + word.length), hit: true });
    i += word.length;
  }
  if (plain) parts.push({ text: plain, hit: false });
  return parts;
}

export function studyPlan(courses, saved, progress = {}, notes = {}) {
  const lines = courses
    .filter((course) => saved.includes(course.id))
    .map((course) => {
      const stage = progress[course.id] ? ` (${STAGES[progress[course.id]].toLowerCase()})` : "";
      const note = notes[course.id] ? `\n  Note: ${notes[course.id]}` : "";
      return `- ${course.title}${stage}${note}`;
    });
  return lines.length ? ["My study plan", ...lines].join("\n") : "";
}
