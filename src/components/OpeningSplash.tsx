import React, {useEffect, useState} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {ArrowRight, Check} from 'lucide-react';
import {AUTHOR_WELCOME_QUOTE, BOOKS, PUBLISHER_NAME} from '../data/books';

interface OpeningSplashProps {
  visible: boolean;
  onComplete: () => void;
}

interface LoadingStage {
  atMs: number;
  percent: number;
  label: string;
}

const LOADING_STAGES: LoadingStage[] = [
  {
    atMs: 0,
    percent: 14,
    label: 'Preparing 5 Pixel Publishers crest & author welcome…',
  },
  {
    atMs: 1100,
    percent: 36,
    label: 'Loading Vol. 1 · The Case of Clockwork Canary…',
  },
  {
    atMs: 2250,
    percent: 60,
    label: 'Loading Vol. 2 · The Case of The Phantom Player…',
  },
  {
    atMs: 3450,
    percent: 82,
    label: 'Loading Vol. 3 · The Case of The Midnight Express…',
  },
  {
    atMs: 4650,
    percent: 96,
    label: 'Setting book typography & chapter reader…',
  },
  {
    atMs: 5500,
    percent: 100,
    label: 'Library ready',
  },
];

export const OpeningSplash: React.FC<OpeningSplashProps> = ({visible, onComplete}) => {
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    if (!visible) return;

    setStageIndex(0);

    // Preload cover images during startup so the series shelf renders immediately
    BOOKS.forEach((book) => {
      if (book.coverImage) {
        const img = new Image();
        img.src = book.coverImage;
      }
    });

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const totalDuration = prefersReduced ? 3200 : 6300;
    const timers: number[] = [];

    LOADING_STAGES.forEach((stage, idx) => {
      if (idx === 0) return;
      const delay = prefersReduced ? Math.round(stage.atMs * 0.5) : stage.atMs;
      const t = window.setTimeout(() => {
        setStageIndex(idx);
      }, delay);
      timers.push(t);
    });

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, totalDuration);
    timers.push(completeTimer);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [visible, onComplete]);

  const currentStage = LOADING_STAGES[stageIndex] ?? LOADING_STAGES[0];
  const isReady = stageIndex === LOADING_STAGES.length - 1;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="opening-splash"
          role="dialog"
          aria-label={`${PUBLISHER_NAME} welcoming introduction`}
          initial={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F8F5EF] text-[#171614] px-6 py-10 overflow-hidden"
        >
          <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center">
            {/* Company Logo */}
            <motion.div
              initial={{opacity: 0, scale: 0.94, y: 12}}
              animate={{opacity: 1, scale: 1, y: 0}}
              transition={{duration: 0.75, ease: [0.16, 1, 0.3, 1]}}
              className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-lg overflow-hidden shadow-md border border-[#171614]/10 bg-[#EAE4D9]"
            >
              <img
                src="/assets/aistudio/5_Pixel_Publishers_b4ea5fb5.png"
                alt="5 Pixel Publishers official logo"
                referrerPolicy="no-referrer"
                onLoad={() => setLogoLoaded(true)}
                className={`w-full h-full object-cover transition-opacity duration-300 ${
                  logoLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
              {!logoLoaded && (
                <div className="absolute inset-0 flex items-center justify-center font-serif text-lg font-semibold text-[#171614]">
                  5 Pixel
                </div>
              )}
            </motion.div>

            {/* Publisher Title */}
            <motion.p
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.6, delay: 0.28, ease: [0.16, 1, 0.3, 1]}}
              className="mt-7 text-xs font-medium tracking-[0.16em] text-[#8A6723]"
            >
              {PUBLISHER_NAME}
            </motion.p>

            {/* Hairline divider */}
            <motion.div
              initial={{scaleX: 0, opacity: 0}}
              animate={{scaleX: 1, opacity: 1}}
              transition={{duration: 0.6, delay: 0.38, ease: [0.16, 1, 0.3, 1]}}
              className="w-16 h-px bg-[#171614]/20 my-5 origin-center"
              aria-hidden="true"
            />

            {/* Author Welcoming Quote */}
            <motion.blockquote
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.75, delay: 0.5, ease: [0.16, 1, 0.3, 1]}}
              className="font-serif italic text-xl sm:text-2xl md:text-[26px] leading-[1.5] text-[#171614] max-w-xl text-balance"
            >
              “{AUTHOR_WELCOME_QUOTE.text}”
            </motion.blockquote>

            <motion.p
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.6, delay: 0.8, ease: [0.16, 1, 0.3, 1]}}
              className="mt-5 text-sm text-[#5C574F]"
            >
              — {AUTHOR_WELCOME_QUOTE.attribution},{' '}
              <span className="text-[#787168]">Founder &amp; Author</span>
            </motion.p>

            {/* Progress Bar + Live Loading Elements Below + Instant Enter Button */}
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              transition={{duration: 0.5, delay: 0.9}}
              className="mt-10 w-full max-w-sm flex flex-col items-center gap-3"
            >
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={currentStage.percent}
                aria-label="Library loading progress"
                className="w-64 sm:w-72 h-[3px] bg-[#171614]/10 overflow-hidden rounded-full"
              >
                <motion.div
                  initial={{scaleX: 0}}
                  animate={{scaleX: currentStage.percent / 100}}
                  transition={{duration: 0.85, ease: [0.16, 1, 0.3, 1]}}
                  className="h-full w-full bg-[#9E782C] origin-left"
                />
              </div>

              {/* Cycling Loaded Elements Below the Loading Bar */}
              <div className="min-h-[2.75rem] flex flex-col items-center justify-start gap-1">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStage.label}
                    initial={{opacity: 0, y: 4}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -4}}
                    transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
                    className="inline-flex items-center gap-2 text-xs text-[#5C574F]"
                  >
                    {isReady && (
                      <Check className="w-3.5 h-3.5 text-[#1E5631] shrink-0" aria-hidden="true" />
                    )}
                    <span>{currentStage.label}</span>
                    <span className="font-mono tabular-nums text-[#8A6723]">
                      {currentStage.percent}%
                    </span>
                  </motion.div>
                </AnimatePresence>

                <p className="text-[11px] font-mono tabular-nums text-[#787168]">
                  Item {stageIndex + 1} of {LOADING_STAGES.length}
                </p>
              </div>

              <button
                type="button"
                onClick={onComplete}
                className="mt-1 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#171614] hover:text-[#8A6723] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
              >
                <span>Enter Library</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
