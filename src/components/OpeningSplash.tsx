import React, {useEffect, useRef, useState} from 'react';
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
  const [logoError, setLogoError] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!visible) return;

    setStageIndex(0);

    // Preload cover images during startup so the series shelf renders immediately
    try {
      BOOKS.forEach((book) => {
        if (book.coverImage) {
          const img = new Image();
          img.src = book.coverImage;
        }
      });
    } catch {
      // Ignore preload errors
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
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
      onCompleteRef.current();
    }, totalDuration);
    timers.push(completeTimer);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [visible]);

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
          transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F8F5EF] text-[#171614] px-6 py-8 overflow-y-auto"
        >
          <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center my-auto">
            {/* Company Logo */}
            <motion.div
              initial={{scale: 0.95, y: 8}}
              animate={{scale: 1, y: 0}}
              transition={{duration: 0.65, ease: [0.16, 1, 0.3, 1]}}
              className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-lg overflow-hidden shadow-md border border-[#171614]/10 bg-[#EAE4D9] shrink-0"
            >
              {!logoError && (
                <img
                  src="/assets/aistudio/5_Pixel_Publishers_b4ea5fb5.png"
                  alt="5 Pixel Publishers official logo"
                  referrerPolicy="no-referrer"
                  onLoad={() => setLogoLoaded(true)}
                  onError={() => setLogoError(true)}
                  className={`w-full h-full object-cover transition-opacity duration-300 ${
                    logoLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}
              {(!logoLoaded || logoError) && (
                <div className="absolute inset-0 flex items-center justify-center font-serif text-lg font-semibold text-[#171614]">
                  5 Pixel
                </div>
              )}
            </motion.div>

            {/* Publisher Title */}
            <p className="mt-6 text-xs font-medium tracking-[0.16em] text-[#8A6723]">
              {PUBLISHER_NAME}
            </p>

            {/* Hairline divider */}
            <div className="w-16 h-px bg-[#171614]/20 my-4" aria-hidden="true" />

            {/* Author Welcoming Quote */}
            <blockquote className="font-serif italic text-xl sm:text-2xl md:text-[26px] leading-[1.48] text-[#171614] max-w-xl text-balance">
              “{AUTHOR_WELCOME_QUOTE.text}”
            </blockquote>

            <p className="mt-4 text-sm text-[#5C574F]">
              — {AUTHOR_WELCOME_QUOTE.attribution},{' '}
              <span className="text-[#787168]">Founder &amp; Author</span>
            </p>

            {/* Progress Bar + Live Loading Elements Below + Instant Enter Button */}
            <div className="mt-8 w-full max-w-sm flex flex-col items-center gap-3">
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={currentStage.percent}
                aria-label="Library loading progress"
                className="w-64 sm:w-72 h-[3px] bg-[#171614]/12 overflow-hidden rounded-full"
              >
                <div
                  className="h-full w-full bg-[#9E782C] origin-left transition-transform duration-700 ease-out"
                  style={{transform: `scaleX(${currentStage.percent / 100})`}}
                />
              </div>

              {/* Cycling Loaded Elements Below the Loading Bar */}
              <div className="min-h-[2.75rem] flex flex-col items-center justify-start gap-1">
                <div
                  key={currentStage.label}
                  className="inline-flex items-center gap-2 text-xs text-[#5C574F] transition-opacity duration-200"
                >
                  {isReady && (
                    <Check className="w-3.5 h-3.5 text-[#1E5631] shrink-0" aria-hidden="true" />
                  )}
                  <span>{currentStage.label}</span>
                  <span className="font-mono tabular-nums text-[#8A6723]">
                    {currentStage.percent}%
                  </span>
                </div>

                <p className="text-[11px] font-mono tabular-nums text-[#787168]">
                  Item {stageIndex + 1} of {LOADING_STAGES.length}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onCompleteRef.current()}
                className="mt-1 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#171614] hover:text-[#8A6723] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E782C]"
              >
                <span>Enter Library</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
