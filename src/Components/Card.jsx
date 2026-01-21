import React from "react";
import { FcLike, FcLikePlaceholder } from "react-icons/fc";
import { highlight } from "../courses";

const Card = ({ course, query, isSaved, onToggle, onOpen }) => {
  const { title, description, image } = course;
  return (
    <article className="relative bg-bgDark/80 w-[300px] rounded-md overflow-hidden flex flex-col">
      <img src={image.url} alt={image.alt || title} loading="lazy" className="w-full h-[170px] object-cover" />
      <button
        onClick={onToggle}
        aria-pressed={isSaved}
        aria-label={isSaved ? `Remove ${title} from saved` : `Save ${title}`}
        className="absolute right-2 top-[150px] rounded-full w-[40px] h-[40px] bg-white grid place-items-center"
      >
        {isSaved ? <FcLike fontSize="1.75rem" /> : <FcLikePlaceholder fontSize="1.75rem" />}
      </button>
      <div className="p-4 flex flex-col grow">
        <h2 className="font-semibold text-lg leading-6 pr-6">
          {highlight(title, query).map((part, i) => (part.hit ? <mark key={i}>{part.text}</mark> : part.text))}
        </h2>
        <p className="mt-2">{description.length > 100 ? `${description.slice(0, 100)}...` : description}</p>
        <button onClick={onOpen} aria-label={`Read more about ${title}`} className="mt-auto pt-3 self-start underline">
          Read more
        </button>
      </div>
    </article>
  );
};

export default Card;
