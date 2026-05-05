import React, { useEffect, useMemo, useState } from "react";
import Navbar from "./Components/Navbar";
import Filter from "./Components/Filter";
import Cards from "./Components/Cards";
import CourseDialog from "./Components/CourseDialog";
import Spinner from "./Components/Spinner";
import { apiUrl, filterData } from "./data.js";
import { countByCategory, flatten, progressText, selectCourses, setStage } from "./courses.js";

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

const App = () => {
  const [courses, setCourses] = useState([]);
  const [status, setStatus] = useState("loading");
  const [saved, setSaved] = useState(() => read("savedCourses", []));
  const [progress, setProgress] = useState(() => read("courseProgress", {}));
  const [notes, setNotes] = useState(() => read("courseNotes", {}));
  const [open, setOpen] = useState(null);
  const [filters, setFilters] = useState({
    category: filterData[0].title,
    query: "",
    sort: "",
    savedOnly: false,
  });

  const fetchData = async () => {
    setStatus("loading");
    try {
      const res = await fetch(apiUrl);
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const list = flatten((await res.json()).data);
      setCourses(list);
      setStatus("ready");
      const wanted = new URLSearchParams(window.location.search).get("course");
      setOpen(list.find((course) => String(course.id) === wanted) ?? null);
    } catch {
      setStatus("failed");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    localStorage.setItem("savedCourses", JSON.stringify(saved));
  }, [saved]);

  useEffect(() => {
    localStorage.setItem("courseProgress", JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem("courseNotes", JSON.stringify(notes));
  }, [notes]);

  // The address always names the open course, so it can be copied or bookmarked
  const openCourse = (course) => {
    setOpen(course);
    const url = new URL(window.location.href);
    if (course) url.searchParams.set("course", course.id);
    else url.searchParams.delete("course");
    window.history.replaceState(null, "", url);
  };

  const toggleSaved = (id) =>
    setSaved((prev) => (prev.includes(id) ? prev.filter((cid) => cid !== id) : [...prev, id]));

  const shown = useMemo(() => selectCourses(courses, { ...filters, saved }), [courses, filters, saved]);

  return (
    <div className="min-h-screen flex flex-col bg-bgDark2 text-white">
      <Navbar />
      <Filter
        filterData={filterData}
        filters={filters}
        counts={countByCategory(courses)}
        savedCount={saved.length}
        onChange={(change) => setFilters((prev) => ({ ...prev, ...change }))}
      />

      <main className="w-11/12 max-w-[1200px] min-h-[50vh] mx-auto flex flex-col items-center justify-center pb-8">
        {status === "loading" && <Spinner />}
        {status === "failed" && (
          <div className="text-center" role="alert">
            <p>The courses could not be loaded.</p>
            <button onClick={fetchData} className="mt-3 px-4 py-2 rounded-md bg-bgDark">
              Try again
            </button>
          </div>
        )}
        {status === "ready" && (
          <>
            <p className="mb-4" aria-live="polite">
              {shown.length === 0 ? "No courses match" : `${shown.length} ${shown.length === 1 ? "course" : "courses"}`}
              {progressText(progress) && `. My progress: ${progressText(progress)}`}
            </p>
            <Cards query={filters.query} courses={shown} saved={saved} onToggle={toggleSaved} onOpen={openCourse} />
          </>
        )}
      </main>

      {open && (
        <CourseDialog
          course={open}
          isSaved={saved.includes(open.id)}
          note={notes[open.id] ?? ""}
          onNote={(text) => setNotes((prev) => ({ ...prev, [open.id]: text || undefined }))}
          stage={progress[open.id] ?? ""}
          onStage={(stage) => setProgress((prev) => setStage(prev, open.id, stage))}
          onToggle={() => toggleSaved(open.id)}
          onClose={() => openCourse(null)}
        />
      )}
    </div>
  );
};

export default App;
