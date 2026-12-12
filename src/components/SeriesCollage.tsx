import React from 'react';
import type {Book} from '../data/books';
import {BookCover} from './BookCover';

interface SeriesCollageProps {
  books: Book[];
  onSelectBook?: (book: Book) => void;
}

export const SeriesCollage: React.FC<SeriesCollageProps> = ({books, onSelectBook}) => {
  const [vol1, vol2, vol3] = books;

  if (!vol1 || !vol2 || !vol3) return null;

  return (
    <div className="relative py-2">
      {/* Three-volume editorial triptych collage */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 items-center">
        {/* Left: Volume 1 */}
        <button
          type="button"
          onClick={() => onSelectBook?.(vol1)}
          aria-label={`Read ${vol1.fullTitle}`}
          className="group relative text-left cursor-pointer transition-transform duration-200 -rotate-2 translate-y-1.5 hover:rotate-0 hover:-translate-y-1.5 hover:z-20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E782C]"
        >
          <BookCover book={vol1} size="sm" className="shadow-lg group-hover:shadow-xl transition-shadow" />
        </button>

        {/* Center Spotlight: Volume 2 */}
        <button
          type="button"
          onClick={() => onSelectBook?.(vol2)}
          aria-label={`Read ${vol2.fullTitle}`}
          className="group relative z-10 text-left cursor-pointer transition-transform duration-200 scale-[1.04] -translate-y-1.5 hover:scale-[1.07] hover:-translate-y-2.5 hover:z-20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E782C]"
        >
          <BookCover book={vol2} size="sm" className="shadow-xl group-hover:shadow-2xl transition-shadow" />
        </button>

        {/* Right: Volume 3 */}
        <button
          type="button"
          onClick={() => onSelectBook?.(vol3)}
          aria-label={`Read ${vol3.fullTitle}`}
          className="group relative text-left cursor-pointer transition-transform duration-200 rotate-2 translate-y-1.5 hover:rotate-0 hover:-translate-y-1.5 hover:z-20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E782C]"
        >
          <BookCover book={vol3} size="sm" className="shadow-lg group-hover:shadow-xl transition-shadow" />
        </button>
      </div>

      {/* Unboxed volume caption row */}
      <div className="mt-4 flex items-center justify-center gap-3 text-[11px] font-mono text-[#5C574F]">
        <button
          type="button"
          onClick={() => onSelectBook?.(vol1)}
          className="hover:text-[#171614] hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
        >
          Vol. 01
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => onSelectBook?.(vol2)}
          className="hover:text-[#171614] hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
        >
          Vol. 02
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => onSelectBook?.(vol3)}
          className="hover:text-[#171614] hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
        >
          Vol. 03
        </button>
      </div>
    </div>
  );
};
