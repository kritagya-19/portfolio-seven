import { useRef, type ReactNode } from 'react';
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export type Project = {
  name: string;
  /** Optional Doom dossier code (e.g. "PRJ // 01") */
  code?: string;
  /** One sentence for screen readers: what the site is. */
  summary: string;
  url: string;
  /** Short address shown on the button when the real one is long. */
  display?: string;
  /** A preview image of the site, ideally 16:9. */
  image: string;
  /** The arrow's colour, from the site's own brand. */
  accent: string;
};

export const DEFAULT_PROJECTS: Project[] = [
  {
    name: 'Latveria OS — Design System',
    code: 'PRJ // 01',
    summary:
      'A multi-brand dark-first component library and Figma token architecture engineered for enterprise dashboards.',
    url: 'https://latveria-os.dev',
    display: 'latveria-os.dev',
    image: '/project-1.jpg',
    accent: '#1d761c',
  },
  {
    name: 'Chrono Interactive Showcase',
    code: 'PRJ // 02',
    summary:
      'Scroll-choreographed product storytelling experience with custom GSAP timelines and cursor-driven masks.',
    url: 'https://chrono-motion.dev',
    display: 'chrono-motion.dev',
    image: '/project-2.png',
    accent: '#1d761c',
  },
  {
    name: 'Vanguard Telemetry Console',
    code: 'PRJ // 03',
    summary:
      'Real-time observability interface featuring keyboard-first command palettes and virtualized data tables.',
    url: 'https://vanguard-ops.dev',
    display: 'vanguard-ops.dev',
    image: '/project-3.jpg',
    accent: '#1d761c',
  },
  {
    name: 'Aegis Headless Commerce',
    code: 'PRJ // 04',
    summary:
      'Minimalist editorial storefront built for sub-second page loads and accessible checkout flows.',
    url: 'https://aegis-commerce.dev',
    display: 'aegis-commerce.dev',
    image: '/project-4.png',
    accent: '#1d761c',
  },
];

const host = (url: string) =>
  url.replace(/^https?:\/\//, '').replace(/\/$/, '');
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export type ProjectDeckProps = {
  id?: string;
  projects?: Project[];
  /** The page ground; the cut-out corner that holds the visit button is filled with it. */
  ground?: string;
  className?: string;
  children?: ReactNode;
};

export function ProjectDeck({
  id = 'projects',
  projects = DEFAULT_PROJECTS,
  ground = '#000000',
  className,
  children,
}: ProjectDeckProps) {
  const deck = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion() ?? false;
  const count = projects.length;
  const { scrollYProgress } = useScroll({
    target: deck,
    offset: ['start start', 'end end'],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 380,
    damping: 48,
    mass: 0.35,
  });

  const sealRotate = useTransform(progress, [0, 1], [0, 45]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={deck}
        id={id}
        className={cn('relative w-full bg-[#000000]', className)}
        style={{ height: `${Math.max(1, count) * 100}svh` }}
        aria-label="Projects"
      >
        <div className="sticky top-0 grid h-[100svh] place-items-center overflow-hidden px-5 [perspective:1800px] sm:px-10 lg:px-14">
          {/* Doom Atmospheric Elements in Stage Margins */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute top-6 left-6 z-0 size-36 opacity-35 sm:size-52"
            style={reduce ? undefined : { rotate: sealRotate }}
          >
            <svg viewBox="0 0 220 220" fill="none" className="size-full">
              <circle
                cx="110"
                cy="110"
                r="102"
                stroke="#1d761c"
                strokeWidth="1"
                strokeDasharray="14 7 4 7"
              />
              <polygon
                points="110,18 190,64 190,156 110,202 30,156 30,64"
                stroke="#585855"
                strokeWidth="1"
              />
            </svg>
          </motion.div>

          <img
            src="/doom-action.png"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            draggable={false}
            className="pointer-events-none absolute right-6 top-6 z-0 w-20 opacity-45 sm:w-28"
          />

          <img
            src="/doom-chibi.png"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            draggable={false}
            className="pointer-events-none absolute bottom-6 left-6 z-0 w-16 opacity-45 sm:w-24"
          />

          {projects.map((p, i) => (
            <Card
              key={p.url}
              p={p}
              i={i}
              count={count}
              progress={progress}
              still={reduce}
              ground={ground}
            />
          ))}
        </div>
      </section>
      {children}
    </MotionConfig>
  );
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const ENTER = 0.72;

function arrived(j: number, v: number, count: number) {
  if (j <= 0) return 1;
  const span = Math.max(1, count - 1);
  return easeOut(clamp01((v * span - (j - 1)) / ENTER));
}

function Card({
  p,
  i,
  count,
  progress,
  still,
  ground,
}: {
  p: Project;
  i: number;
  count: number;
  progress: MotionValue<number>;
  still: boolean;
  ground: string;
}) {
  const above = (v: number) => {
    let n = 0;
    for (let j = i + 1; j < count; j++) n += arrived(j, v, count);
    return Math.min(3, n);
  };
  const y = useTransform(
    progress,
    (v) => `${(1 - arrived(i, v, count)) * 108 - above(v) * 5}svh`
  );
  const rotateX = useTransform(
    progress,
    (v) => -(1 - arrived(i, v, count)) * 30 + above(v) * 5
  );
  const scale = useTransform(
    progress,
    (v) => 0.9 + 0.1 * arrived(i, v, count) - above(v) * 0.05
  );
  const filter = useTransform(
    progress,
    (v) =>
      `blur(${((1 - arrived(i, v, count)) ** 2 * 12 + above(v) * 1.1).toFixed(2)}px)`
  );
  const dim = useTransform(progress, (v) => above(v) * 0.22);
  const stillY = useTransform(progress, (v) =>
    arrived(i, v, count) >= 0.5 ? '0svh' : '110svh'
  );

  return (
    <motion.article
      aria-label={`${p.name}: ${p.summary}`}
      className="col-start-1 row-start-1 mt-[2svh] w-[min(100%,calc(84svh*16/9),1400px)] origin-[50%_25%] will-change-[transform,filter] max-sm:w-full"
      style={{
        zIndex: i + 1,
        ...(still ? { y: stillY } : { y, rotateX, scale, filter }),
      }}
    >
      <div
        className="relative overflow-hidden rounded-[22px] border border-[#585855]/75"
        style={{ background: ground }}
      >
        {/* Industrial Doom Armor Corner Rivets */}
        <span className="doom-rivet doom-rivet--tl" aria-hidden="true" />
        <span className="doom-rivet doom-rivet--tr" aria-hidden="true" />
        <span className="doom-rivet doom-rivet--bl" aria-hidden="true" />

        {p.code && (
          <span
            aria-hidden="true"
            className="absolute top-4 left-6 z-10 border border-[#1d761c]/70 bg-[#070b08] px-3 py-1 text-[10px] font-semibold tracking-[0.22em] text-[#2ea043] uppercase"
          >
            {p.code}
          </span>
        )}

        <img
          src={p.image}
          alt={`${p.name} preview`}
          loading={i < 2 ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className="block aspect-[16/9] w-full object-cover object-center max-sm:aspect-[4/5]"
        />
        <Visit p={p} ground={ground} />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[#000000]"
          style={{ opacity: still ? 0 : dim }}
        />
      </div>
    </motion.article>
  );
}

function Visit({ p, ground }: { p: Project; ground: string }) {
  const R = 18;
  const corner = (
    <svg aria-hidden width={R} height={R} viewBox={`0 0 ${R} ${R}`} className="block">
      <path d={`M${R} 0 V${R} H0 A${R} ${R} 0 0 0 ${R} 0 Z`} fill={ground} />
    </svg>
  );

  return (
    <div className="absolute right-0 bottom-0 z-10">
      <div className="absolute right-0 bottom-full">{corner}</div>
      <div className="absolute right-full bottom-0">{corner}</div>
      <a
        href={p.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Visit ${p.name} at ${host(p.url)} (opens in a new tab)`}
        className="group flex items-center gap-4 rounded-tl-[20px] border-t border-l border-[#1d761c]/60 py-3 pr-2 pl-5 text-[#dbd8cc] outline-none sm:gap-5 sm:py-3.5 sm:pl-7"
        style={{ background: ground }}
      >
        <span className="flex flex-col leading-tight">
          <span className="font-['Cinzel',Georgia,serif] text-[15px] font-bold tracking-[0.06em] text-[#dbd8cc] uppercase sm:text-[18px]">
            {p.name}
          </span>
          <span className="text-[12px] tracking-[0.14em] text-[#9c9a90] uppercase underline-offset-4 group-hover:underline group-focus-visible:underline sm:text-[13px]">
            {p.display ?? host(p.url)}
          </span>
        </span>
        <span
          className="grid size-10 place-items-center rounded-full border border-[#2ea043] text-[#dbd8cc] transition-transform duration-200 ease-out group-hover:rotate-45 group-active:scale-90 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 sm:size-[48px]"
          style={{ background: p.accent, outlineColor: p.accent }}
        >
          <ArrowUpRight className="size-5 sm:size-5" strokeWidth={2.2} />
        </span>
      </a>
    </div>
  );
}
