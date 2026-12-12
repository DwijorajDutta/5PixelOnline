import React, {useState} from 'react';
import type {Book} from '../data/books';

interface BookCoverProps {
  book: Book;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

function CoverFallbackMotif({
  motif,
  accent,
  muted,
}: {
  motif: Book['cover']['motif'];
  accent: string;
  muted: string;
}) {
  switch (motif) {
    case 'canary':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <circle cx="60" cy="60" r="32" fill="none" stroke={accent} strokeWidth="1.3" />
          <path
            d="M 48 48 C 56 38, 72 40, 76 52 L 84 49 L 77 56 C 75 68, 60 74, 48 66 C 42 62, 42 53, 48 48 Z"
            fill={accent}
            fillOpacity="0.2"
            stroke={accent}
            strokeWidth="1.4"
          />
        </svg>
      );
    case 'phantom':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <rect x="24" y="68" width="72" height="20" rx="2" fill="none" stroke={accent} strokeWidth="1.4" />
          <circle cx="46" cy="48" r="4" fill={accent} />
          <line x1="50" y1="48" x2="50" y2="28" stroke={accent} strokeWidth="1.4" />
          <circle cx="68" cy="44" r="4" fill={accent} />
          <line x1="72" y1="44" x2="72" y2="24" stroke={accent} strokeWidth="1.4" />
          <line x1="50" y1="28" x2="72" y2="24" stroke={accent} strokeWidth="2.2" />
        </svg>
      );
    case 'express':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <circle cx="60" cy="44" r="24" fill="none" stroke={muted} strokeWidth="1" />
          <rect x="34" y="48" width="52" height="28" rx="3" fill={accent} fillOpacity="0.16" stroke={accent} strokeWidth="1.4" />
          <circle cx="60" cy="59" r="6" fill="none" stroke={accent} strokeWidth="1.4" />
        </svg>
      );
  }
}

export const BookCover: React.FC<BookCoverProps> = ({book, className = '', size = 'md'}) => {
  const [imgError, setImgError] = useState(false);
  const {cover} = book;

  const titleSizeClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl leading-[1.12]'
      : size === 'sm'
        ? 'text-sm leading-[1.18]'
        : 'text-xl leading-[1.15]';

  const paddingClass = size === 'sm' ? 'p-4' : size === 'lg' ? 'p-7 sm:p-8' : 'p-6';

  return (
    <div
      className={`relative aspect-[7/10] w-full overflow-hidden rounded-[4px] shadow-md select-none border border-[#171614]/15 ${className}`}
      style={{
        backgroundColor: cover.bg,
        color: cover.text,
      }}
    >
      {!imgError && book.coverImage ? (
        <img
          src={book.coverImage}
          alt={`${book.fullTitle} front cover`}
          referrerPolicy="no-referrer"
          loading="eager"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <div className={`w-full h-full flex flex-col justify-between ${paddingClass}`}>
          <div className="flex items-center justify-between text-[10px] font-mono tracking-wider">
            <span style={{color: cover.accent}}>{book.editionNo}</span>
            <span style={{color: cover.muted}}>Mr. Detective</span>
          </div>
          <div className="mx-auto w-20 h-20 flex items-center justify-center">
            <CoverFallbackMotif motif={cover.motif} accent={cover.accent} muted={cover.muted} />
          </div>
          <div className="pt-2 border-t" style={{borderColor: `${cover.muted}33`}}>
            <h3 className={`font-serif font-semibold tracking-tight ${titleSizeClass}`}>
              {book.title}
            </h3>
            <p className="mt-2 text-[10px]" style={{color: cover.accent}}>
              {book.author}
            </p>
          </div>
        </div>
      )}

      {/* Subtle realistic book spine highlight */}
      <div className="pointer-events-none absolute inset-0 book-cover-spine" aria-hidden="true" />
    </div>
  );
};
