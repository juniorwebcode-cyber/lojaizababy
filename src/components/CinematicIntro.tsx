import { useEffect, useRef, useState, type CSSProperties } from 'react';

interface CinematicIntroProps {
  storeName: string;
  instagramHandle: string;
  onComplete: () => void;
}

const SCENES = [
  {
    src: '/src/assets/images/encantada_campaign_hero_1798640744803.jpg',
    alt: 'Cena 1 — Campanha Encantada',
    cls: 'intro-scene-1',
    priority: 'high' as const,
  },
  {
    src: '/src/assets/images/encantada_campaign_editorial_1798640745128.jpg',
    alt: 'Cena 2 — Editorial Marsala e Pérolas',
    cls: 'intro-scene-2',
    priority: 'auto' as const,
  },
  {
    src: '/src/assets/images/encantada_noir_collection_1798640746738.jpg',
    alt: 'Cena 3 — Coleção Noir Chantilly',
    cls: 'intro-scene-3',
    priority: 'auto' as const,
  },
  {
    src: '/src/assets/images/encantada_ivory_bridal_1798640745469.jpg',
    alt: 'Cena 4 — Linha Noite Ivory Seda',
    cls: 'intro-scene-4',
    priority: 'auto' as const,
  },
];

const INTRO_DURATION_MS = 6000;
const EXIT_FADE_MS = 750;

function makeBokehSprite(rgb: string, size = 64): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (g) {
    const r = size / 2;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, `rgba(${rgb}, 0.95)`);
    grad.addColorStop(0.4, `rgba(${rgb}, 0.35)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
  }
  return c;
}

export function CinematicIntro({
  storeName,
  instagramHandle,
  onComplete,
}: CinematicIntroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [exiting, setExiting] = useState(false);
  const [grainBg, setGrainBg] = useState<string>('');
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setExiting(true);
    window.setTimeout(() => {
      onCompleteRef.current();
    }, EXIT_FADE_MS);
  };

  // Prevent background scroll while cinema opening plays
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Single lightweight timeout — ZERO per-frame React re-renders!
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReduced ? 900 : INTRO_DURATION_MS;
    const t = window.setTimeout(finish, duration);
    return () => window.clearTimeout(t);
  }, []);

  // Pre-bake a tiny 96x96 static film-grain tile once (zero CPU per frame vs SVG feTurbulence)
  useEffect(() => {
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(96, 96);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 20;
    }
    ctx.putImageData(img, 0, 0);
    setGrainBg(c.toDataURL('image/png'));
  }, []);

  // Ultra-fast sprite-cached bokeh & champagne silk-dust particles (no per-frame gradient allocations)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const sprites = [
      makeBokehSprite('231, 203, 160'), // champagne gold
      makeBokehSprite('255, 244, 232'), // warm silk ivory
      makeBokehSprite('216, 152, 174'), // muted rose dust
    ];

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize, { passive: true });

    const count = width < 768 ? 22 : 44;
    const particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: i % 8 === 0 ? 22 + Math.random() * 28 : 5 + Math.random() * 11,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.2 + Math.random() * 0.48),
      alpha: i % 8 === 0 ? 0.1 + Math.random() * 0.12 : 0.28 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      sprite: sprites[i % sprites.length],
    }));

    let rafId = 0;
    const render = (t: number) => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx + Math.sin(t * 0.0008 + p.phase) * 0.14;
          p.y += p.vy;
          if (p.y < -40) {
            p.y = height + 40;
            p.x = Math.random() * width;
          }
          if (p.x < -40) p.x = width + 40;
          if (p.x > width + 40) p.x = -40;

          ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(t * 0.002 + p.phase));
          const half = p.size * 0.5;
          ctx.drawImage(p.sprite, p.x - half, p.y - half, p.size, p.size);
        }
        ctx.globalAlpha = 1;
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const titleChars = storeName.split('');

  return (
    <div
      role="presentation"
      aria-label={`Abertura cinematográfica ${storeName}`}
      className={`fixed inset-0 z-[100] w-screen h-[100dvh] bg-[#080507] overflow-hidden select-none transition-all duration-[750ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        exiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* 1. Pure GPU cross-fading cinema photography reel */}
      {SCENES.map((scene) => (
        <img
          key={scene.src}
          src={scene.src}
          alt={scene.alt}
          decoding="async"
          fetchPriority={scene.priority}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover opacity-0 ${scene.cls}`}
        />
      ))}

      {/* 2. Atmospheric vignette & warm chiaroscuro depth */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_50%,transparent_0%,rgba(8,5,7,0.52)_58%,rgba(8,5,7,0.92)_100%)]"
      />

      {/* 3. Volumetric golden-champagne light leaks (pure radial gradients — ZERO CSS blur lag) */}
      <div aria-hidden="true" className="absolute -inset-1/3 intro-light-leak pointer-events-none" />
      <div
        aria-hidden="true"
        className="absolute -inset-1/3 intro-light-leak-secondary pointer-events-none"
      />

      {/* 4. Sprite-cached bokeh & golden silk-dust canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* 5. Zero-cost pre-baked 35mm film grain tile */}
      {grainBg && (
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url(${grainBg})` }}
          className="pointer-events-none absolute inset-0 opacity-65 mix-blend-screen"
        />
      )}

      {/* 6. Anamorphic horizontal champagne lens flare beam (pure transform + opacity) */}
      <div
        aria-hidden="true"
        className="intro-flare-beam pointer-events-none absolute left-0 right-0 top-1/2 h-[2px] bg-gradient-to-r from-transparent via-[#F6E4C3] to-transparent"
      />
      <div
        aria-hidden="true"
        className="intro-flare-glow pointer-events-none absolute left-1/2 top-1/2 w-[78vw] h-[22vh] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(231,203,160,0.52)_0%,rgba(122,31,61,0.16)_45%,transparent_75%)]"
      />

      {/* 7. Massive completely FREE unboxed editorial reveal (NO square, NO circle!) */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-5 text-center">
        {/* Delicate free-floating butterfly crest line */}
        <div className="mb-5 intro-crest">
          <svg
            viewBox="0 0 120 52"
            fill="none"
            className="w-16 md:w-22 h-auto text-[#E7CBA0] drop-shadow-[0_0_20px_rgba(231,203,160,0.45)]"
            aria-hidden="true"
          >
            <path
              d="M60 28 C48 6, 18 2, 12 18 C7 31, 30 34, 60 28 Z"
              stroke="currentColor"
              strokeWidth="0.9"
              className="intro-wing-left"
            />
            <path
              d="M60 28 C72 6, 102 2, 108 18 C113 31, 90 34, 60 28 Z"
              stroke="currentColor"
              strokeWidth="0.9"
              className="intro-wing-right"
            />
            <path
              d="M60 29 C46 34, 28 45, 36 48 C45 50, 56 39, 60 29 Z"
              stroke="currentColor"
              strokeWidth="0.8"
            />
            <path
              d="M60 29 C74 34, 92 45, 84 48 C75 50, 64 39, 60 29 Z"
              stroke="currentColor"
              strokeWidth="0.8"
            />
            <path d="M60 19 L60 36" stroke="currentColor" strokeWidth="0.9" />
            <path d="M60 19 C57 12, 54 10, 52 9" stroke="currentColor" strokeWidth="0.7" />
            <path d="M60 19 C63 12, 66 10, 68 9" stroke="currentColor" strokeWidth="0.7" />
          </svg>
        </div>

        {/* Monumental free-floating wordmark with GPU stagger & gold sheen */}
        <h1
          aria-label={storeName}
          className="intro-track font-display font-normal text-[clamp(2.85rem,13.5vw,12.5rem)] leading-[0.94] whitespace-nowrap drop-shadow-[0_14px_40px_rgba(0,0,0,0.58)]"
        >
          {titleChars.map((ch, idx) => {
            const style = {
              '--char-delay': `${1.2 + idx * 0.08}s`,
              '--shimmer-delay': `${1.45 + idx * 0.08}s`,
            } as CSSProperties;
            return (
              <span
                key={`${ch}-${idx}`}
                style={style}
                className="inline-block intro-char intro-gold-shimmer"
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            );
          })}
        </h1>

        {/* Expanding free champagne hairline */}
        <div
          aria-hidden="true"
          className="intro-line w-[min(360px,62vw)] h-[1px] mt-5 mb-5 bg-gradient-to-r from-transparent via-[#E7CBA0] to-transparent origin-center"
        />

        {/* Delicate free-floating couture subtitle */}
        <p className="intro-subtitle max-w-[92vw] text-[11px] sm:text-[13px] md:text-[15px] leading-relaxed tracking-[0.2em] sm:tracking-[0.26em] uppercase text-[#F0E2CC] font-normal">
          Lingerie &nbsp;·&nbsp; Moda Íntima &nbsp;·&nbsp; {instagramHandle}
        </p>
      </div>

      {/* 8. Final subtle golden veil bloom right before dissolving into storefront */}
      <div
        aria-hidden="true"
        className="intro-exit-bloom pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#F6E4C3_0%,rgba(231,203,160,0.2)_45%,transparent_80%)]"
      />

      {/* 9. Unobtrusive top-right skip trigger */}
      <button
        type="button"
        onClick={finish}
        className="nav-link-underline touch-manipulation absolute top-5 right-5 md:top-8 md:right-10 z-20 text-[11px] tracking-[0.18em] uppercase text-[#E7CBA0]/90 hover:text-white transition-colors cursor-pointer py-2 px-1"
      >
        Pular
      </button>

      {/* 10. Slim bottom edge-to-edge cinema progress hairline */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FAF7F4]/12 z-20"
      >
        <div className="intro-progress h-full w-full bg-gradient-to-r from-[#7A1F3D] via-[#E7CBA0] to-[#FFF2DA] origin-left" />
      </div>
    </div>
  );
}
