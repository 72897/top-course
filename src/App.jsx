import React, { useEffect, useMemo, useState } from "react";
import Navbar from "./Components/Navbar";
import Filter from "./Components/Filter";
import Cards from "./Components/Cards";
import CourseDialog from "./Components/CourseDialog";
import Spinner from "./Components/Spinner";
import { apiUrl, filterData } from "./data.js";
import { flatten, selectCourses } from "./courses.js";

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem("savedCourses")) ?? [];
  } catch {
    return [];
  }
}

const App = () => {
  const [courses, setCourses] = useState([]);
  const [status, setStatus] = useState("loading");
  const [saved, setSaved] = useState(readSaved);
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
      setCourses(flatten((await res.json()).data));
      setStatus("ready");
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

  const toggleSaved = (id) =>
    setSaved((prev) => (prev.includes(id) ? prev.filter((cid) => cid !== id) : [...prev, id]));

  const shown = useMemo(() => selectCourses(courses, { ...filters, saved }), [courses, filters, saved]);

  return (
    <div className="min-h-screen flex flex-col bg-bgDark2 text-white">
      <Navbar />
      <Filter
        filterData={filterData}
        filters={filters}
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
            </p>
            <Cards courses={shown} saved={saved} onToggle={toggleSaved} onOpen={setOpen} />
          </>
        )}
      </main>

      {open && (
        <CourseDialog
          course={open}
          isSaved={saved.includes(open.id)}
          onToggle={() => toggleSaved(open.id)}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
};

export default App;
