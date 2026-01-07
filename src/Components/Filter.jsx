import React from "react";

const Filter = ({ filterData, filters, counts, savedCount, onChange }) => {
  const pill = (active) =>
    `text-lg px-2 py-1 rounded-md font-medium text-white bg-black/40 hover:bg-black/60 border-2 transition-all duration-300 ${
      active ? "border-white" : "border-transparent"
    }`;

  return (
    <div className="w-11/12 max-w-[1200px] mx-auto py-4 flex flex-col gap-4 items-center">
      <div className="flex flex-wrap gap-4 justify-center">
        {filterData.map((data) => (
          <button
            key={data.id}
            className={pill(filters.category === data.title)}
            aria-pressed={filters.category === data.title}
            onClick={() => onChange({ category: data.title })}
          >
            {data.title}{counts.All > 0 && ` (${counts[data.title] ?? 0})`}
          </button>
        ))}
        <button
          className={pill(filters.savedOnly)}
          aria-pressed={filters.savedOnly}
          onClick={() => onChange({ savedOnly: !filters.savedOnly })}
        >
          Saved ({savedCount})
        </button>
      </div>

      <div className="flex flex-wrap gap-3 w-full max-w-xl">
        <input
          type="search"
          aria-label="Search courses"
          placeholder="Search courses"
          value={filters.query}
          onChange={(event) => onChange({ query: event.target.value })}
          className="grow px-3 py-2 rounded-md bg-white text-black"
        />
        <select
          aria-label="Sort courses"
          value={filters.sort}
          onChange={(event) => onChange({ sort: event.target.value })}
          className="px-3 py-2 rounded-md bg-white text-black"
        >
          <option value="">Default order</option>
          <option value="az">Title A to Z</option>
          <option value="za">Title Z to A</option>
        </select>
      </div>
    </div>
  );
};

export default Filter;
