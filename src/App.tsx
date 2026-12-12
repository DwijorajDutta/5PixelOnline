import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Mail,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  AUTHOR_NAME,
  AUTHOR_WELCOME_QUOTE,
  BOOKS,
  PUBLISHER_EMAIL,
  PUBLISHER_NAME,
  SERIES_NAME,
  buildPdfRequestMailto,
  type Book,
  type VolumeFilter,
} from './data/books';
import {BookCover} from './components/BookCover';
import {BookDetailModal} from './components/BookDetailModal';
import {EbookReader} from './components/EbookReader';
import {OpeningSplash} from './components/OpeningSplash';
import {SeriesCollage} from './components/SeriesCollage';

const VOLUME_FILTERS: {id: VolumeFilter; label: string}[] = [
  {id: 'All', label: 'All Volumes'},
  {id: 'Vol. 01', label: 'Vol. 01'},
  {id: 'Vol. 02', label: 'Vol. 02'},
  {id: 'Vol. 03', label: 'Vol. 03'},
];

function getBookSlugFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (hash.startsWith('#/read/')) {
    return hash.slice('#/read/'.length).trim() || null;
  }
  return null;
}

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(() => !getBookSlugFromHash());
  const [activeBookSlug, setActiveBookSlug] = useState<string | null>(() => getBookSlugFromHash());
  const [selectedVolumeFilter, setSelectedVolumeFilter] = useState<VolumeFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailBook, setDetailBook] = useState<Book | null>(null);
  const [pdfSelectedBookTitle, setPdfSelectedBookTitle] = useState<string>(BOOKS[0].fullTitle);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  // Sync browser back/forward navigation for instant book reading routes
  useEffect(() => {
    const handleHashChange = () => {
      setActiveBookSlug(getBookSlugFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const activeBook = useMemo(
    () => BOOKS.find((b) => b.slug === activeBookSlug) ?? null,
    [activeBookSlug],
  );

  const featuredBook = useMemo(
    () => BOOKS.find((b) => b.featured) ?? BOOKS[BOOKS.length - 1],
    [],
  );

  const firstBook = BOOKS[0];

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return BOOKS.filter((book) => {
      const matchesVolume =
        selectedVolumeFilter === 'All' || book.editionNo === selectedVolumeFilter;
      const matchesQuery =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.fullTitle.toLowerCase().includes(query) ||
        book.synopsis.toLowerCase().includes(query) ||
        book.volumeNo.toLowerCase().includes(query) ||
        book.chapters.some(
          (ch) =>
            ch.title.toLowerCase().includes(query) ||
            ch.paragraphs.some((p) => p.toLowerCase().includes(query)),
        );
      return matchesVolume && matchesQuery;
    });
  }, [selectedVolumeFilter, searchQuery]);

  const openReader = useCallback((book: Book) => {
    setDetailBook(null);
    setShowSplash(false);
    window.location.hash = `#/read/${book.slug}`;
    setActiveBookSlug(book.slug);
  }, []);

  const closeReader = useCallback(() => {
    if (window.location.hash.startsWith('#/read/')) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    setActiveBookSlug(null);
  }, []);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(PUBLISHER_EMAIL);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2400);
    } catch {
      setCopiedAddress(false);
    }
  };

  const handleCopyTemplate = async () => {
    const template = `To: ${PUBLISHER_EMAIL}\nSubject: PDF Request: ${pdfSelectedBookTitle} — ${PUBLISHER_NAME}\n\nHello ${AUTHOR_NAME},\n\nI would love to request the offline PDF edition of "${pdfSelectedBookTitle}" from ${PUBLISHER_NAME}.\n\nThank you!`;
    try {
      await navigator.clipboard.writeText(template);
      setCopiedTemplate(true);
      window.setTimeout(() => setCopiedTemplate(false), 2400);
    } catch {
      setCopiedTemplate(false);
    }
  };

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (activeBook) {
    return (
      <EbookReader
        book={activeBook}
        onClose={closeReader}
        onSelectBook={(nextBook) => openReader(nextBook)}
      />
    );
  }

  return (
    <div id="top" className="min-h-screen bg-[#F8F5EF] text-[#171614] flex flex-col">
      {/* Opening Logo & Welcoming Author Quote Animation */}
      <OpeningSplash visible={showSplash} onComplete={handleSplashComplete} />

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#F8F5EF]/95 backdrop-blur-sm border-b border-[#171614]/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#171614] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E782C]"
          >
            {PUBLISHER_NAME}
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C574F]"
          >
            <a
              href="#mr-detective-series"
              className="hover:text-[#171614] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Mr. Detective Series
            </a>
            <a
              href="#featured"
              className="hover:text-[#171614] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Featured
            </a>
            <a
              href="#offline-pdf"
              className="hover:text-[#171614] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Offline PDFs
            </a>
            <a
              href="#about"
              className="hover:text-[#171614] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => openReader(firstBook)}
              className="px-4 py-2 text-xs sm:text-sm font-medium bg-[#171614] text-[#F8F5EF] rounded-md hover:bg-[#2C2924] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
            >
              Start Vol. 1
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Section 1: Editorial Hero */}
        <section id="featured" className="border-b border-[#171614]/10">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Hero Narrative */}
              <div className="lg:col-span-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium tracking-wide text-[#8A6723]">
                    Independent Publication House · {AUTHOR_NAME}
                  </p>

                  <h1 className="mt-4 font-serif font-semibold tracking-tight text-[#171614] leading-[1.08] text-[clamp(2.25rem,4vw,3.75rem)] text-balance">
                    Stories Built Pixel by Pixel, Free to Read Online.
                  </h1>

                  <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#4A463F] max-w-2xl">
                    Welcome to {PUBLISHER_NAME}, the personal imprint of author {AUTHOR_NAME}. Home
                    to the complete {SERIES_NAME}—every volume opens instantaneously in your browser,
                    completely free with zero registration required.
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <a
                    href="#mr-detective-series"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#171614] text-[#F8F5EF] rounded-md hover:bg-[#2C2924] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
                  >
                    <span>Explore Mr. Detective Series</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => openReader(featuredBook)}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium border border-[#171614]/20 text-[#171614] rounded-md hover:border-[#171614]/45 hover:bg-[#EFEAE0]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
                  >
                    <BookOpen className="w-4 h-4 text-[#8A6723]" aria-hidden="true" />
                    <span>Read Vol. 3: “{featuredBook.title}”</span>
                  </button>
                </div>
              </div>

              {/* Hero Right Visual: Official Brand Crest & Three-Volume Series Collage */}
              <div className="lg:col-span-6 flex flex-col justify-between bg-[#EFEAE0] border border-[#171614]/10 rounded-md p-6 sm:p-7">
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#171614]/10">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-md overflow-hidden border border-[#171614]/10 shrink-0 bg-[#E4DDD0]">
                      <img
                        src="/assets/aistudio/5_Pixel_Publishers_b4ea5fb5.png"
                        alt="5 Pixel Publishers crest"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-mono text-[#8A6723]">Complete Series Preview</p>
                      <p className="font-serif text-lg font-semibold text-[#171614]">
                        {SERIES_NAME}
                      </p>
                      <p className="text-xs text-[#5C574F]">
                        {BOOKS.length} Published Volumes · Click any cover to read free
                      </p>
                    </div>
                  </div>
                </div>

                <div className="my-5">
                  <SeriesCollage books={BOOKS} onSelectBook={openReader} />
                </div>

                <div className="pt-4 border-t border-[#171614]/10 flex items-center justify-between gap-3">
                  <span className="text-xs text-[#5C574F]">Volumes 1–3 · Instant online reader</span>
                  <a
                    href="#mr-detective-series"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A6723] hover:text-[#171614] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>View All Volumes</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            {/* 4-Column Editorial Summary Strip */}
            <div className="mt-12 pt-8 border-t border-[#171614]/10 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div>
                <p className="text-xs text-[#5C574F]">Featured Series</p>
                <p className="mt-1 font-serif text-xl sm:text-2xl font-semibold tabular-nums text-[#171614]">
                  Mr. Detective · {BOOKS.length} Vols
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5C574F]">Online Access</p>
                <p className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#171614]">
                  Free · No Sign-Up
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5C574F]">Offline Reading</p>
                <p className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#171614]">
                  PDF via Email
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5C574F]">Author &amp; Publisher</p>
                <p className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#171614]">
                  {AUTHOR_NAME}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Dedicated Mr. Detective Fiction Novel Series Area */}
        <section
          id="mr-detective-series"
          className="py-14 sm:py-20 bg-[#EFEAE0]/70 border-b border-[#171614]/10"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            {/* Series Header & Search */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#171614]/10">
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-wide text-[#8A6723]">
                  Dedicated Series Area · By {AUTHOR_NAME}
                </p>
                <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#171614] text-balance">
                  {SERIES_NAME}
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#4A463F]">
                  Follow quiet genius Mr. David Donaldson—known across the city as Mr.
                  Detective—his loyal notebook-keeping assistant Shaun Huff, and Inspector Barnes
                  through locked-room inventions, vanished concert musicians, and a ghost train from
                  Platform 7.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#5C574F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search volumes or clues..."
                    aria-label="Search Mr. Detective series"
                    className="w-full sm:w-60 pl-9 pr-3 py-2 text-sm bg-[#F8F5EF] border border-[#171614]/15 rounded-md text-[#171614] placeholder:text-[#787168] focus:outline-2 focus:outline-offset-1 focus:outline-[#9E782C]"
                  />
                </div>
              </div>
            </div>

            {/* Series Reading Order & Filter Bar */}
            <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#171614]/10">
              <div
                role="tablist"
                aria-label="Filter Mr. Detective volumes"
                className="flex flex-wrap items-center gap-1.5 bg-[#E4DDD0] p-1 rounded-lg w-fit"
              >
                {VOLUME_FILTERS.map((item) => {
                  const isActive = selectedVolumeFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedVolumeFilter(item.id)}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#F8F5EF] text-[#171614] shadow-sm'
                          : 'text-[#5C574F] hover:text-[#171614]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#5C574F]">
                <span className="font-medium text-[#171614]">Reading Order:</span>
                <button
                  type="button"
                  onClick={() => openReader(BOOKS[0])}
                  className="hover:text-[#171614] underline-offset-2 hover:underline cursor-pointer whitespace-nowrap"
                >
                  01. Clockwork Canary
                </button>
                <span aria-hidden="true">→</span>
                <button
                  type="button"
                  onClick={() => openReader(BOOKS[1])}
                  className="hover:text-[#171614] underline-offset-2 hover:underline cursor-pointer whitespace-nowrap"
                >
                  02. Phantom Player
                </button>
                <span aria-hidden="true">→</span>
                <button
                  type="button"
                  onClick={() => openReader(BOOKS[2])}
                  className="hover:text-[#171614] underline-offset-2 hover:underline cursor-pointer whitespace-nowrap"
                >
                  03. Midnight Express
                </button>
                <span aria-hidden="true">→</span>
                <span className="text-[#787168] whitespace-nowrap">
                  04. Lighthouse Keeper (Next)
                </span>
              </div>
            </div>

            {/* Volumes Grid */}
            {filteredBooks.length === 0 ? (
              <div className="mt-10 py-14 text-center border border-[#171614]/10 rounded-md bg-[#F8F5EF]">
                <p className="font-serif text-xl text-[#171614]">No matching volumes found</p>
                <p className="mt-2 text-sm text-[#5C574F]">
                  Try clearing your search or viewing all volumes in the series.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedVolumeFilter('All');
                    setSearchQuery('');
                  }}
                  className="mt-4 px-4 py-2 text-xs font-medium bg-[#171614] text-[#F8F5EF] rounded-md cursor-pointer"
                >
                  Show All Volumes
                </button>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredBooks.map((book) => (
                  <article
                    key={book.id}
                    className="group flex flex-col justify-between bg-[#F8F5EF] border border-[#171614]/12 rounded-md p-6 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div>
                      {/* Book Cover */}
                      <button
                        type="button"
                        onClick={() => openReader(book)}
                        aria-label={`Read ${book.fullTitle} online`}
                        className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E782C]"
                      >
                        <BookCover book={book} size="md" />
                      </button>

                      {/* Clean Unboxed Metadata */}
                      <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-[#5C574F]">
                        <span>{book.editionNo}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{book.year}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{book.pages} pages</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{book.chapters.length} sections</span>
                      </div>

                      <h3 className="mt-2.5 font-serif text-2xl font-semibold tracking-tight text-[#171614] text-balance">
                        {book.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#8A6723]">{book.subtitle}</p>
                      <p className="mt-3 text-sm leading-relaxed text-[#4A463F] line-clamp-3">
                        {book.synopsis}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#171614]/10 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => openReader(book)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#171614] text-[#F8F5EF] rounded-md hover:bg-[#2C2924] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
                      >
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Read Volume Free</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDetailBook(book)}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#5C574F] hover:text-[#171614] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
                      >
                        <span>Details &amp; PDF</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Section 3: About the Publisher & Offline PDF Request Desk */}
        <section id="about" className="py-14 sm:py-20">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Left: About 5 Pixel Publishers & Author Quote */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#8A6723]">The Imprint</p>
                <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#171614] text-balance">
                  About {PUBLISHER_NAME}
                </h2>

                <p className="mt-5 text-base leading-relaxed text-[#3B3731]">
                  {PUBLISHER_NAME} is an independent publication company founded by {AUTHOR_NAME}{' '}
                  to publish his original books directly for readers everywhere—starting with the{' '}
                  {SERIES_NAME}.
                </p>
                <p className="mt-4 text-base leading-relaxed text-[#3B3731]">
                  Every published volume is completely free to read online—with no login gates,
                  paywalls, or registration forms—built for instant loading on any screen.
                </p>
              </div>

              {/* Pull Quote without thick left accent bar */}
              <div className="mt-8 pt-6 pb-6 border-t border-b border-[#171614]/15">
                <blockquote className="font-serif italic text-xl leading-relaxed text-[#171614]">
                  “{AUTHOR_WELCOME_QUOTE.text}”
                </blockquote>
                <p className="mt-3 text-xs font-medium text-[#5C574F]">
                  — {AUTHOR_NAME}, Founder &amp; Author
                </p>
              </div>
            </div>

            {/* Right: Offline PDF Email Request Desk */}
            <div
              id="offline-pdf"
              className="lg:col-span-6 bg-[#EFEAE0] border border-[#171614]/10 rounded-md p-6 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-medium tracking-wide text-[#8A6723]">Offline Editions</p>
                <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#171614] text-balance">
                  Request a PDF for Offline Reading
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#4A463F]">
                  Prefer to read on a plane, commute, or e-ink tablet without internet access?
                  Email{' '}
                  <a
                    href={buildPdfRequestMailto(pdfSelectedBookTitle)}
                    className="font-semibold text-[#171614] underline underline-offset-2 hover:text-[#8A6723]"
                  >
                    {PUBLISHER_EMAIL}
                  </a>{' '}
                  requesting the volume you would like. Your PDF file will be sent directly to you
                  from that same email address.
                </p>

                {/* Book Selector for Pre-filled Request */}
                <div className="mt-6">
                  <label
                    htmlFor="pdf-book-select"
                    className="block text-xs font-medium text-[#5C574F] mb-2"
                  >
                    Choose a volume to pre-fill your email request
                  </label>
                  <select
                    id="pdf-book-select"
                    value={pdfSelectedBookTitle}
                    onChange={(e) => setPdfSelectedBookTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F5EF] border border-[#171614]/15 rounded-md text-[#171614] focus:outline-2 focus:outline-offset-1 focus:outline-[#9E782C]"
                  >
                    {BOOKS.map((book) => (
                      <option key={book.id} value={book.fullTitle}>
                        {book.editionNo} — {book.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-7 pt-6 border-t border-[#171614]/10 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={buildPdfRequestMailto(pdfSelectedBookTitle)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#171614] text-[#F8F5EF] rounded-md hover:bg-[#2C2924] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Email PDF Request</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#F8F5EF] border border-[#171614]/15 text-[#171614] rounded-md hover:border-[#171614]/35 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedAddress ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#1E5631]" aria-hidden="true" />
                        <span>Email Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy {PUBLISHER_EMAIL}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyTemplate}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#5C574F] hover:text-[#171614] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedTemplate ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#1E5631]" aria-hidden="true" />
                        <span>Message Copied</span>
                      </>
                    ) : (
                      <span>Copy Email Template</span>
                    )}
                  </button>
                </div>

                <p className="text-xs text-[#5C574F]">
                  Direct publisher inbox:{' '}
                  <span className="font-mono text-[#171614]">{PUBLISHER_EMAIL}</span>
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#171614]/10 bg-[#F3EFE6]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C574F]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-serif text-sm font-semibold text-[#171614]">
              {PUBLISHER_NAME}
            </span>
            <span aria-hidden="true">·</span>
            <span>By {AUTHOR_NAME}</span>
            <span aria-hidden="true">·</span>
            <span>{SERIES_NAME}</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href={`mailto:${PUBLISHER_EMAIL}`}
              className="hover:text-[#171614] underline underline-offset-2 transition-colors"
            >
              {PUBLISHER_EMAIL}
            </a>
            <button
              type="button"
              onClick={() => {
                window.scrollTo({top: 0, behavior: 'smooth'});
                setShowSplash(true);
              }}
              className="inline-flex items-center gap-1.5 text-[#5C574F] hover:text-[#171614] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Replay Intro</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Book Detail & Offline PDF Modal */}
      <BookDetailModal
        book={detailBook}
        onClose={() => setDetailBook(null)}
        onReadOnline={openReader}
      />
    </div>
  );
}
