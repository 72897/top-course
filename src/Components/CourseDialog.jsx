import React, { useEffect, useRef } from "react";
import { STAGES } from "../courses";

// <dialog> gives us focus handling and closing with Escape for free
const CourseDialog = ({ course, isSaved, note, onNote, stage, onStage, onToggle, onClose }) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="course-title"
      onClose={onClose}
      onClick={(event) => event.target === ref.current && ref.current.close()}
      className="m-auto w-11/12 max-w-xl rounded-md bg-bgDark text-white backdrop:bg-black/60"
    >
      <img src={course.image.url} alt={course.image.alt || course.title} className="w-full max-h-72 object-cover" />
      <div className="p-6">
        <p className="text-sm opacity-80">{course.category}</p>
        <h2 id="course-title" className="text-2xl font-bold">{course.title}</h2>
        <p className="mt-3">{course.description}</p>
        <label className="block mt-4">
          My progress{" "}
          <select value={stage} onChange={(event) => onStage(event.target.value)} className="px-2 py-1 rounded-md bg-white text-black">
            {Object.entries(STAGES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="block mt-4">
          My note
          <textarea
            value={note}
            maxLength={500}
            rows={3}
            onChange={(event) => onNote(event.target.value)}
            placeholder="Only saved in this browser"
            className="block w-full mt-1 p-2 rounded-md bg-white text-black"
          />
        </label>
        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={onToggle} className="px-4 py-2 rounded-md bg-white text-black">
            {isSaved ? "Remove from saved" : "Save course"}
          </button>
          <button onClick={() => ref.current.close()} className="px-4 py-2 rounded-md border">
            Close
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default CourseDialog;
