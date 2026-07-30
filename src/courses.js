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
