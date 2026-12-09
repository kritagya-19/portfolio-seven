import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';

gsap.registerPlugin(ScrollTrigger);

interface PortfolioProject {
  id: string;
  code: string;
  year: string;
  category: string;
  name: string;
  image: string;
  url: string;
}

const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'latveria-os',
    code: '01',
    year: '2026',
    category: 'UI/UX & Design System',
    name: 'Latveria OS — Design System',
    image: 'https://i.pinimg.com/736x/c1/67/70/c1677074d5f6106ed05834f9f7ee219b.jpg',
    url: 'https://www.instagram.com/boostandelevate_/',
  },
  {
    id: 'chrono-engine',
    code: '02',
    year: '2026',
    category: 'Interactive Motion',
    name: 'Chrono Interactive Showcase',
    image: 'https://i.pinimg.com/1200x/0a/ba/5e/0aba5e2c9262278edda931471170081b.jpg',
    url: 'https://www.instagram.com/boostandelevate_/',
  },
  {
    id: 'vanguard-console',
    code: '03',
    year: '2025',
    category: 'Frontend Engineering',
    name: 'Vanguard Telemetry Console',
    image: 'https://i.pinimg.com/1200x/62/55/46/62554617c86e5339ab798f189b6364b8.jpg',
    url: 'https://www.instagram.com/boostandelevate_/',
  },
  {
    id: 'aegis-storefront',
    code: '04',
    year: '2025',
    category: 'Headless Commerce',
    name: 'Aegis Headless Commerce',
    image: '/project/Screenshot 2026-12-08 141338.png',
    url: 'https://www.instagram.com/boostandelevate_/',
  },
];

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion) return;

    const cards = cardRefs.current.filter(
      (el): el is HTMLAnchorElement => el !== null
    );
    if (cards.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="doom-projects-section"
      aria-label="My Projects"
    >
      <div className="doom-projects-shell">
        {/* Top Editorial Header: Stacked MY PROJECTS + Right Vertical-Lined Quote */}
        <header className="doom-projects-header">
          <h2 className="doom-projects-heading">
            My
            <span>Projects</span>
          </h2>

          <blockquote className="doom-projects-quote">
            “Code is my craft; scalable React &amp; GSAP architecture is how I
            bring ideas to life.”
          </blockquote>
        </header>

        {/* 2x2 Project Grid (2 cards per row, 4 cards total) */}
        <div className="doom-projects-grid">
          {PORTFOLIO_PROJECTS.map((project, idx) => (
            <a
              key={project.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="doom-project-card"
              aria-label={`Open ${project.name} (${project.category})`}
            >
              <img
                src={project.image}
                alt={`${project.name} preview`}
                className="doom-project-img"
                loading={idx < 2 ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
              />

              <span className="doom-project-arrow" aria-hidden="true">
                <ArrowUpRight className="w-4 h-4" />
              </span>

              <div className="doom-project-overlay">
                <span className="doom-project-meta">
                  {project.code} // {project.category}
                </span>
                <h3 className="doom-project-title">{project.name}</h3>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
