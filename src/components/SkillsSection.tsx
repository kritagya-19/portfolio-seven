import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from 'motion/react';

gsap.registerPlugin(ScrollTrigger);

interface SkillEntry {
  num: string;
  title: string;
  description: string;
  image: string;
}

const SKILLS: SkillEntry[] = [
  {
    num: '01',
    title: 'UI/UX Design',
    description:
      'Architecting dark-first visual hierarchies, scalable design systems, and intuitive user flows that turn complex products into effortless experiences.',
    image: '/doom-sumie.png',
  },
  {
    num: '02',
    title: 'Development',
    description:
      'Engineering fast, accessible React and TypeScript applications with modular component architecture and sub-second production performance.',
    image: '/doom-anime.png',
  },
  {
    num: '03',
    title: 'Motion',
    description:
      'Choreographing 60 FPS scroll-linked timelines, cursor-driven WebGL reveals, and tactile micro-interactions powered by GSAP and Motion.',
    image: '/doom-action.png',
  },
  {
    num: '04',
    title: 'Branding',
    description:
      'Forging distinctive digital identities, custom iconography, and cohesive visual languages that set products apart and command attention.',
    image: '/doom-chibi.png',
  },
];

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mediaParallaxRef = useRef<HTMLDivElement | null>(null);
  const runeParallaxRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage || prefersReducedMotion) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      const scrollDistance = () => SKILLS.length * window.innerHeight * 0.6;

      // Single unified pinned timeline so active step + parallax never desync
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${scrollDistance()}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(
              SKILLS.length - 1,
              Math.floor(self.progress * SKILLS.length)
            );
            setActiveIndex((prev) => (prev === idx ? prev : idx));
          },
        },
      });

      pinTriggerRef.current = tl.scrollTrigger ?? null;

      if (mediaParallaxRef.current) {
        tl.fromTo(
          mediaParallaxRef.current,
          { y: 24 },
          { y: -24, ease: 'none', duration: 1 },
          0
        );
      }

      if (runeParallaxRef.current) {
        tl.fromTo(
          runeParallaxRef.current,
          { yPercent: 6, rotation: 0 },
          { yPercent: -16, rotation: 40, ease: 'none', duration: 1 },
          0
        );
      }

      return () => {
        pinTriggerRef.current = null;
      };
    });

    const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(refreshId);
      pinTriggerRef.current = null;
      mm.revert();
    };
  }, [prefersReducedMotion]);

  const handleSelectSkill = (idx: number) => {
    setActiveIndex(idx);
    const st = pinTriggerRef.current;
    if (st) {
      const targetProgress = (idx + 0.35) / SKILLS.length;
      const targetY = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="doom-whatido-section"
      aria-label="What I Do"
    >
      <div ref={stageRef} className="doom-whatido-stage">
        {/* Subtle Background Doomsday Hex Seal */}
        <div
          ref={runeParallaxRef}
          className="doom-whatido-rune"
          aria-hidden="true"
        >
          <svg viewBox="0 0 260 260" fill="none" className="w-full h-full">
            <circle
              cx="130"
              cy="130"
              r="120"
              stroke="#1d761c"
              strokeWidth="1"
              strokeDasharray="14 8 4 8"
              opacity="0.28"
            />
            <polygon
              points="130,24 222,77 222,183 130,236 38,183 38,77"
              stroke="#585855"
              strokeWidth="1"
              opacity="0.24"
            />
          </svg>
        </div>

        <div className="doom-whatido-grid">
          {/* Left Column: WHAT I DO + Doom Logo + 01..04 List */}
          <div className="doom-whatido-left">
            <div className="doom-whatido-head">
              <svg
                viewBox="0 0 36 42"
                fill="none"
                className="doom-whatido-logo"
                aria-hidden="true"
              >
                <path
                  d="M18 2L33 10.5V27L18 40L3 27V10.5L18 2Z"
                  fill="#0a120b"
                  stroke="#1d761c"
                  strokeWidth="1.5"
                />
                <path
                  d="M18 8L27 13V24L18 33L9 24V13L18 8Z"
                  stroke="#dbd8cc"
                  strokeWidth="1.1"
                />
                <path d="M11 19L16 20.5L15 22L10.5 20.5Z" fill="#2ea043" />
                <path d="M25 19L20 20.5L21 22L25.5 20.5Z" fill="#2ea043" />
                <line x1="14" y1="26" x2="22" y2="26" stroke="#dbd8cc" strokeWidth="1" />
              </svg>
              <p className="doom-whatido-eyebrow">What I Do</p>
            </div>

            <ul className="doom-whatido-list" role="tablist" aria-label="Skills">
              {SKILLS.map((skill, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={skill.num}>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectSkill(idx)}
                      className={`doom-whatido-item ${
                        isActive ? 'doom-whatido-item--active' : ''
                      }`}
                    >
                      <span className="doom-whatido-num">{skill.num}</span>
                      <span className="doom-whatido-title">{skill.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right Column: Parallax Preview Image + Description */}
          <div ref={mediaParallaxRef} className="doom-whatido-right">
            <div className="doom-whatido-frame">
              <span className="doom-rivet doom-rivet--tl" aria-hidden="true" />
              <span className="doom-rivet doom-rivet--tr" aria-hidden="true" />
              <span className="doom-rivet doom-rivet--bl" aria-hidden="true" />
              <span className="doom-rivet doom-rivet--br" aria-hidden="true" />

              <div className="doom-whatido-media">
                {/* Subtle Arcane Ring behind Anime Character */}
                <svg
                  viewBox="0 0 200 200"
                  fill="none"
                  className="doom-whatido-media-ring"
                  aria-hidden="true"
                >
                  <circle
                    cx="100"
                    cy="100"
                    r="86"
                    stroke="#1d761c"
                    strokeWidth="1"
                    strokeDasharray="10 6"
                    opacity="0.45"
                  />
                  <polygon
                    points="100,22 168,61 168,139 100,178 32,139 32,61"
                    stroke="#585855"
                    strokeWidth="0.9"
                    opacity="0.4"
                  />
                </svg>

                {SKILLS.map((skill, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <img
                      key={skill.num}
                      src={skill.image}
                      alt={`${skill.title} — Doctor Doom anime visual`}
                      className={`doom-whatido-img ${
                        isActive ? 'doom-whatido-img--active' : ''
                      }`}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      aria-hidden={!isActive}
                    />
                  );
                })}
              </div>
            </div>

            <div className="doom-whatido-desc-stack">
              {SKILLS.map((skill, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <p
                    key={skill.num}
                    className={`doom-whatido-desc ${
                      isActive ? 'doom-whatido-desc--active' : ''
                    }`}
                    aria-hidden={!isActive}
                  >
                    {skill.description}
                  </p>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
