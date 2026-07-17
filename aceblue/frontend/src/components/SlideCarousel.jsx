import { useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import SlideView from './SlideView.jsx';

export default function SlideCarousel({ slides }) {
  const [index, setIndex] = useState(0);

  const goTo = useCallback(
    (next) => {
      if (!slides.length) return;
      setIndex(((next % slides.length) + slides.length) % slides.length);
    },
    [slides.length]
  );

  if (!slides.length) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.015]">
        <p className="text-sm text-muted">Aucune diapo n'a encore été créée pour le WIKI.</p>
      </div>
    );
  }

  const slide = slides[index];

  return (
    <div className="relative">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/[0.08] bg-gradient-to-br from-[#070A14] to-[#04060B] shadow-glow">
        <div className="pointer-events-none absolute inset-0 bg-radial-glow opacity-60" />
        <div className="relative h-full w-full p-8 sm:p-12">
          <SlideView slide={slide} />
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <button
            onClick={() => goTo(index - 1)}
            aria-label="Diapo précédente"
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-ink/70 p-2.5 text-white/80 backdrop-blur transition hover:border-accent/40 hover:text-white"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => goTo(index + 1)}
            aria-label="Diapo suivante"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-ink/70 p-2.5 text-white/80 backdrop-blur transition hover:border-accent/40 hover:text-white"
          >
            <ChevronRight size={18} />
          </button>

          <div className="mt-5 flex items-center justify-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => goTo(i)}
                aria-label={`Aller à la diapo ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? 'w-7 bg-accent' : 'w-2.5 bg-white/15 hover:bg-white/30'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
