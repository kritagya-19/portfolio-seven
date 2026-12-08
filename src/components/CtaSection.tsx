import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

gsap.registerPlugin(ScrollTrigger);

export interface CtaSectionProps {
  name: string;
  email?: string;
}

export function CtaSection({
  name,
  email = 'hello@arjunmehta.dev',
}: CtaSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const zoomImgRef = useRef<HTMLImageElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const img = zoomImgRef.current;
    if (!section || !img || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        img,
        { scale: 0.88, y: 24 },
        {
          scale: 1.14,
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: 1.1,
          },
        }
      );
    }, section);

    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (isTouch) {
      return () => ctx.revert();
    }

    const xTo = gsap.quickTo(img, 'x', { duration: 0.45, ease: 'power3.out' });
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
      xTo(nx * 20);
    };

    const handlePointerLeave = () => {
      xTo(0);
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
      id="contact"
      className="doom-cta-section"
      aria-label="Contact Call to Action"
    >
      {/* Top Latverian Divider */}
      <div className="doom-divider" aria-hidden="true">
        <span className="doom-divider-line" />
        <svg
          viewBox="0 0 36 36"
          fill="none"
          className="doom-divider-emblem"
          xmlns="http://www.w3.org/2000/svg"
        >
          <polygon
            points="18,2 34,18 18,34 2,18"
            stroke="#1d761c"
            strokeWidth="1.5"
            fill="#0a100b"
          />
          <circle cx="18" cy="18" r="4.5" stroke="#dbd8cc" strokeWidth="1" />
          <circle cx="18" cy="18" r="2" fill="#2ea043" />
        </svg>
        <span className="doom-divider-line" />
      </div>

      <div className="doom-cta-grid">
        {/* Left: Editorial CTA Copy & Actions */}
        <motion.div
          className="doom-cta-content"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="doom-about-eyebrow">Transmission // Contact</p>

          <h2 className="doom-cta-heading">
            Summon The
            <span>Next Build.</span>
          </h2>

          <p className="doom-cta-desc">
            Available for select UI/UX design, frontend engineering, and
            interactive web collaborations crafted with precision and intent.
          </p>

          <div className="doom-cta-actions">
            <a href={`mailto:${email}`} className="doom-cta-btn doom-cta-btn--primary">
              Start a Conversation
              <ArrowUpRight className="size-4" strokeWidth={2} />
            </a>
            <a href="#" className="doom-cta-btn doom-cta-btn--ghost">
              Back to Top
              <ArrowUp className="size-4" strokeWidth={2} />
            </a>
          </div>
        </motion.div>

        {/* Right: Scroll-Zoomed Anime Doctor Doom Visual */}
        <div className="doom-cta-visual">
          <span className="doom-rivet doom-rivet--tl" aria-hidden="true" />
          <span className="doom-rivet doom-rivet--tr" aria-hidden="true" />
          <span className="doom-rivet doom-rivet--bl" aria-hidden="true" />
          <span className="doom-rivet doom-rivet--br" aria-hidden="true" />

          <div className="doom-cta-stage">
            <img
              ref={zoomImgRef}
              src="/doom-action.png"
              alt="Doctor Doom anime character unleashing emerald arcane energy"
              className="doom-cta-anime-img"
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </div>
        </div>
      </div>

      {/* Minimal Matte Footer */}
      <footer className="doom-footer">
        <span className="doom-footer-brand">{name} &mdash; UI/UX &amp; Frontend</span>
        <span className="doom-footer-copy">&copy; 2026</span>
      </footer>
    </section>
  );
}
