import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, MotionConfig, useInView } from 'motion/react';
import { ASSETS } from '../../lib/assets';
import { PERK_SPRITES } from '../../lib/perkIcons';

const FONT_HEAD = "font-['Press_Start_2P']";
const FONT_BODY = "font-['VT323']";
const SLOT_CARD =
  'border-2 border-[#8f5e30] bg-[#e8c88e]/95 shadow-[inset_1px_1px_0_rgba(255,250,230,0.85),0_2px_4px_rgba(60,35,10,0.15)]';
const ICON_FRAME =
  'flex items-center justify-center border-2 border-[#5c371a] bg-[#2d1b0f] shadow-[inset_1px_1px_0_rgba(0,0,0,0.5)]';
const PIXEL_IMG = 'object-contain [image-rendering:pixelated]';

const TYPE_SIZES = {
  h2: 'text-[length:clamp(1.25rem,6.5cqi,3.25rem)]',
  subtitle: 'text-[length:clamp(1.0625rem,3cqi,1.5rem)]',
  chip: 'text-[length:clamp(0.5rem,3.2cqi,0.75rem)]',
  cardTitle: 'text-[length:clamp(0.5625rem,4.4cqi,0.75rem)]',
  body: 'text-2xl',
  label: 'text-[length:clamp(1.0625rem,4cqi,1.25rem)]',
  rarity: 'text-[length:clamp(0.9375rem,2.4cqi,1rem)]',
  perkTitle: 'text-[length:clamp(0.5625rem,1.5cqi,0.625rem)]',
  perkDesc: 'text-[length:clamp(0.9375rem,2.4cqi,1.0625rem)]',
};

const HIGHLIGHTS = [
  {
    icon: PERK_SPRITES.wu,
    alt: 'Emerald',
    title: 'Robotics & Tech Hub',
    titleColor: 'text-[#15803d]',
    from: 'left' as const,
    text: 'Collaborate with makers, embedded engineers, and software builders across Odisha. Exchange hardware tips, connect with faculty mentors, and build lasting tech networks!',
  },
  {
    icon: PERK_SPRITES.Tu,
    alt: 'Clock',
    title: '36+ Hours',
    titleColor: 'text-[#b45309]',
    from: 'right' as const,
    text: 'Non-stop robotics trials, hardware debugging, and hackathon sprints at PMEC Berhampur. Test bots on live arenas and pitch solutions to expert judges.',
  },
];

const SQUAD_PERKS = [
  { title: 'Certificate', desc: 'Official PMEC Robotics credential', icon: PERK_SPRITES.bu, rarity: 'Credential', color: '#b45309' },
  { title: 'Campus Hospitality', desc: 'Stay & meals across the fest', icon: PERK_SPRITES.xu, rarity: 'Stay', color: '#dc2626' },
  { title: 'Hardware Showcase', desc: 'Demo live bots & builds', icon: PERK_SPRITES.Su, rarity: 'Portfolio', color: '#7c3aed' },
  { title: 'Tech Awards & Tracks', desc: 'Trophies, cash & career connects', icon: PERK_SPRITES.Cu, rarity: 'Rewards', color: '#0369a1' },
];

const DIRECTIONS = {
  up: { y: 24 },
  down: { y: -24 },
  left: { x: -24 },
  right: { x: 24 },
};

function CountUp({
  from = 0,
  to,
  duration = 2.5,
  separator = ',',
  suffix = '',
  className = '',
}: {
  from?: number;
  to: number;
  duration?: number;
  separator?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const [val, setVal] = useState(from);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setVal(to);
      return;
    }
    const ctrl = animate(from, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setVal(Math.round(latest)),
    });
    return () => ctrl.stop();
  }, [inView, from, to, duration]);

  const formatted = separator ? val.toLocaleString('en-US') : String(val);
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {formatted}
      {suffix}
    </span>
  );
}

function OceanBubbles() {
  const [dust] = useState(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: `p-${i}`,
      left: Math.random() * 100,
      size: Math.random() * 2.5 + 1,
      duration: Math.random() * 18 + 14,
      pulseDuration: 4 + Math.random() * 3,
      delay: Math.random() * -20,
      driftX: (Math.random() - 0.5) * 30,
      opacity: Math.random() * 0.4 + 0.2,
      warm: Math.random() > 0.65,
    }))
  );
  const [bubbles] = useState(() =>
    Array.from({ length: 24 }, (_, i) => {
      const side = Math.random() < 0.45;
      const left = side ? (Math.random() < 0.55 ? 4 + Math.random() * 18 : 78 + Math.random() * 17) : Math.random() * 100;
      return {
        id: `b-${i}`,
        left,
        size: Math.random() * 5 + 3,
        duration: Math.random() * 12 + 10,
        wobbleDuration: 3 + Math.random() * 2,
        delay: Math.random() * -15,
        wobble: Math.random() * 15 + 5,
        opacity: Math.random() * 0.5 + 0.35,
      };
    })
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes uw-float-up {
          0% { transform: translateY(105vh) translateX(0px); opacity: 0; }
          10% { opacity: var(--uw-opacity); }
          90% { opacity: var(--uw-opacity); }
          100% { transform: translateY(-10vh) translateX(var(--uw-drift)); opacity: 0; }
        }
        @keyframes uw-rise {
          0% { transform: translateY(105vh) translateX(0px); opacity: 0; }
          5% { opacity: var(--uw-opacity); }
          95% { opacity: var(--uw-opacity); }
          100% { transform: translateY(-10vh) translateX(0px); opacity: 0; }
        }
        @keyframes uw-wobble {
          0%, 100% { transform: translateX(0px); }
          25% { transform: translateX(var(--uw-wobble)); }
          75% { transform: translateX(calc(var(--uw-wobble) * -1)); }
        }
        @keyframes uw-pulse {
          0%, 100% { opacity: var(--uw-opacity); }
          50% { opacity: calc(var(--uw-opacity) * 0.5); }
        }
      `}</style>
      {dust.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              backgroundColor: p.warm ? `rgba(255, 220, 180, ${p.opacity})` : `rgba(140, 240, 255, ${p.opacity})`,
              '--uw-opacity': p.opacity,
              '--uw-drift': `${p.driftX}px`,
              animation: `uw-float-up ${p.duration}s linear ${p.delay}s infinite, uw-pulse ${p.pulseDuration}s ease-in-out ${p.delay}s infinite`,
              willChange: 'transform, opacity',
            } as React.CSSProperties
          }
        />
      ))}
      {bubbles.map((b) => (
        <div
          key={b.id}
          className="absolute"
          style={
            {
              left: `${b.left}%`,
              '--uw-opacity': b.opacity,
              '--uw-wobble': `${b.wobble}px`,
              animation: `uw-rise ${b.duration}s linear ${b.delay}s infinite`,
              willChange: 'transform, opacity',
            } as React.CSSProperties
          }
        >
          <div
            className="rounded-full border"
            style={{
              width: b.size,
              height: b.size,
              backgroundColor: `rgba(130, 225, 255, ${b.opacity * 0.2})`,
              borderColor: `rgba(190, 245, 255, ${b.opacity * 0.7})`,
              animation: `uw-wobble ${b.wobbleDuration}s ease-in-out ${b.delay}s infinite`,
              willChange: 'transform',
            }}
          >
            <div
              className="absolute rounded-full bg-white"
              style={{
                width: Math.max(1, b.size * 0.28),
                height: Math.max(1, b.size * 0.28),
                top: b.size * 0.15,
                left: b.size * 0.18,
                opacity: b.opacity * 0.85,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function Reveal({
  children,
  delay = 0,
  from = 'up',
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  from?: 'up' | 'down' | 'left' | 'right';
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...DIRECTIONS[from] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, delay: delay / 1000, ease: [0.4, 0, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

function ParchmentCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="relative h-full bg-[length:100%_100%] bg-no-repeat will-change-transform [filter:drop-shadow(0_14px_32px_rgba(1,14,28,0.72))_drop-shadow(0_2px_8px_rgba(0,0,0,0.45))]"
      style={{ backgroundImage: `url(${ASSETS.parchmentCard})` }}
    >
      <div className={`h-full ${className}`} style={{ containerType: 'inline-size' }}>
        {children}
      </div>
    </motion.div>
  );
}

export default function PerksPrizes() {
  return (
    <MotionConfig reducedMotion="user">
      <section
        id="prizes"
        className="relative select-none overflow-x-clip px-2.5 text-[#ede5da] selection:bg-[#55ff55] selection:text-black sm:px-5"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <div className="sticky top-0 h-[100lvh] w-full overflow-hidden">
            <img
              src={ASSETS.coralOceanBg}
              alt=""
              draggable={false}
              className="h-full w-full object-cover object-[center_40%] [filter:brightness(1.15)_contrast(1.02)_saturate(1.06)]"
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(30,120,180,0.12)_0%,transparent_70%)]" />
            <OceanBubbles />
          </div>
        </div>

        <div
          className="relative z-20 mx-auto w-full max-w-[840px] space-y-5 px-1.5 py-10 sm:space-y-6 sm:px-4 sm:py-14"
          style={{ containerType: 'inline-size' }}
        >
          <Reveal from="down">
            <div className="space-y-3 text-center">
              <h2
                className={`${FONT_HEAD} ${TYPE_SIZES.h2} uppercase leading-tight tracking-wider text-[#ffd54f] [text-shadow:3px_3px_0_#422006,5px_5px_0_#051829] [text-wrap:balance]`}
              >
                Perks &amp; Prizes
              </h2>
              <p
                className={`${FONT_BODY} ${TYPE_SIZES.subtitle} uppercase tracking-widest text-[#c5ecf8] [text-shadow:2px_2px_0_#1f1f1f] [text-wrap:balance]`}
              >
                ROBOMANIA 2K27 — what awaits your squad
              </p>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <ParchmentCard className="px-[clamp(1.75rem,12%,3.5rem)] pt-[clamp(2.25rem,9%,3rem)] pb-[clamp(2rem,8%,2.75rem)] text-[#2b1608]">
              <div className="flex flex-col items-center text-center">
                <div className="mb-2 inline-flex max-w-full items-center gap-2 border-2 border-[#5c371a] bg-[#2d1b0f] px-3 py-1 shadow-[inset_1px_1px_0_rgba(255,240,200,0.2),0_2px_6px_rgba(0,0,0,0.35)] sm:px-4">
                  <img src={PERK_SPRITES.yu} alt="" className={`h-5 w-5 shrink-0 ${PIXEL_IMG}`} />
                  <span className={`${FONT_HEAD} ${TYPE_SIZES.chip} uppercase tracking-widest text-[#55ffff] [text-shadow:2px_2px_0_#093f38]`}>
                    Prize pool
                  </span>
                </div>
                <CountUp
                  from={0}
                  to={30000}
                  separator=","
                  suffix=" Rs"
                  duration={2.5}
                  className="mt-4 font-['Press_Start_2P'] text-2xl text-amber-900 md:text-5xl"
                />
              </div>
            </ParchmentCard>
          </Reveal>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4 sm:gap-5">
            {HIGHLIGHTS.map((item) => (
              <Reveal key={item.title} from={item.from} delay={50} className="h-full">
                <ParchmentCard className="flex flex-col justify-start px-[clamp(1.75rem,11%,2.75rem)] pt-[clamp(2.25rem,9%,2.75rem)] pb-[clamp(2rem,8%,2.5rem)] text-[#2b1608]">
                  <div className="mb-3 flex items-start gap-2 border-b-2 border-[#8f5e30]/40 pb-3">
                    <img src={item.icon} alt={item.alt} className={`h-6 w-6 shrink-0 sm:h-7 sm:w-7 ${PIXEL_IMG}`} />
                    <h3
                      className={`${FONT_HEAD} ${TYPE_SIZES.cardTitle} min-w-0 flex-1 break-words pt-1 uppercase leading-[1.6] tracking-wide [text-shadow:1px_1px_0_rgba(255,245,215,0.85)] ${item.titleColor}`}
                    >
                      {item.title}
                    </h3>
                  </div>
                  <p className={`${FONT_BODY} ${TYPE_SIZES.body} pl-4 leading-snug text-black`}>{item.text}</p>
                </ParchmentCard>
              </Reveal>
            ))}
          </div>

          <Reveal delay={80}>
            <div id="squad-pass" className="w-full">
              <ParchmentCard className="px-[clamp(1.75rem,12%,3.5rem)] pt-[clamp(2.25rem,9%,3rem)] pb-[clamp(2rem,8%,2.75rem)] text-[#2b1608]">
                <div className="mb-5 flex flex-col items-center border-b-2 border-[#8f5e30]/40 pb-5 text-center">
                  <div className="mb-3 inline-flex max-w-full items-center gap-2 border-2 border-[#5c371a] bg-[#2d1b0f] px-3 py-1 shadow-[inset_1px_1px_0_rgba(255,240,200,0.2),0_2px_6px_rgba(0,0,0,0.35)] sm:px-4">
                    <img src={PERK_SPRITES.wu} alt="" className={`h-5 w-5 shrink-0 ${PIXEL_IMG}`} />
                    <span className={`${FONT_HEAD} ${TYPE_SIZES.chip} uppercase tracking-widest text-[#55ff55] [text-shadow:2px_2px_0_#0a3d12]`}>
                      Registration fee
                    </span>
                  </div>
                  <CountUp
                    from={500}
                    to={150}
                    separator=","
                    suffix="/- Rs"
                    duration={2.5}
                    className="mt-4 font-['Press_Start_2P'] text-3xl text-amber-900 md:text-5xl"
                  />
                  <div
                    className={`${FONT_BODY} ${TYPE_SIZES.label} mt-2 uppercase tracking-widest text-[#5c371a] [text-shadow:1px_1px_0_rgba(255,245,215,0.85)] [text-wrap:balance]`}
                  >
                    [ 100% refundable ]
                  </div>
                </div>

                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-2.5 sm:gap-3.5">
                  {SQUAD_PERKS.map((perk, idx) => (
                    <Reveal key={perk.title} delay={idx * 30} className="h-full">
                      <div
                        className={`group flex h-full min-h-[4.75rem] cursor-default items-center gap-3 p-3 transition-[transform,background-color,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#b45309] hover:bg-[#edd29b] ${SLOT_CARD}`}
                      >
                        <div className={`h-11 w-11 shrink-0 transition-colors group-hover:border-[#d97706] sm:h-12 sm:w-12 ${ICON_FRAME}`}>
                          <img src={perk.icon} alt="" className={`h-6 w-6 sm:h-7 sm:w-7 ${PIXEL_IMG}`} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span
                            className={`${FONT_BODY} ${TYPE_SIZES.rarity} block font-bold uppercase leading-none tracking-wider`}
                            style={{ color: perk.color }}
                          >
                            {perk.rarity}
                          </span>
                          <h4
                            className={`${FONT_HEAD} ${TYPE_SIZES.perkTitle} mt-1 break-words leading-[1.6] text-[#241306] transition-colors group-hover:text-[#b45309]`}
                          >
                            {perk.title}
                          </h4>
                          <p className={`${FONT_BODY} ${TYPE_SIZES.perkDesc} mt-1 leading-tight text-[#523319] [text-wrap:pretty]`}>
                            {perk.desc}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </ParchmentCard>
            </div>
          </Reveal>
        </div>
      </section>
    </MotionConfig>
  );
}
