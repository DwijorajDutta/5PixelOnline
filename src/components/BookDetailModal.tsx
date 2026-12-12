import React, {useState} from 'react';
import {BookOpen, Check, Copy, Mail, X} from 'lucide-react';
import type {Book} from '../data/books';
import {PUBLISHER_EMAIL, buildPdfRequestMailto} from '../data/books';
import {BookCover} from './BookCover';

interface BookDetailModalProps {
  book: Book | null;
  onClose: () => void;
  onReadOnline: (book: Book) => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  book,
  onClose,
  onReadOnline,
}) => {
  const [copied, setCopied] = useState(false);

  if (!book) return null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PUBLISHER_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#171614]/55 backdrop-blur-[2px] p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-[#F8F5EF] text-[#171614] border border-[#171614]/12 rounded-md shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close book details"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-10 h-10 rounded-md text-[#5C574F] hover:text-[#171614] hover:bg-[#171614]/5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 p-6 sm:p-8">
          {/* Cover Column */}
          <div className="md:col-span-5 flex flex-col justify-between">
            <BookCover book={book} size="md" className="max-w-[240px] mx-auto md:max-w-none" />
          </div>

          {/* Info & Actions Column */}
          <div className="md:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C574F]">
                <span>{book.editionNo}</span>
                <span aria-hidden="true">·</span>
                <span>{book.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{book.year}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{book.pages} pages</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{book.chapters.length} sections</span>
              </div>

              <p className="mt-3 text-xs font-medium text-[#8A6723]">{book.series}</p>

              <h2
                id="book-modal-title"
                className="mt-1 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#171614] text-balance"
              >
                {book.title}
              </h2>
              <p className="mt-2 text-xs font-medium text-[#5C574F]">By {book.author}</p>

              <p className="mt-4 text-sm leading-relaxed text-[#3B3731]">{book.synopsis}</p>

              <div className="mt-4 pt-4 border-t border-[#171614]/10">
                <p className="text-xs font-medium text-[#5C574F]">Author’s Note</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5C574F] italic">
                  “{book.authorNote}”
                </p>
              </div>
            </div>

            {/* Online Read & Offline PDF Request */}
            <div className="mt-6 pt-5 border-t border-[#171614]/10 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onReadOnline(book)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#171614] text-[#F8F5EF] rounded-md hover:bg-[#2C2924] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Read Volume Online (Free)</span>
                </button>
              </div>

              <div className="bg-[#EFEAE0] border border-[#171614]/8 rounded-md p-4">
                <p className="text-xs font-semibold text-[#171614]">
                  Want the PDF for Offline Reading?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5C574F]">
                  Online reading is completely free with no registration. To receive the PDF file
                  for offline reading, email{' '}
                  <a
                    href={buildPdfRequestMailto(book.fullTitle)}
                    className="font-medium text-[#8A6723] underline underline-offset-2 hover:text-[#171614]"
                  >
                    {PUBLISHER_EMAIL}
                  </a>{' '}
                  requesting <span className="font-medium text-[#171614]">{book.fullTitle}</span>,
                  and it will be sent to you from that same address.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <a
                    href={buildPdfRequestMailto(book.fullTitle)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#F8F5EF] text-[#171614] border border-[#171614]/15 rounded-md hover:border-[#171614]/35 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Email PDF Request</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#5C574F] hover:text-[#171614] border border-transparent hover:border-[#171614]/12 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#1E5631]" aria-hidden="true" />
                        <span>Email Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Email Address</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
