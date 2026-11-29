import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Navbar from '../components/Navbar';
import { ASSETS } from '../lib/assets';
import { handleImgErrorRetry } from '../lib/assetLoader';

const FAQ_ITEMS = [
  {
    question: 'What is ROBOMANIA 2K27?',
    answer:
      'ROBOMANIA 2K27 is the annual technical and robotics club fest organised by the PMEC Robotics Club at Parala Maharaja Engineering College (PMEC), Berhampur, Odisha in February 2027.',
  },
  {
    question: 'What is the registration fee and team size?',
    answer:
      'The fee is ₹150 per team (2 to 5 members) and includes campus access, meals, and refreshments. Participant-initiated cancellations are not refundable.',
  },
  {
    question: 'How do we pay the registration fee?',
    answer:
      'Pay using the UPI QR code on the Register page. Keep your payment screenshot and UTR number ready, and upload the screenshot while submitting your squad.',
  },
  {
    question: 'How does registration confirmation work?',
    answer:
      'Complete online team registration with your payment receipt and UTR. Once verified by PMEC Robotics organizers, your confirmation and allotted arena/lab details are shared with your team lead.',
  },
  {
    question: 'What should we bring to ROBOMANIA 2K27?',
    answer:
      'Bring your robot chassis/electronics kit, spare LiPo/SLA batteries and charger, soldering essentials, laptop and charger, extension board, multi-meter, college ID, water bottle, and comfortable essentials.',
  },
  {
    question: 'Which academic years and branches can participate?',
    answer: 'Students from any academic year and engineering/technical branch can participate.',
  },
  {
    question: 'Is a girl team member compulsory?',
    answer: 'No, though we feature special awards encouraging women in robotics and engineering.',
  },
  {
    question: 'Is a PPT or demo video required during registration?',
    answer: 'No, PPT and demo links are not mandatory during registration and can be shared with event coordinators if needed for The Innovation Challenge.',
  },
  {
    question: 'What is the last date to register?',
    answer: 'Registrations close on 15th February 2027. Check the Schedule section for full fest timelines.',
  },
  {
    question: 'Can we leave the PMEC venue during the fest?',
    answer: 'Only with coordinator permission or in an emergency during active 36+ hour events.',
  },
  {
    question: 'What events are included in ROBOMANIA 2K27?',
    answer:
      'ROBOMANIA 2K27 features 4 official events: Robo Race, Line Follower, Robo Sumo, and The Innovation Challenge.',
  },
  {
    question: 'What do winning teams get besides prize money?',
    answer: 'Winners and finalists receive trophies, official PMEC Robotics certificates, hardware recognition, and industry networking.',
  },
  {
    question: 'Will there be pit workspaces and rest areas?',
    answer: 'Yes, pit benches with 230V AC power and designated campus rest areas will be available.',
  },
  {
    question: 'Will reliable internet and power be available?',
    answer: 'Yes, Wi-Fi and continuous power supply points will be provided across labs and pit areas.',
  },
  {
    question: 'Can teammates be from different colleges?',
    answer: 'Yes, students from different engineering colleges can form an inter-college squad.',
  },
  {
    question: 'Need to correct a registration detail after submitting?',
    answer: 'Reach out to PMEC Robotics organizers at robomania@pmec.ac.in with your Team ID and UTR number.',
  },
  {
    question: 'Where can we find robot dimensions and arena specifications?',
    answer: 'Check the Robomania Events page for weight classes, 24V battery caps, kill-switch rules, and track specs.',
  },
  {
    question: 'Will refreshments and breakfast be provided?',
    answer: 'Yes, refreshments and breakfast will be provided at regular intervals.',
  },
  {
    question: 'Is lunch and dinner included in the registration fee?',
    answer: 'Yes, meals are included in the ₹150 per-team registration fee.',
  },
  {
    question: 'Can I add or update team members after registering?',
    answer: 'Contact the PMEC Robotics registration desk or email robomania@pmec.ac.in with your Team ID before the roster lock deadline.',
  },
];

const FAQ_CSS = `
.faq-scroll { scrollbar-width: thin; scrollbar-color: transparent transparent; scroll-behavior: smooth; }
.faq-section.cursor-active .faq-scroll { scrollbar-color: #8b8b8b transparent; }
.faq-btn span:nth-child(2) { min-width: 0; overflow-wrap: anywhere; }
.faq-tip { overflow-wrap: anywhere; }
.faq-scroll::-webkit-scrollbar { width: 16px; }
.faq-scroll::-webkit-scrollbar-track { background: transparent; }
.faq-scroll::-webkit-scrollbar-thumb {
  background: transparent;
  border: 3px solid transparent;
  background-clip: padding-box;
  transition: background-color .25s ease;
}
.faq-section.cursor-active .faq-scroll::-webkit-scrollbar-thumb { background-color: #8b8b8b; }
.faq-page-title {
  padding: 12px clamp(12px, 2vw, 20px);
  border: 3px solid #000;
  background-image: linear-gradient(180deg, rgba(60,36,16,.55), rgba(30,18,8,.68)), var(--title-tex);
  background-size: auto, 900px;
  background-position: center;
  box-shadow: inset 3px 3px 0 rgba(255,235,190,.28), inset -3px -3px 0 rgba(0,0,0,.4), 0 6px 0 rgba(0,0,0,.5);
}
.faq-heading { max-height: 280px; overflow: hidden; transition: max-height .3s ease, opacity .25s ease; }
.faq-heading.is-collapsed { max-height: 0; opacity: 0; pointer-events: none; }
.faq-card {
  position: relative;
  width: 100%;
  margin-inline: auto;
  border: 3px solid #000;
  background-image: linear-gradient(180deg, rgba(60,36,16,.55), rgba(30,18,8,.68)), var(--tex);
  background-size: auto, 900px;
  background-position: center;
  box-shadow: inset 3px 3px 0 rgba(255,235,190,.28), inset -3px -3px 0 rgba(0,0,0,.4), 0 6px 0 rgba(0,0,0,.5);
  transition: filter .15s steps(3), box-shadow .15s steps(3);
}
.faq-card:hover { filter: brightness(1.15); }
.faq-card.is-open {
  box-shadow: inset 3px 3px 0 rgba(255,235,190,.35), inset -3px -3px 0 rgba(0,0,0,.4), 0 6px 0 rgba(0,0,0,.5);
}
.faq-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 11px 12px;
  text-align: left;
  background: transparent;
  border: 0;
  color: #fff;
  font: inherit;
  font-size: 10px;
  line-height: 1.6;
  text-shadow: 2px 2px 0 #000;
  cursor: pointer;
}
.faq-btn:focus-visible { outline: none; }
.faq-btn:focus-visible span:nth-child(2) {
  text-decoration: underline;
  text-decoration-color: #ffe48a;
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
}
@media (min-width: 640px) {
  .faq-btn { font-size: 12px; padding: 13px 16px; gap: 12px; }
}
.faq-badge {
  flex-shrink: 0;
  min-width: 34px;
  padding: 7px 5px 5px;
  text-align: center;
  font-size: 9px;
  color: #fffaf0;
  background: linear-gradient(180deg, #d98a29 0%, #a85b14 100%);
  border: 2px solid #000;
  box-shadow: inset 2px 2px 0 #ffd07a, inset -2px -2px 0 #693608;
  text-shadow: 2px 2px 0 #4a2404;
}
.faq-toggle {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  font-family: 'Press Start 2P', monospace;
  font-size: 13px;
  line-height: 1;
  color: #fff7e6;
  background: #4a3120;
  border: 2px solid #000;
  border-radius: 0;
  box-shadow: inset 2px 2px 0 #7a5539, inset -2px -2px 0 #26170d;
  text-shadow: 2px 2px 0 #000;
  transition: background-color 100ms ease, box-shadow 100ms ease;
}
.faq-btn:hover .faq-toggle {
  background: #c97a16;
  box-shadow: inset 2px 2px 0 #f6bd58, inset -2px -2px 0 #7a4408;
}
.faq-tip {
  margin: 0 12px 12px;
  padding: 11px;
  font-size: 9px;
  line-height: 2;
  color: #fff6e6;
  background: rgba(34, 20, 11, .95);
  border: 3px solid #a86424;
  box-shadow: inset 0 0 0 2px #e09c44, 0 0 0 2px #1a0f08;
  text-shadow: 2px 2px 0 #2b180b;
}
@media (min-width: 640px) {
  .faq-tip { margin: 0 16px 16px; padding: 14px; font-size: 11px; }
}
@media (max-width: 640px) {
  .faq-scroll::-webkit-scrollbar { width: 8px; }
  .faq-section { height: 100svh !important; min-height: 0; overflow: hidden !important; }
  .faq-content { height: 100svh !important; min-height: 0; transform: none; scale: 1; }
  .faq-scroll {
    min-height: 0;
    flex: 1 1 0%;
    overflow-x: hidden !important;
    overflow-y: auto !important;
    overscroll-behavior-y: contain;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
    scrollbar-color: #ff8bd1 transparent;
  }
  .faq-scroll::-webkit-scrollbar { display: block; width: 10px; }
  .faq-scroll::-webkit-scrollbar-track { background: transparent; }
  .faq-scroll::-webkit-scrollbar-thumb { background: #ff8bd1; border: 2px solid transparent; background-clip: padding-box; }
  .faq-blossom { display: none; }
}
@media (max-width: 420px) {
  .faq-btn { gap: 8px; padding: 10px 8px; font-size: clamp(8px, 2.55vw, 10px); line-height: 1.55; }
  .faq-badge { min-width: 32px; padding: 7px 4px 5px; font-size: 8px; border-width: 2px; }
  .faq-toggle { width: 30px; height: 30px; border-width: 3px; font-size: 14px; flex-shrink: 0; }
  .faq-tip { margin: 0 8px 10px; padding: 10px; border-width: 3px; font-size: 9px; line-height: 1.8; }
}
@media (max-width: 350px) {
  .faq-btn { gap: 6px; padding: 8px 6px; font-size: 8px; }
  .faq-badge { min-width: 28px; padding: 6px 3px 4px; }
  .faq-toggle { width: 26px; height: 26px; border-width: 2px; }
  .faq-tip { margin-inline: 6px; padding: 8px; font-size: 8px; }
}
@media (max-height: 640px) {
  .faq-scroll { padding-bottom: 6px; }
}
`;

interface CowboySparkParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  drift: number;
  rise: number;
  spin: number;
  kind: 'star' | 'ember';
  color: string;
  glow: string;
}

const COWBOY_EMBER_PALETTE = [
  { color: '#ffe066', glow: '#f59e0b' },
  { color: '#ffb338', glow: '#ea580c' },
  { color: '#ff8a24', glow: '#c2410c' },
];

export default function Faq() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [sparks, setSparks] = useState<CowboySparkParticle[]>([]);
  const [cursorActive, setCursorActive] = useState(false);
  const [collapsedHeading, setCollapsedHeading] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 640px)').matches : false
  );
  const prefersReduced = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastSpawnRef = useRef(0);
  const petalIdRef = useRef(0);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const rafRef = useRef<number | null>(null);
  const targetOffsetRef = useRef(0);
  const curOffsetRef = useRef(0);

  useEffect(() => () => clearTimeout(idleTimerRef.current), []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    const onChange = () => setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const readOffset = () => {
      if (sectionRef.current) targetOffsetRef.current = scrollRef.current?.scrollTop ?? 0;
    };
    const tick = () => {
      const sec = sectionRef.current;
      if (!sec) {
        rafRef.current = null;
        return;
      }
      const target = prefersReduced ? 0 : targetOffsetRef.current;
      curOffsetRef.current += (target - curOffsetRef.current) * 0.12;
      if (Math.abs(target - curOffsetRef.current) < 0.1) curOffsetRef.current = target;
      const cur = curOffsetRef.current;
      sec.style.setProperty('--faq-blossom-offset', `${-cur * 0.2}px`);
      sec.style.setProperty('--faq-title-offset', `${-cur * 0.03}px`);
      sec.style.setProperty('--faq-cards-offset', `${-cur * 0.008}px`);
      rafRef.current = cur === target ? null : requestAnimationFrame(tick);
    };
    const schedule = () => {
      readOffset();
      if (rafRef.current === null) rafRef.current = requestAnimationFrame(tick);
    };

    const scroller = scrollRef.current;
    scroller?.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();

    return () => {
      scroller?.removeEventListener('scroll', schedule);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [prefersReduced]);

  const spawnSparks = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const created: CowboySparkParticle[] = Array.from({ length: 2 }, () => {
      const isStar = Math.random() < 0.4;
      const swatch = COWBOY_EMBER_PALETTE[Math.floor(Math.random() * COWBOY_EMBER_PALETTE.length)];
      return {
        id: petalIdRef.current++,
        x: e.clientX - rect.left + (Math.random() - 0.5) * 16,
        y: e.clientY - rect.top + (Math.random() - 0.5) * 16,
        size: isStar ? 10 + Math.random() * 6 : 4 + Math.random() * 4,
        drift: (Math.random() - 0.5) * 42,
        rise: 24 + Math.random() * 32,
        spin: (Math.random() > 0.5 ? 1 : -1) * (40 + Math.random() * 90),
        kind: isStar ? 'star' : 'ember',
        color: swatch.color,
        glow: swatch.glow,
      };
    });
    setSparks((prev) => [...prev, ...created].slice(-36));
  };

  return (
    <section
      ref={sectionRef}
      className={`faq-section relative isolate h-svh overflow-hidden bg-[#21150d] text-white [font-family:'Press_Start_2P',monospace] ${
        cursorActive ? 'cursor-active' : ''
      }`}
      aria-labelledby="faq-title"
      onPointerMove={(e) => {
        if (
          (e.pointerType !== 'mouse' && e.pointerType !== 'pen' && e.pointerType !== 'touch') ||
          (e.pointerType === 'touch' && e.buttons === 0)
        ) {
          return;
        }
        setCursorActive(true);
        clearTimeout(idleTimerRef.current);
        idleTimerRef.current = setTimeout(() => setCursorActive(false), 900);
        if (prefersReduced) return;
        const now = performance.now();
        if (now - lastSpawnRef.current >= 55) {
          lastSpawnRef.current = now;
          spawnSparks(e);
        }
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== 'touch' || prefersReduced) return;
        lastSpawnRef.current = performance.now();
        spawnSparks(e);
      }}
    >
      <style>{FAQ_CSS}</style>
      <Navbar />
      <img
        className="pointer-events-none absolute inset-0 z-[-1] h-full w-full object-cover object-center"
        src={ASSETS.faqSunsetBg}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        onError={(e) => handleImgErrorRetry(e)}
        draggable={false}
      />
      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(180deg,rgba(0,0,0,.12),rgba(0,0,0,.3))]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 z-0 bg-[rgba(236,72,153,.2)] mix-blend-soft-light" aria-hidden="true" />

      <img
        className="faq-blossom pointer-events-none absolute inset-y-0 left-0 z-[3] h-full w-auto max-w-[40vw] -translate-x-[40%] select-none object-contain object-left-bottom"
        style={{ transform: 'translateY(var(--faq-blossom-offset, 0px))' }}
        src={ASSETS.faqCherryBlossom}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        onError={(e) => handleImgErrorRetry(e)}
        draggable={false}
      />
      <img
        className="faq-blossom pointer-events-none absolute inset-y-0 right-0 z-[3] h-full w-auto max-w-[40vw] translate-x-[40%] -scale-x-100 select-none object-contain object-right-bottom"
        style={{ transform: 'translateY(var(--faq-blossom-offset, 0px)) scaleX(-1)' }}
        src={ASSETS.faqCherryBlossom}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        onError={(e) => handleImgErrorRetry(e)}
        draggable={false}
      />

      {sparks.map((p) => (
        <motion.span
          key={p.id}
          className="pointer-events-none absolute z-[5] -translate-x-1/2 -translate-y-1/2"
          style={{
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
          }}
          initial={{ opacity: 0, scale: 0.35, rotate: 0 }}
          animate={{ x: p.drift, y: -p.rise, opacity: [0, 1, 0], scale: [0.35, 1.05, 0], rotate: p.spin }}
          transition={{ duration: 0.78, ease: 'easeOut' }}
          onAnimationComplete={() => setSparks((prev) => prev.filter((item) => item.id !== p.id))}
          aria-hidden="true"
        >
          {p.kind === 'star' ? (
            <svg
              viewBox="0 0 16 16"
              width={p.size}
              height={p.size}
              className="block overflow-visible"
              style={{ filter: `drop-shadow(0 0 5px ${p.glow})` }}
            >
              <polygon
                points="8,1 10,5.6 15,6.1 11.2,9.3 12.4,14.2 8,11.6 3.6,14.2 4.8,9.3 1,6.1 6,5.6"
                fill={p.color}
                stroke="#3b1a06"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <span
              className="block h-full w-full border border-[#fff3a0] [image-rendering:pixelated]"
              style={{
                backgroundColor: p.color,
                boxShadow: `0 0 8px ${p.glow}`,
              }}
            />
          )}
        </motion.span>
      ))}

      <div className="faq-content relative z-[4] mx-auto flex h-[108.7%] min-h-0 w-full max-w-[1100px] origin-top scale-[.92] flex-col px-[clamp(.75rem,3vw,2rem)] pb-[clamp(.5rem,1.5vh,1rem)] pt-[clamp(8rem,16vh,10rem)] sm:px-8">
        <motion.div
          className={`faq-heading shrink-0 ${isMobile && collapsedHeading ? 'is-collapsed' : ''}`}
          style={{ translate: '0 var(--faq-title-offset, 0px)' }}
          initial={!prefersReduced && { opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <h2
            id="faq-title"
            className="faq-page-title mb-6 max-w-full text-center text-pretty text-[clamp(1.25rem,3vw,2.25rem)] font-extrabold leading-[1.4] text-[#fff4dc] [text-shadow:3px_3px_0_#35190d,0_8px_22px_rgba(0,0,0,.45)] sm:mb-7 max-[640px]:!text-[clamp(1rem,4.5vw,1.45rem)] max-[640px]:!leading-[1.45]"
            style={{ '--title-tex': `url("${ASSETS.faqTabSandTexture}")` } as React.CSSProperties}
          >
            Frequently Asked Questions
          </h2>
        </motion.div>

        <div
          ref={scrollRef}
          className="faq-scroll mx-auto min-h-0 w-[80%] flex-1 overflow-x-hidden overscroll-y-contain pb-3 pt-1 max-[640px]:w-[92%]"
          style={{ translate: '0 var(--faq-cards-offset, 0px)' }}
          data-lenis-prevent="true"
          onScroll={(e) => {
            if (isMobile) setCollapsedHeading(e.currentTarget.scrollTop > 24);
          }}
        >
          <div className="grid gap-3 pb-3 sm:gap-4">
            {FAQ_ITEMS.map(({ question, answer }, idx) => {
              const isOpen = openIdx === idx;
              const panelId = `faq-answer-${idx + 1}`;
              return (
                <motion.article
                  key={question}
                  className={`faq-card ${isOpen ? 'is-open' : ''}`}
                  style={{ '--tex': `url("${ASSETS.faqTabSandTexture}")` } as React.CSSProperties}
                  initial={!prefersReduced && { opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ root: isMobile ? undefined : scrollRef, once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: Math.min(idx * 0.025, 0.2), ease: 'easeOut' }}
                  whileHover={prefersReduced ? undefined : { x: 6 }}
                >
                  <h3 className="m-0">
                    <button
                      className="faq-btn"
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIdx(isOpen ? null : idx)}
                    >
                      <span className="faq-badge">{String(idx + 1).padStart(2, '0')}</span>
                      <span className="min-w-0 flex-1">{question}</span>
                      <span className="faq-toggle" aria-hidden="true">
                        {isOpen ? '-' : '+'}
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="answer"
                        className="overflow-hidden"
                        id={panelId}
                        initial={!prefersReduced && { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: prefersReduced ? 0 : 0.28, ease: 'easeOut' }}
                      >
                        <p className="faq-tip">{answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
