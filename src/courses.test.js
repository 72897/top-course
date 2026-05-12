import { expect, test } from "vitest";
import * as rules from "./courses";

const { flatten, selectCourses } = rules;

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
test("courses are counted per category", () => {
  expect(rules.countByCategory(courses)).toEqual({ All: 3, Design: 2, Business: 1 });
  expect(rules.countByCategory([])).toEqual({ All: 0 });
});
test("a course has one stage, and an empty stage removes it", () => {
  let progress = rules.setStage({}, "1", "planned");
  progress = rules.setStage(progress, "2", "done");
  progress = rules.setStage(progress, "1", "done");
  expect(rules.progressText(progress)).toBe("2 finished");
  expect(rules.setStage(progress, "1", "")).toEqual({ 2: "done" });
  expect(rules.setStage({}, "1", "constructor")).toEqual({});
  expect(rules.progressText({})).toBe("");
});
test("searched words are marked and the text stays complete", () => {
  expect(rules.highlight("Learn C++ and C", "c++")).toEqual([
    { text: "Learn ", hit: false },
    { text: "C++", hit: true },
    { text: " and C", hit: false },
  ]);
  expect(rules.highlight("React", "")).toEqual([{ text: "React", hit: false }]);
  expect(rules.highlight("Banana", "an na").map((part) => part.text).join("")).toBe("Banana");
});
test("the study plan has only saved courses, with stage and note", () => {
  expect(rules.studyPlan(courses, ["2", "3"], { 3: "started" }, { 2: "after exams" })).toBe(
    "My study plan\n- Colour\n  Note: after exams\n- Accounting (in progress)"
  );
  expect(rules.studyPlan(courses, [])).toBe("");
});
