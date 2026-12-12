import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Check,
  Copy,
  List,
  Mail,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {Book} from '../data/books';
import {BOOKS, PUBLISHER_EMAIL, PUBLISHER_NAME, buildPdfRequestMailto} from '../data/books';

type ReaderTheme = 'paper' | 'daylight' | 'night';
type ReaderFontSize = 'sm' | 'md' | 'lg';
type ReaderTypeface = 'serif' | 'sans';

interface ReaderPrefs {
  theme: ReaderTheme;
  fontSize: ReaderFontSize;
  typeface: ReaderTypeface;
}

const DEFAULT_PREFS: ReaderPrefs = {
  theme: 'paper',
  fontSize: 'md',
  typeface: 'serif',
};

const PREFS_KEY = 'five_pixel_reader_prefs';
const PROGRESS_KEY = 'five_pixel_reader_progress';

interface EbookReaderProps {
  book: Book;
  onClose: () => void;
  onSelectBook?: (book: Book) => void;
}

function getSavedChapterIndex(bookId: string, maxChapters: number): number {
  try {
    const saved = localStorage.getItem(PROGRESS_KEY);
    if (saved) {
      const map = JSON.parse(saved) as Record<string, number>;
      const idx = map[bookId];
      if (typeof idx === 'number' && idx >= 0 && idx < maxChapters) {
        return idx;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return 0;
}

export const EbookReader: React.FC<EbookReaderProps> = ({book, onClose, onSelectBook}) => {
  const [chapterIndex, setChapterIndex] = useState<number>(() =>
    getSavedChapterIndex(book.id, book.chapters.length),
  );

  // Reset or restore chapter progress when switching between volumes inside the reader
  useEffect(() => {
    setChapterIndex(getSavedChapterIndex(book.id, book.chapters.length));
    setTocOpen(false);
    setSettingsOpen(false);
    setPdfModalOpen(false);
  }, [book.id, book.chapters.length]);

  const [prefs, setPrefs] = useState<ReaderPrefs>(() => {
    try {
      const saved = localStorage.getItem(PREFS_KEY);
      if (saved) {
        return {...DEFAULT_PREFS, ...(JSON.parse(saved) as Partial<ReaderPrefs>)};
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_PREFS;
  });

  const [tocOpen, setTocOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const contentRef = useRef<HTMLDivElement>(null);

  const chapter = book.chapters[chapterIndex] ?? book.chapters[0];
  const progressPercent = Math.round(((chapterIndex + 1) / book.chapters.length) * 100);

  const nextVolume = useMemo(() => {
    const currentIdx = BOOKS.findIndex((b) => b.id === book.id);
    if (currentIdx >= 0 && currentIdx < BOOKS.length - 1) {
      return BOOKS[currentIdx + 1];
    }
    return null;
  }, [book.id]);

  // Persist reading progress
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_KEY);
      const map: Record<string, number> = saved ? JSON.parse(saved) : {};
      map[book.id] = chapterIndex;
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage errors
    }
  }, [book.id, chapterIndex]);

  // Persist reader preferences
  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage errors
    }
  }, [prefs]);

  // Scroll to top immediately on chapter change for instant page feel
  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
  }, [chapterIndex, book.id]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pdfModalOpen) {
          setPdfModalOpen(false);
        } else if (tocOpen) {
          setTocOpen(false);
        } else if (settingsOpen) {
          setSettingsOpen(false);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowRight' && chapterIndex < book.chapters.length - 1) {
        setChapterIndex((prev) => Math.min(book.chapters.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft' && chapterIndex > 0) {
        setChapterIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [chapterIndex, book.chapters.length, onClose, pdfModalOpen, settingsOpen, tocOpen]);

  const themeClasses = useMemo(() => {
    switch (prefs.theme) {
      case 'daylight':
        return {
          page: 'bg-white text-[#141413]',
          header: 'bg-white/95 border-[#141413]/10 text-[#141413]',
          muted: 'text-[#5E5C58]',
          surface: 'bg-[#F5F5F3] border-[#141413]/10 text-[#141413]',
          divider: 'border-[#141413]/10',
          accent: 'text-[#8A6723]',
        };
      case 'night':
        return {
          page: 'bg-[#151412] text-[#E9E4DA]',
          header: 'bg-[#151412]/95 border-[#E9E4DA]/12 text-[#E9E4DA]',
          muted: 'text-[#A59E92]',
          surface: 'bg-[#1F1D1A] border-[#E9E4DA]/12 text-[#E9E4DA]',
          divider: 'border-[#E9E4DA]/12',
          accent: 'text-[#D4A84F]',
        };
      case 'paper':
      default:
        return {
          page: 'bg-[#F8F5EF] text-[#171614]',
          header: 'bg-[#F8F5EF]/95 border-[#171614]/10 text-[#171614]',
          muted: 'text-[#5C574F]',
          surface: 'bg-[#EFEAE0] border-[#171614]/10 text-[#171614]',
          divider: 'border-[#171614]/10',
          accent: 'text-[#8A6723]',
        };
    }
  }, [prefs.theme]);

  const proseSizeClass =
    prefs.fontSize === 'sm'
      ? 'text-[16px] leading-[1.78]'
      : prefs.fontSize === 'lg'
        ? 'text-[20px] sm:text-[21px] leading-[1.85]'
        : 'text-[18px] leading-[1.82]';

  const proseFontClass = prefs.typeface === 'serif' ? 'font-serif' : 'font-sans';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PUBLISHER_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${themeClasses.page}`}>
      {/* Slim Reader Top Bar */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-sm transition-colors duration-200 ${themeClasses.header}`}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 py-1.5 px-2.5 -ml-2 text-xs sm:text-sm font-medium rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Series Library</span>
            </button>

            <span className={`hidden sm:inline ${themeClasses.muted}`} aria-hidden="true">
              /
            </span>

            <div className="min-w-0 hidden sm:block">
              <p className="text-sm font-medium truncate">
                {book.editionNo} · {book.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setTocOpen((v) => !v);
                setSettingsOpen(false);
              }}
              aria-expanded={tocOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md hover:bg-black/5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
            >
              <List className="w-4 h-4" aria-hidden="true" />
              <span className="hidden xs:inline">Chapters</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSettingsOpen((v) => !v);
                setTocOpen(false);
              }}
              aria-expanded={settingsOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md hover:bg-black/5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              <span className="hidden xs:inline">Display</span>
            </button>

            <button
              type="button"
              onClick={() => setPdfModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#9E782C] text-white rounded-md hover:bg-[#876522] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Offline PDF</span>
            </button>
          </div>
        </div>

        {/* Hairline Progress Bar */}
        <div className="w-full h-[2px] bg-black/5">
          <div
            className="h-full bg-[#9E782C] transition-transform duration-200 origin-left"
            style={{transform: `scaleX(${progressPercent / 100})`}}
          />
        </div>

        {/* Display Settings Popover */}
        {settingsOpen && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 relative">
            <div
              className={`absolute right-4 sm:right-6 top-2 w-72 rounded-md border shadow-xl p-4 z-40 ${themeClasses.surface}`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold">Reading Preferences</span>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close display preferences"
                  className="p-1 rounded hover:bg-black/5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Theme */}
                <div>
                  <span className={`block text-[11px] mb-1.5 ${themeClasses.muted}`}>Surface</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['paper', 'daylight', 'night'] as ReaderTheme[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setPrefs((p) => ({...p, theme: mode}))}
                        className={`py-1.5 px-2 text-xs font-medium rounded border capitalize cursor-pointer transition-colors ${
                          prefs.theme === mode
                            ? 'border-[#9E782C] bg-[#9E782C]/15'
                            : 'border-current/15 opacity-75 hover:opacity-100'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Typeface */}
                <div>
                  <span className={`block text-[11px] mb-1.5 ${themeClasses.muted}`}>Typeface</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['serif', 'sans'] as ReaderTypeface[]).map((face) => (
                      <button
                        key={face}
                        type="button"
                        onClick={() => setPrefs((p) => ({...p, typeface: face}))}
                        className={`py-1.5 px-2 text-xs font-medium rounded border capitalize cursor-pointer transition-colors ${
                          prefs.typeface === face
                            ? 'border-[#9E782C] bg-[#9E782C]/15'
                            : 'border-current/15 opacity-75 hover:opacity-100'
                        }`}
                      >
                        {face === 'serif' ? 'Book Serif' : 'Clean Sans'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size */}
                <div>
                  <span className={`block text-[11px] mb-1.5 ${themeClasses.muted}`}>Text Size</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        {id: 'sm', label: 'Small'},
                        {id: 'md', label: 'Medium'},
                        {id: 'lg', label: 'Large'},
                      ] as {id: ReaderFontSize; label: string}[]
                    ).map((size) => (
                      <button
                        key={size.id}
                        type="button"
                        onClick={() => setPrefs((p) => ({...p, fontSize: size.id}))}
                        className={`py-1.5 px-2 text-xs font-medium rounded border cursor-pointer transition-colors ${
                          prefs.fontSize === size.id
                            ? 'border-[#9E782C] bg-[#9E782C]/15'
                            : 'border-current/15 opacity-75 hover:opacity-100'
                        }`}
                      >
                        {size.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Table of Contents Drawer */}
      {tocOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 flex justify-end"
          onClick={() => setTocOpen(false)}
        >
          <aside
            className={`w-full max-w-sm h-full border-l p-6 overflow-y-auto shadow-2xl ${themeClasses.surface}`}
            aria-label="Book chapters"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-current/10">
              <div>
                <p className={`text-xs ${themeClasses.muted}`}>
                  {book.series} · {book.editionNo}
                </p>
                <h2 className="font-serif text-lg font-semibold mt-0.5">{book.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setTocOpen(false)}
                aria-label="Close chapters drawer"
                className="p-2 rounded-md hover:bg-black/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="mt-4 space-y-1">
              {book.chapters.map((item, idx) => {
                const active = idx === chapterIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setChapterIndex(idx);
                      setTocOpen(false);
                    }}
                    className={`w-full text-left px-3 py-3 rounded-md transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      active
                        ? 'bg-[#9E782C]/15 font-medium'
                        : 'hover:bg-black/5 opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div>
                      <span className={`block text-[11px] font-mono ${themeClasses.accent}`}>
                        {item.number}
                      </span>
                      <span className="block text-sm mt-0.5">{item.title}</span>
                    </div>
                    <span className={`text-xs tabular-nums shrink-0 mt-0.5 ${themeClasses.muted}`}>
                      {item.readTimeMinutes}m
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-8 pt-5 border-t border-current/10">
              <p className="text-xs font-semibold">Offline PDF Edition</p>
              <p className={`mt-1.5 text-xs leading-relaxed ${themeClasses.muted}`}>
                To get the PDF file for offline reading, email{' '}
                <span className="font-medium underline">{PUBLISHER_EMAIL}</span> and request this
                volume.
              </p>
              <a
                href={buildPdfRequestMailto(book.fullTitle)}
                className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#9E782C] text-white rounded-md hover:bg-[#876522] transition-colors"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Request PDF by Email</span>
              </a>
            </div>
          </aside>
        </div>
      )}

      {/* Offline PDF Modal inside Reader */}
      {pdfModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-pdf-title"
          onClick={() => setPdfModalOpen(false)}
        >
          <div
            className={`w-full max-w-md rounded-md border p-6 shadow-2xl ${themeClasses.surface}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className={`text-xs ${themeClasses.accent}`}>{PUBLISHER_NAME}</p>
                <h3 id="reader-pdf-title" className="font-serif text-xl font-semibold mt-1">
                  Request Offline PDF
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPdfModalOpen(false)}
                aria-label="Close PDF request dialog"
                className="p-1.5 rounded hover:bg-black/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className={`mt-3 text-sm leading-relaxed ${themeClasses.muted}`}>
              Online reading is always free without registration. For offline reading of{' '}
              <strong className="font-medium opacity-100">{book.fullTitle}</strong>, please email{' '}
              <span className="font-medium underline">{PUBLISHER_EMAIL}</span> to request the PDF
              file. You will receive the PDF directly by reply from that same address.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href={buildPdfRequestMailto(book.fullTitle)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#9E782C] text-white rounded-md hover:bg-[#876522] transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open Email Draft</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-current/20 rounded-md hover:border-current/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied Address</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Reading Canvas */}
      <main ref={contentRef} className="flex-1 w-full max-w-[70ch] mx-auto px-5 sm:px-8 py-12 sm:py-16">
        {/* Chapter Header */}
        <div className={`pb-8 border-b ${themeClasses.divider}`}>
          <div className={`flex flex-wrap items-center gap-2 text-xs ${themeClasses.muted}`}>
            <span className={`font-mono ${themeClasses.accent}`}>{chapter.number}</span>
            <span aria-hidden="true">·</span>
            <span>{book.editionNo}</span>
            <span aria-hidden="true">·</span>
            <span>{book.title}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{chapter.readTimeMinutes} min read</span>
          </div>

          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.18] text-balance">
            {chapter.title}
          </h1>

          {chapter.epigraph && (
            <p className={`mt-5 font-serif italic text-base leading-relaxed ${themeClasses.muted}`}>
              “{chapter.epigraph}”
            </p>
          )}
        </div>

        {/* Chapter Body Prose */}
        <article className={`mt-9 space-y-6 ${proseFontClass} ${proseSizeClass}`}>
          {chapter.paragraphs.map((paragraph, idx) => (
            <p key={idx} className={idx === 0 ? 'drop-cap' : undefined}>
              {paragraph}
            </p>
          ))}
        </article>

        {/* End of Volume Colophon */}
        {chapterIndex === book.chapters.length - 1 && (
          <div className={`mt-14 pt-8 border-t ${themeClasses.divider}`}>
            <p className={`text-xs font-mono tracking-wide ${themeClasses.accent}`}>Colophon</p>
            <p className="mt-2 font-serif text-lg font-medium">
              End of {book.fullTitle} — {book.author}
            </p>
            <p className={`mt-2 text-sm leading-relaxed ${themeClasses.muted}`}>
              Published freely online by {PUBLISHER_NAME}. Need a PDF copy for offline reading?
              Email{' '}
              <a
                href={buildPdfRequestMailto(book.fullTitle)}
                className="underline underline-offset-2 font-medium"
              >
                {PUBLISHER_EMAIL}
              </a>{' '}
              to request the file directly.
            </p>

            {nextVolume && onSelectBook && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onSelectBook(nextVolume)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#171614] text-[#F8F5EF] rounded-md hover:bg-[#2C2924] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>
                    Continue to {nextVolume.editionNo}: {nextVolume.title}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Chapter Pagination Bar */}
        <nav
          aria-label="Chapter pagination"
          className={`mt-14 pt-6 border-t ${themeClasses.divider} flex items-center justify-between gap-4`}
        >
          <button
            type="button"
            disabled={chapterIndex === 0}
            onClick={() => setChapterIndex((prev) => Math.max(0, prev - 1))}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md border border-current/15 hover:border-current/35 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <span className={`text-xs font-mono tabular-nums ${themeClasses.muted}`}>
            {chapterIndex + 1} / {book.chapters.length}
          </span>

          {chapterIndex < book.chapters.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setChapterIndex((prev) => Math.min(book.chapters.length - 1, prev + 1))
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md bg-[#171614] text-[#F8F5EF] hover:bg-[#2C2924] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Next Chapter</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md bg-[#9E782C] text-white hover:bg-[#876522] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Back to Series</span>
            </button>
          )}
        </nav>
      </main>
    </div>
  );
};
