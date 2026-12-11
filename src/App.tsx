import HeroCursorReveal from './components/HeroCursorReveal';
import { InfiniteRibbon } from '@/components/ui/infinite-ribbon';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { CtaSection } from './components/CtaSection';
import { FooterSection } from './components/FooterSection';

// Update with your friend's first and last name
const FRIEND_FIRST_NAME = 'Kushal';
const FRIEND_LAST_NAME = 'Sahu';

export function App() {
  return (
    <main>
      <section className="hero-section" aria-label="Portfolio Hero">
        <div className="hero-doom-light" aria-hidden="true" />

        <div className="hero-behind-name" aria-hidden="true">
          <h1 className="hero-behind-title">
            {FRIEND_FIRST_NAME} {FRIEND_LAST_NAME}
          </h1>
        </div>

        <div className="hero-backdrop">
          <HeroCursorReveal
            mainImage="/i1h.png"
            revealImage="/i2h.png"
            noiseImage="/noise.png"
            subjectAspect={1672 / 941}
            backgroundColor="#000000"
            lineColor="#152416"
            accentColor="#2ea043"
            showBackdrop={false}
          />
        </div>
      </section>

      {/* Dual Doomsday Infinite Ribbons */}
      <section
        id="work"
        className="doom-ribbon-section"
        aria-label="Roles and Disciplines"
      >
        <InfiniteRibbon
          repeat={6}
          duration={26}
          rotation={3.5}
          className="absolute z-10 w-[110%] max-w-none border-y border-[#1d761c] bg-[#152416] py-3 text-[#dbd8cc] dark:bg-[#152416] dark:text-[#dbd8cc]"
        >
          <span className="doom-ribbon-item">
            <span className="doom-ribbon-text">UI/UX Designer</span>
            <img
              src="/doom-chibi.png"
              alt=""
              className="doom-ribbon-char"
              draggable={false}
            />
            <span className="doom-ribbon-text doom-ribbon-text--accent">
              Frontend Developer
            </span>
            <img
              src="/doom-action.png"
              alt=""
              className="doom-ribbon-char"
              draggable={false}
            />
          </span>
        </InfiniteRibbon>

        <InfiniteRibbon
          repeat={6}
          duration={30}
          reverse={true}
          rotation={-3.5}
          className="relative z-20 w-[110%] max-w-none border-y border-[#585855] bg-[#0c100d] py-3 text-[#dbd8cc] dark:bg-[#0c100d] dark:text-[#dbd8cc]"
        >
          <span className="doom-ribbon-item">
            <span className="doom-ribbon-text doom-ribbon-text--accent">
              Frontend Developer
            </span>
            <img
              src="/doom-sumie.png"
              alt=""
              className="doom-ribbon-char"
              draggable={false}
            />
            <span className="doom-ribbon-text">UI/UX Designer</span>
            <img
              src="/doom-anime.png"
              alt=""
              className="doom-ribbon-char"
              draggable={false}
            />
          </span>
        </InfiniteRibbon>
      </section>

      <ProjectsSection />

      <SkillsSection />

      <AboutSection name={`${FRIEND_FIRST_NAME} ${FRIEND_LAST_NAME}`} />

      <CtaSection />

      <FooterSection name={`${FRIEND_FIRST_NAME} ${FRIEND_LAST_NAME}`} />
    </main>
  );
}

export default App;
