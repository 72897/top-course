import { expect, test } from "vitest";
import { flatten, selectCourses } from "./courses";

const course = (id, title, description = "") => ({ id, title, description });
const courses = flatten({
  Design: [course("1", "Figma basics", "draw screens"), course("2", "Colour")],
  Business: [course("3", "Accounting"), course("1", "Figma basics")],
});
const options = { category: "All", query: "", sort: "", savedOnly: false, saved: [] };
const ids = (change) => selectCourses(courses, { ...options, ...change }).map((c) => c.id);

test("flatten keeps each course once and remembers its category", () => {
  expect(courses.map((c) => [c.id, c.category])).toEqual([["1", "Design"], ["2", "Design"], ["3", "Business"]]);
  expect(flatten(undefined)).toEqual([]);
});
test("search looks at the title and the description", () => {
  expect(ids({ query: "FIGMA screens" })).toEqual(["1"]);
  expect(ids({ query: "nothing" })).toEqual([]);
});
test("category and saved courses work together", () => {
  expect(ids({ category: "Design", savedOnly: true, saved: ["2", "3"] })).toEqual(["2"]);
});
test("sorting by title", () => {
  expect(ids({ sort: "az" })).toEqual(["3", "2", "1"]);
  expect(ids({ sort: "za" })).toEqual(["1", "2", "3"]);
});
