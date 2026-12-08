import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useReducedMotion } from 'motion/react';

gsap.registerPlugin(ScrollTrigger);

export interface AboutSectionProps {
  name: string;
  imageSrc?: string;
}

export function AboutSection({
  name,
  imageSrc = '/img2.png',
}: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const portraitImgRef = useRef<HTMLImageElement | null>(null);
  const sealLayerRef = useRef<HTMLDivElement | null>(null);
  const sumieLayerRef = useRef<HTMLImageElement | null>(null);
  const textRevealRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const paragraphs = [
    `I'm ${name}, a UI/UX Designer and Frontend Developer forging high-precision digital experiences where disciplined engineering meets cinematic motion. Over the past three years, I've focused on transforming complex product ideas into sharp, memorable interfaces that feel effortless to navigate.I build digital products with a strong focus on visual hierarchy, scalable React and TypeScript architecture, responsive interfaces, and GSAP-powered interactions.`,
  ];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion) return;

    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

    // 1. GSAP ScrollTrigger Parallax
    const ctx = gsap.context(() => {
      if (portraitImgRef.current) {
        gsap.fromTo(
          portraitImgRef.current,
          { scale: 1.09, yPercent: -3 },
          {
            scale: 1,
            yPercent: 3,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.1,
            },
          }
        );
      }

      if (sealLayerRef.current) {
        gsap.to(sealLayerRef.current, {
          yPercent: -18,
          rotation: 36,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.3,
          },
        });
      }

      if (sumieLayerRef.current) {
        gsap.fromTo(
          sumieLayerRef.current,
          { y: 35 },
          {
            y: -40,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          }
        );
      }

      // Word-by-word scroll-driven text reveal
      if (textRevealRef.current) {
        const words = textRevealRef.current.querySelectorAll<HTMLElement>(
          '.doom-reveal-word'
        );
        if (words.length > 0) {
          gsap.fromTo(
            words,
            {
              opacity: 0.2,
              filter: 'blur(4px)',
            },
            {
              opacity: 1,
              filter: 'blur(0px)',
              ease: 'none',
              stagger: 0.08,
              duration: 0.24,
              scrollTrigger: {
                trigger: textRevealRef.current,
                start: 'top 80%',
                end: 'bottom 45%',
                scrub: 1,
              },
            }
          );
        }
      }
    }, section);

    // 2. Cursor-Driven Multi-Layer Parallax
    if (isTouch) {
      return () => ctx.revert();
    }

    const imgX = portraitImgRef.current
      ? gsap.quickTo(portraitImgRef.current, 'x', { duration: 0.45, ease: 'power3.out' })
      : null;
    const imgY = portraitImgRef.current
      ? gsap.quickTo(portraitImgRef.current, 'y', { duration: 0.45, ease: 'power3.out' })
      : null;

    const sealX = sealLayerRef.current
      ? gsap.quickTo(sealLayerRef.current, 'x', { duration: 0.55, ease: 'power3.out' })
      : null;
    const sealY = sealLayerRef.current
      ? gsap.quickTo(sealLayerRef.current, 'y', { duration: 0.55, ease: 'power3.out' })
      : null;

    const sumieX = sumieLayerRef.current
      ? gsap.quickTo(sumieLayerRef.current, 'x', { duration: 0.4, ease: 'power3.out' })
      : null;

    let rect = section.getBoundingClientRect();
    const updateRect = () => {
      rect = section.getBoundingClientRect();
    };

    const resizeObserver = new ResizeObserver(updateRect);
    resizeObserver.observe(section);
    window.addEventListener('scroll', updateRect, { passive: true });

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      imgX?.(nx * -14);
      imgY?.(ny * -14);
      sealX?.(nx * 22);
      sealY?.(ny * 22);
      sumieX?.(nx * 26);
    };

    const handlePointerLeave = () => {
      imgX?.(0);
      imgY?.(0);
      sealX?.(0);
      sealY?.(0);
      sumieX?.(0);
    };

    section.addEventListener('pointermove', handlePointerMove);
    section.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      ctx.revert();
      resizeObserver.disconnect();
      window.removeEventListener('scroll', updateRect);
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="doom-about-section"
      aria-label="About"
    >
      {/* Parallax Arcane Seal Behind Grid */}
      <div ref={sealLayerRef} className="doom-about-seal" aria-hidden="true">
        <svg viewBox="0 0 280 280" fill="none" className="w-full h-full">
          <circle
            cx="140"
            cy="140"
            r="130"
            stroke="#1d761c"
            strokeWidth="1"
            strokeDasharray="16 8 4 8"
            opacity="0.35"
          />
          <circle
            cx="140"
            cy="140"
            r="98"
            stroke="#585855"
            strokeWidth="1"
            strokeDasharray="3 7"
            opacity="0.3"
          />
          <polygon
            points="140,22 242,81 242,199 140,258 38,199 38,81"
            stroke="#1d761c"
            strokeWidth="1"
            opacity="0.28"
          />
        </svg>
      </div>

      <div className="doom-about-shell">
        {/* Editorial Top Header */}
        <motion.div
          className="doom-about-topbar"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div>
            <p className="doom-about-eyebrow">Dossier // Behind The Mask</p>
            <h2 className="doom-about-heading">
              Architect Of
              <span>Digital Realms.</span>
            </h2>
          </div>
        </motion.div>

        {/* Asymmetric Dossier Grid */}
        <div className="doom-about-bento">
          {/* Left: Multi-Layer Parallax Portrait Frame */}
          <motion.div
            className="doom-about-media"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="doom-portrait-frame">
              <span className="doom-rivet doom-rivet--tl" aria-hidden="true" />
              <span className="doom-rivet doom-rivet--tr" aria-hidden="true" />
              <span className="doom-rivet doom-rivet--bl" aria-hidden="true" />
              <span className="doom-rivet doom-rivet--br" aria-hidden="true" />

              <div className="doom-portrait-viewport">
                <img
                  src="/black-bg.jpg"
                  alt=""
                  aria-hidden="true"
                  className="doom-portrait-bg"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
                <img
                  ref={portraitImgRef}
                  src={imageSrc}
                  alt={`${name} portrait`}
                  className="doom-portrait-img"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </div>

              <div className="doom-portrait-footer">
                <span className="doom-portrait-name">{name}</span>
                <span className="doom-portrait-role">Design &times; Code</span>
              </div>
            </div>

            {/* Parallax Floating Doctor Doom Character */}
            <img
              ref={sumieLayerRef}
              src="/doom-anime.png"
              alt=""
              aria-hidden="true"
              className="doom-about-sumie"
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </motion.div>

          {/* Right: Editorial Scroll-Driven Word Reveal Text */}
          <div ref={textRevealRef} className="doom-about-editorial">
            {paragraphs.map((paragraph, pIdx) => (
              <p key={pIdx} className="doom-about-editorial-p">
                {paragraph.split(' ').map((word, wIdx, arr) => (
                  <span key={`${pIdx}-${wIdx}`}>
                    <span className="doom-reveal-word">{word}</span>
                    {wIdx < arr.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
