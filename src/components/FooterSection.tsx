import { ArrowUp, ArrowUpRight } from 'lucide-react';

export interface FooterSectionProps {
  name: string;
  email?: string;
  instagramUrl?: string;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
];

export function FooterSection({
  name,
  email = 'hello@kushalsahu.dev',
  instagramUrl = 'https://www.instagram.com/boostandelevate_/',
}: FooterSectionProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="doom-site-footer" aria-label="Site Footer">
      <div className="doom-footer-shell">
        {/* Minimal Typographic Top Row */}
        <div className="doom-footer-bar">
          <div className="doom-footer-identity">
            <svg
              viewBox="0 0 36 42"
              fill="none"
              className="doom-footer-crest"
              aria-hidden="true"
            >
              <path
                d="M18 2L33 10.5V27L18 40L3 27V10.5L18 2Z"
                fill="#070b08"
                stroke="#1d761c"
                strokeWidth="1.4"
              />
              <path
                d="M18 8L27 13V24L18 33L9 24V13L18 8Z"
                stroke="#dbd8cc"
                strokeWidth="1"
              />
              <path d="M11 19L16 20.5L15 22L10.5 20.5Z" fill="#2ea043" />
              <path d="M25 19L20 20.5L21 22L25.5 20.5Z" fill="#2ea043" />
            </svg>
            <span className="doom-footer-role">UI/UX &amp; Frontend</span>
          </div>

          <nav className="doom-footer-nav" aria-label="Footer Navigation">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="doom-footer-link">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="doom-footer-links">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="doom-footer-link doom-footer-link--icon"
            >
              Instagram
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={`mailto:${email}`}
              className="doom-footer-link doom-footer-link--icon"
            >
              Email
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="doom-footer-link doom-footer-link--icon doom-footer-top-trigger"
              aria-label="Scroll back to top"
            >
              Top
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Oversized Editorial Wordmark + Subtle Doom Character & Hex Seal */}
        <div className="doom-footer-wordmark-wrap" aria-hidden="true">
          <svg
            viewBox="0 0 200 200"
            fill="none"
            className="doom-footer-seal"
          >
            <circle
              cx="100"
              cy="100"
              r="90"
              stroke="#1d761c"
              strokeWidth="1"
              strokeDasharray="12 6 3 6"
              opacity="0.38"
            />
            <polygon
              points="100,18 171,59 171,141 100,182 29,141 29,59"
              stroke="#585855"
              strokeWidth="0.9"
              opacity="0.32"
            />
          </svg>

          <p className="doom-footer-wordmark">{name}</p>

          <img
            src="/doom-sumie.png"
            alt=""
            className="doom-footer-char"
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </div>

        {/* Micro Bottom Line */}
        <div className="doom-footer-bottom">
          <span>&copy; 2026 {name}</span>
          <span>Doomsday Edition</span>
        </div>
      </div>
    </footer>
  );
}
