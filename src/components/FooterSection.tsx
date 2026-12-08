import { ArrowUp, ArrowUpRight } from 'lucide-react';

export interface FooterSectionProps {
  name: string;
  email?: string;
  instagramUrl?: string;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'What I Do', href: '#skills' },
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
        <div className="doom-footer-top">
          {/* Brand + Doom Crest */}
          <div className="doom-footer-brand-col">
            <div className="doom-footer-brand-row">
              <svg
                viewBox="0 0 36 42"
                fill="none"
                className="doom-footer-crest"
                aria-hidden="true"
              >
                <path
                  d="M18 2L33 10.5V27L18 40L3 27V10.5L18 2Z"
                  fill="#080e09"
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
                <line
                  x1="14"
                  y1="26"
                  x2="22"
                  y2="26"
                  stroke="#dbd8cc"
                  strokeWidth="1"
                />
              </svg>
              <div>
                <p className="doom-footer-name">{name}</p>
                <p className="doom-footer-role">UI/UX &amp; Frontend</p>
              </div>
            </div>

            <p className="doom-footer-status">
              <span className="doom-status-dot" aria-hidden="true" />
              Available for select collaborations
            </p>
          </div>

          {/* Minimal Navigation */}
          <nav className="doom-footer-nav" aria-label="Footer Navigation">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="doom-footer-link">
                {link.label}
              </a>
            ))}
          </nav>

          {/* Direct Links & Back to Top */}
          <div className="doom-footer-actions">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="doom-footer-ext"
            >
              Instagram
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a href={`mailto:${email}`} className="doom-footer-ext">
              Email
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="doom-footer-top-btn"
              aria-label="Scroll back to top"
            >
              Top
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="doom-footer-bottom">
          <span>&copy; 2026 {name}. All rights reserved.</span>
          <span className="doom-footer-sig">
            <span className="doom-footer-sig-dot" aria-hidden="true" />
            Latverian Precision // Doomsday Edition
          </span>
        </div>
      </div>
    </footer>
  );
}
