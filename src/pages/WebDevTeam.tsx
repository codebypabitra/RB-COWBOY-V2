import React, { useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { Code2, Github, Instagram, Linkedin } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ASSETS } from '../lib/assets';
import { handleImgErrorRetry } from '../lib/assetLoader';

interface WebDevMember {
  id: string;
  name: string;
  branch: string;
  year: string;
  badge: string;
  githubUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  avatar: string;
  accent: string;
}

const WEBDEV_MEMBERS: WebDevMember[] = [
  {
    id: 'subham-rout',
    name: 'Subham Rout',
    branch: 'B.Tech CSE',
    year: 'Final Year',
    badge: 'Robostreaks Member',
    githubUrl: 'https://github.com/',
    linkedinUrl: 'https://www.linkedin.com/school/parala-maharaja-engineering-college/',
    instagramUrl: 'https://www.instagram.com/robostreaks_pmec/',
    avatar: ASSETS.devLeadArchitect,
    accent: '#55FF55',
  },
  {
    id: 'ananya-sahoo',
    name: 'Ananya Sahoo',
    branch: 'B.Tech CSE',
    year: '3rd Year',
    badge: 'Robostreaks Member',
    githubUrl: 'https://github.com/',
    linkedinUrl: 'https://www.linkedin.com/school/parala-maharaja-engineering-college/',
    instagramUrl: 'https://www.instagram.com/robostreaks_pmec/',
    avatar: ASSETS.devFrontendBuilder,
    accent: '#55FFFF',
  },
];

const PARTICLE_COLORS = ['#55FF55', '#FFFF55', '#55FFFF', '#FFAA00', '#C77DFF'];
const PARTICLES = Array.from({ length: 22 }, (_, idx) => ({
  left: (idx * 43 + 9) % 100,
  size: 4 + (idx % 3) * 2,
  duration: 9 + (idx % 5) * 2.4,
  delay: -((idx * 1.5) % 12),
  sway: ((idx % 5) - 2) * 15,
  color: PARTICLE_COLORS[idx % PARTICLE_COLORS.length],
}));

const EASE = [0.22, 1, 0.36, 1] as const;
const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

const TEAM_CSS = `
.wd-page {
  --px: 'Press Start 2P', 'Courier New', monospace;
  --body: 'VT323', 'Courier New', monospace;
  --stone: #2b1c12;
  --stone-hi: #6e4a2e;
  --stone-lo: #160d07;
  font-family: var(--body);
  font-size: 21px;
  line-height: 1.3;
}
.wd-page *, .wd-page *::before, .wd-page *::after { box-sizing: border-box; }
.wd-bg {
  position: fixed; inset: 0; z-index: 0;
  background-color: #101926;
  background-size: cover; background-position: center; background-repeat: no-repeat;
}
.wd-shade {
  position: fixed; inset: 0; z-index: 1; pointer-events: none;
  background: radial-gradient(ellipse at center, rgba(0,0,0,0) 24%, rgba(0,0,0,.8) 100%),
              linear-gradient(180deg, rgba(8,12,22,.46) 0%, rgba(5,8,14,.86) 100%);
}
.wd-particles { position: fixed; inset: 0; z-index: 2; pointer-events: none; overflow: hidden; }
.wd-particles span { position: absolute; bottom: -12px; opacity: 0; box-shadow: 0 0 8px currentColor; animation: wd-rise linear infinite; }
@keyframes wd-rise {
  0%   { transform: translate(0, 0); opacity: 0; }
  12%  { opacity: .8; }
  50%  { transform: translate(var(--sway), -55vh); }
  90%  { opacity: .55; }
  100% { transform: translate(calc(var(--sway) * -1), -112vh); opacity: 0; }
}
.wd-title {
  font-family: var(--px);
  color: #fff;
  letter-spacing: 0.02em;
  text-shadow: 0 4px 0 #737373, 0 8px 0 #2b2b2b;
  font-size: clamp(1.35rem, 4.4vw, 3rem);
  line-height: 1.25;
}
.wd-card {
  background-color: var(--stone);
  background-image:
    linear-gradient(45deg, rgba(255,255,255,.03) 25%, transparent 25%, transparent 75%, rgba(255,255,255,.03) 75%),
    linear-gradient(45deg, rgba(0,0,0,.18) 25%, transparent 25%, transparent 75%, rgba(0,0,0,.18) 75%);
  background-size: 16px 16px;
  background-position: 0 0, 8px 8px;
  box-shadow: inset 4px 4px 0 var(--stone-hi), inset -4px -4px 0 var(--stone-lo), 0 0 0 3px #000, 8px 10px 0 2px rgba(0,0,0,.6);
}
.wd-card-bar { position: absolute; left: 4px; right: 4px; top: 4px; height: 6px; z-index: 2; }
.wd-thumb-frame {
  border: 3px solid #000;
  background: #170e09;
  box-shadow: inset 2px 2px 0 rgba(255,220,170,0.22), 0 6px 0 rgba(0,0,0,0.45);
}
.wd-page .wd-social-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 0;
  width: 100%;
  min-height: 34px;
  padding: 6px 5px;
  white-space: nowrap;
  overflow: hidden;
  font-family: 'Press Start 2P', monospace;
  font-size: 7px;
  letter-spacing: 0;
  text-transform: uppercase;
  line-height: 1.2;
  cursor: pointer;
  border-radius: 0;
  transition: background-color 100ms ease, box-shadow 100ms ease;
}
@media (max-width: 480px) {
  .wd-page .wd-social-btn {
    font-size: 6px;
    padding: 6px 3px;
    gap: 3px;
    min-height: 32px;
  }
}
`;

export default function WebDevTeam() {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <MotionConfig reducedMotion="user">
      <div className="wd-page relative flex min-h-screen flex-col overflow-x-clip text-white">
        <style>{TEAM_CSS}</style>
        <div className="wd-bg" style={{ backgroundImage: `url(${ASSETS.psBg})` }} />
        <div className="wd-shade" />

        <div className="wd-particles" aria-hidden="true">
          {PARTICLES.map((p, idx) => (
            <span
              key={idx}
              style={
                {
                  left: `${p.left}%`,
                  width: p.size,
                  height: p.size,
                  background: p.color,
                  animationDuration: `${p.duration}s`,
                  animationDelay: `${p.delay}s`,
                  '--sway': `${p.sway}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <Navbar />

        <main
          className="relative z-[5] mx-auto w-full max-w-5xl flex-1 px-4 pb-24 sm:px-6 lg:px-8"
          style={{ paddingTop: 'clamp(96px, 13vh, 135px)' }}
        >
          {/* Page Header */}
          <header className="relative mb-10 text-center sm:mb-12">
            <h1 className="wd-title m-0 mx-auto max-w-4xl [text-wrap:balance]">
              WEBDEV TEAM
            </h1>
          </header>

          {/* 2-Member Roster Grid */}
          <section aria-label="WebDev Team Members" className="mb-14">
            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
              {WEBDEV_MEMBERS.map((member, idx) => {
                const imgBroken = Boolean(failedImages[member.id]);
                return (
                  <motion.article
                    key={member.id}
                    className="wd-card group relative flex min-w-0 flex-col justify-between overflow-hidden p-5 sm:p-6"
                    style={{ '--accent': member.accent } as React.CSSProperties}
                    variants={CARD_VARIANTS}
                    initial="hidden"
                    animate="show"
                    transition={{ delay: 0.05 * idx }}
                  >
                    <div className="wd-card-bar" style={{ background: member.accent }} />

                    <div>
                      <div className="wd-thumb-frame relative block w-full overflow-hidden text-left">
                        <div className="relative aspect-square w-full overflow-hidden bg-[#160e08]">
                          {!imgBroken ? (
                            <img
                              src={member.avatar}
                              alt={`${member.name} — ${member.badge}`}
                              loading="eager"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={(e) =>
                                handleImgErrorRetry(e, 3, () =>
                                  setFailedImages((prev) => ({ ...prev, [member.id]: true }))
                                )
                              }
                              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                              <Code2 className="h-10 w-10" style={{ color: member.accent }} aria-hidden="true" />
                              <span className="font-['Press_Start_2P',monospace] text-sm text-white">
                                {member.name}
                              </span>
                            </div>
                          )}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/60 to-transparent"
                          />
                        </div>
                      </div>

                      {/* Identity: Only Robostreaks Member Badge, Name, Branch, Year */}
                      <div className="mt-5">
                        <span
                          className="inline-block border-2 border-black bg-[#170e09] px-2.5 py-1 font-['Press_Start_2P',monospace] text-[8px] uppercase tracking-wider shadow-[inset_2px_2px_0_rgba(255,220,170,0.18),2px_2px_0_#000]"
                          style={{ color: member.accent }}
                        >
                          {member.badge}
                        </span>

                        <h2 className="mt-3 font-['Press_Start_2P',monospace] text-base leading-snug text-white [text-shadow:2px_2px_0_#000] sm:text-lg">
                          {member.name}
                        </h2>

                        <p className="mt-2 font-['VT323',monospace] text-2xl leading-tight text-[#e6d3bd]">
                          {member.branch} · {member.year}
                        </p>
                      </div>
                    </div>

                    {/* Social Links Row: GitHub, LinkedIn, Instagram (compact fit inside card) */}
                    <div className="mt-5 grid grid-cols-3 gap-1.5 pt-1 sm:gap-2">
                      <a
                        href={member.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${member.name} GitHub profile`}
                        className="ww-btn ww-btn-iron wd-social-btn"
                      >
                        <Github className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" aria-hidden="true" />
                        <span className="truncate">GitHub</span>
                      </a>
                      <a
                        href={member.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${member.name} LinkedIn profile`}
                        className="ww-btn ww-btn-blue wd-social-btn"
                      >
                        <Linkedin className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" aria-hidden="true" />
                        <span className="truncate">LinkedIn</span>
                      </a>
                      <a
                        href={member.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${member.name} Instagram profile`}
                        className="ww-btn ww-btn-gold wd-social-btn"
                      >
                        <Instagram className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" aria-hidden="true" />
                        <span className="truncate">Instagram</span>
                      </a>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
