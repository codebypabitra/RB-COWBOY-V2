import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react';
import { ASSETS } from '../../lib/assets';

interface Checkpoint {
  title: string;
  date: string;
  icon: string;
  blurb: string;
  time: string;
  details: string[];
}

const CHECKPOINTS: Checkpoint[] = [
  {
    title: 'Registrations',
    date: 'Now Open',
    icon: '📜',
    blurb: 'Form your squad of 2 to 5 engineers and claim your slot.',
    time: 'Online · Till 15th Feb',
    details: [
      'Teams of 2 to 5 members',
      'Fill Team Info & members on the Register page',
      'Instant access to your Team Dashboard',
    ],
  },
  {
    title: 'Payment & Verification',
    date: 'Within 24 Hours',
    icon: '🛡️',
    blurb: 'Upload your UPI receipt and get your team slot confirmed.',
    time: 'Live Dashboard Status',
    details: [
      'Upload payment screenshot & UTR during registration',
      'Track verification status directly in Team Dashboard',
      'Edit or add up to 5 members before check-in',
    ],
  },
  {
    title: 'PMEC Campus Check-In',
    date: '26th Feb · 8:30 AM',
    icon: '🔦',
    blurb: 'Arrive at PMEC Berhampur, verify IDs, and pass bot scrutiny.',
    time: 'PMEC Campus, Berhampur',
    details: [
      'Check your allotted lab / arena in Team Dashboard',
      'Opening ceremony & robotics track briefing',
      'Bot safety scrutiny and pit workspace setup',
    ],
  },
  {
    title: 'Build & Arena Begins',
    date: '26th Feb · 10:00 AM',
    icon: '⛏️',
    blurb: '36+ hours of robotics qualifiers, coding & live engineering.',
    time: 'PMEC Campus, Berhampur',
    details: [
      'Robotics qualifier heats & hackathon sprint',
      'Mentors & lab power stations round the clock',
      'Food and refreshments provided for all squads',
    ],
  },
  {
    title: 'Finals & Awards',
    date: '28th Feb · 5:00 PM',
    icon: '💎',
    blurb: 'Battle in the grand finale arenas and claim the trophies.',
    time: 'Final Rounds + Demo Jury',
    details: [
      'Championship bouts & live project demos',
      'Prize distribution ceremony at 4:00 PM',
      'Official PMEC Robotics certificates for all',
    ],
  },
];

const IRON = '#8b8f99';
const GOLD = '#f5c542';
const GOLD_TIE = '#b9852e';

const railGradient = (rail: string, tie: string) =>
  `linear-gradient(90deg, transparent 0 3px, ${rail} 3px 6px, transparent 6px 22px, ${rail} 22px 25px, transparent 25px), repeating-linear-gradient(180deg, ${tie} 0 5px, transparent 5px 18px)`;

const EMBERS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37 + 7) % 100}%`,
  delay: (i * 0.9) % 7,
  duration: 7 + (i % 5) * 2,
  size: 2 + (i % 3),
}));

function MinecartSvg() {
  return (
    <svg width="40" height="34" viewBox="0 0 32 28" aria-hidden="true">
      <rect x="9" y="1" width="5" height="4" fill={GOLD} stroke="#2a1a0a" strokeWidth="1.5" />
      <rect x="16" y="2" width="4" height="3" fill="#7dd3fc" stroke="#2a1a0a" strokeWidth="1.5" />
      <path d="M3 6h26l-3 14H6z" fill="#6b4a2b" stroke="#2a1a0a" strokeWidth="2" />
      <rect x="2" y="5" width="28" height="4" fill={IRON} stroke="#2a1a0a" strokeWidth="2" />
      <circle cx="9" cy="23" r="3.5" fill="#3b3b44" stroke="#2a1a0a" strokeWidth="2" />
      <circle cx="23" cy="23" r="3.5" fill="#3b3b44" stroke="#2a1a0a" strokeWidth="2" />
    </svg>
  );
}

function CheckpointRow({
  data,
  index,
  reachedCount,
  isCurrent,
  open,
  onToggle,
  rowRef,
}: {
  data: Checkpoint;
  index: number;
  reachedCount: number;
  isCurrent: boolean;
  open: boolean;
  onToggle: () => void;
  rowRef: (el: HTMLLIElement | null) => void;
}) {
  const isLeft = index % 2 === 0;
  const unlocked = reachedCount > index;

  return (
    <li ref={rowRef} className="relative py-6 pl-[72px] md:grid md:grid-cols-2 md:py-10 md:pl-0">
      <div className={isLeft ? 'md:col-start-1 md:pr-14' : 'md:col-start-2 md:pl-14'}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className={`group w-full border-2 bg-[#e8d6a2] text-left text-[#2a1a0a] transition-[filter,opacity,box-shadow] duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5c542] ${
            isCurrent
              ? 'border-[#f5c542] shadow-[0_0_0_2px_#2a1a0a,6px_6px_0_#2a1a0a,0_0_28px_rgba(245,197,66,0.35)]'
              : 'border-[#5a3a1e] shadow-[0_0_0_2px_#2a1a0a,5px_5px_0_#2a1a0a]'
          } ${unlocked ? 'opacity-100' : 'opacity-60 saturate-50'}`}
        >
          <div className="flex items-center justify-between gap-3 border-b-2 border-[#5a3a1e] bg-[#c9ad6a] px-3 py-2">
            <span className="font-['Press_Start_2P',monospace] text-[8px] leading-4 sm:text-[9px]">{data.date}</span>
            <span className={`font-['Press_Start_2P',monospace] text-[7px] ${unlocked ? 'text-[#2f6b2f]' : 'text-[#7a2d1f]'}`}>
              {unlocked ? 'UNLOCKED' : 'LOCKED'}
            </span>
          </div>
          <div className="flex gap-3 p-3 sm:p-4">
            <div className="grid h-11 w-11 shrink-0 place-items-center border-2 border-[#2a1a0a] bg-[#7a2d1f] text-xl">
              {data.icon}
            </div>
            <div className="min-w-0">
              <h3 className="font-['Press_Start_2P',monospace] text-[11px] leading-5 sm:text-xs">{data.title}</h3>
              <p className="mt-2 font-['Press_Start_2P',monospace] text-[8px] leading-snug text-[#4a3520]">{data.blurb}</p>
            </div>
          </div>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                key="details"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
                className="overflow-hidden"
              >
                <div className="border-t-2 border-dashed border-[#5a3a1e] px-4 py-3">
                  <p className="font-['Press_Start_2P',monospace] text-[8px] leading-4 text-[#7a2d1f]">{data.time}</p>
                  <ul className="mt-3 space-y-1.5 text-sm text-[#2a1a0a]">
                    {data.details.map((line) => (
                      <li key={line} className="flex gap-2 font-['Press_Start_2P',monospace] text-[12px] tracking-tighter">
                        <span className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-[#7a2d1f]" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="border-t-2 border-[#5a3a1e]/40 px-3 py-1.5 text-right font-['Press_Start_2P',monospace] text-[7px] text-[#7a5a30]">
            {open ? 'TAP TO CLOSE' : 'TAP FOR INFO'}
          </div>
        </button>
      </div>

      <div className="absolute left-7 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 md:left-1/2">
        {unlocked && (
          <motion.span
            aria-hidden="true"
            className="absolute -inset-5 rounded-full bg-[radial-gradient(circle,rgba(245,197,66,0.55),transparent_70%)]"
            animate={{ opacity: [0.5, 1, 0.6, 0.95, 0.5] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
        <div
          className={`relative grid h-11 w-11 place-items-center border-2 font-['Press_Start_2P',monospace] text-[10px] shadow-[3px_3px_0_#000] transition-colors duration-500 ${
            unlocked ? 'border-[#2a1a0a] bg-[#f5c542] text-[#2a1a0a]' : 'border-[#14100c] bg-[#4b4f5a] text-[#a3a7b3]'
          }`}
        >
          {String(index + 1).padStart(2, '0')}
        </div>
      </div>
    </li>
  );
}

export default function ScheduleMinecart() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const thresholdsRef = useRef<number[]>(CHECKPOINTS.map(() => 2));
  const prevReachedRef = useRef(0);
  const [reached, setReached] = useState(0);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [toast, setToast] = useState<Checkpoint | null>(null);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start 65%', 'end 65%'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const clipPath = useTransform(smooth, (v) => `inset(0 0 ${(1 - v) * 100}% 0)`);
  const cartTop = useTransform(smooth, (v) => `${v * 100}%`);

  const evaluateProgress = useCallback((v: number) => {
    setReached(thresholdsRef.current.filter((t) => t <= v).length);
  }, []);

  useMotionValueEvent(smooth, 'change', evaluateProgress);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const rect = track.getBoundingClientRect();
      thresholdsRef.current = rowRefs.current.map((el) => {
        if (!el || !rect.height) return 2;
        const r = el.getBoundingClientRect();
        return (r.top + r.height / 2 - rect.top) / rect.height;
      });
      evaluateProgress(smooth.get());
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, [smooth, evaluateProgress]);

  useEffect(() => {
    if (reached > prevReachedRef.current && reached > 0) {
      setToast(CHECKPOINTS[reached - 1]);
      prevReachedRef.current = reached;
      const t = setTimeout(() => setToast(null), 2600);
      return () => clearTimeout(t);
    }
    prevReachedRef.current = reached;
  }, [reached]);

  return (
    <section id="schedule" ref={sectionRef} className="relative overflow-clip bg-[#0b0806] px-4 pb-6 pt-24 text-white sm:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <img src={ASSETS.scheduleBg} alt="" draggable={false} className="h-full w-full object-cover object-center" />
          <div className="absolute inset-0 bg-[#0b0806]/70" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(122,45,31,0.35),transparent_60%),radial-gradient(ellipse_at_20%_60%,rgba(245,197,66,0.08),transparent_50%),radial-gradient(ellipse_at_85%_85%,rgba(245,197,66,0.08),transparent_45%)]" />
        </div>
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#0b0806] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0b0806] to-transparent" />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {EMBERS.map((e, idx) => (
          <motion.span
            key={idx}
            className="absolute bg-[#f5c542]"
            style={{ left: e.left, width: e.size, height: e.size }}
            initial={{ top: '100%', opacity: 0 }}
            animate={{ top: '0%', opacity: [0, 0.8, 0] }}
            transition={{ duration: e.duration, delay: e.delay, repeat: Infinity, ease: 'linear' }}
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-5xl text-center">
        <h2 className="font-['Press_Start_2P',monospace] text-2xl leading-snug text-[#f5c542] [text-shadow:4px_4px_0_#2a1a0a] sm:text-4xl">
          ROBOMANIA 2K27 Schedule
        </h2>
        <p className="mx-auto mt-5 max-w-md text-sm text-[#d8c79a] sm:text-base">
          Ride the rail down the mine. Five checkpoints stand between you and the grand prize.
        </p>
      </div>

      <div className="relative mx-auto mt-12 max-w-5xl">
        <div ref={trackRef} className="relative py-10">
          <div aria-hidden="true" className="absolute inset-y-0 left-[14px] w-7 md:left-1/2 md:-translate-x-1/2">
            <div className="absolute inset-0 opacity-90" style={{ background: railGradient('#4d505a', '#2c1d10') }} />
            <motion.div
              className="absolute inset-0 drop-shadow-[0_0_6px_rgba(245,197,66,0.55)]"
              style={{ background: railGradient(GOLD, GOLD_TIE), clipPath }}
            />
            <motion.div className="absolute left-1/2 z-20" style={{ top: cartTop }}>
              <div className="-translate-x-1/2 -translate-y-1/2">
                <MinecartSvg />
              </div>
            </motion.div>
          </div>

          <ol className="relative">
            {CHECKPOINTS.map((cp, idx) => (
              <CheckpointRow
                key={cp.title}
                data={cp}
                index={idx}
                reachedCount={reached}
                isCurrent={reached === idx + 1}
                open={openIdx === idx}
                onToggle={() => setOpenIdx(openIdx === idx ? null : idx)}
                rowRef={(el) => {
                  rowRefs.current[idx] = el;
                }}
              />
            ))}
          </ol>
        </div>
      </div>

      <div className="sticky bottom-3 z-30 mx-auto mt-10 max-w-5xl">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="absolute bottom-full right-0 mb-3 flex items-center gap-3 border-2 border-[#2a1a0a] bg-[#1b1510] px-3 py-2 shadow-[4px_4px_0_#000]"
              role="status"
            >
              <span className="text-xl">{toast.icon}</span>
              <div>
                <p className="font-['Press_Start_2P',monospace] text-[8px] leading-4 text-[#f5c542]">Checkpoint reached</p>
                <p className="mt-1 text-xs text-[#d8c79a]">{toast.title} · +200 XP</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
