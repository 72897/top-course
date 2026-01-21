import React from "react";
import Card from "./Card";

const Cards = ({ courses, query, saved, onToggle, onOpen }) => (
  <div className="flex flex-wrap justify-center gap-4 mb-4">
    {courses.map((course) => (
      <Card
        key={course.id}
        course={course}
        query={query}
        isSaved={saved.includes(course.id)}
        onToggle={() => onToggle(course.id)}
        onOpen={() => onOpen(course)}
      />
    ))}
  </div>
);

export default Cards;
