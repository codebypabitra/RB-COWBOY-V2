import React, { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../../lib/assets';

const LINE_DELAY_MS = 85;
const FLIP_DUR_MS = 720;

const DEFAULT_PAGES = [
  `WELCOME TO ROBOMANIA 2K27

TO ENSURE A FAIR, THRILLING, AND
SAFE ARENA FOR ALL BUILDERS AND
CODERS, WE HAVE OUTLINED THE
FOLLOWING RULES AND GUIDELINES.

PLEASE READ CAREFULLY AND ADHERE TO
THEM THROUGHOUT THE FEST.`,
  `TEAM & EVENT FORMAT

- EACH TEAM MUST HAVE 2-5 MEMBERS.
- STAGE 1: ONLINE TEAM REGISTRATION &
  PAYMENT VERIFICATION
- STAGE 2: 36+ HR TECH FEST & FINALE
  AT PMEC, BERHAMPUR, ODISHA`,
  `REGISTRATION & CHALLENGES

- COMPLETE TEAM REGISTRATION ONLINE
  WITH YOUR PAYMENT RECEIPT.
- VERIFIED TEAMS RECEIVE ARENA / LAB
  ALLOTMENT ON THE TEAM DASHBOARD.
- FEE: RS. 150 PER TEAM; FOOD INCLUDED.
- TEAM CANCELLATIONS ARE NOT REFUNDABLE.
- COMPETE IN ROBO RACE, LINE FOLLOWER,
  ROBO SUMO, OR THE INNOVATION CHALLENGE.
- BOTS AND CODE MUST BE ORIGINAL AND
  PASS SAFETY SCRUTINY.
- SUBMIT AND TEST WITHIN DEADLINES.`,
  `ARENA FAIR PLAY & SAFETY

- FOLLOW THE EVENT SCHEDULE AND ATTEND
  MANDATORY BOT SCRUTINY & BRIEFINGS.
- DO NOT SABOTAGE, JAM SIGNALS, OR
  INTERFERE WITH ANOTHER TEAM'S SETUP.
- SHARE POWER, SOLDERING, AND ARENA
  WORKSPACES RESPONSIBLY.
- TREAT EVERYONE WITH RESPECT.
  HARASSMENT OR UNSAFE CONDUCT MAY LEAD
  TO IMMEDIATE DISQUALIFICATION.
- KEEP ALL ARENAS SAFE & INCLUSIVE.`,
  `JUDGING & PRIZES

- BOTS & BUILDS ARE JUDGED ON:
  - ENGINEERING & INNOVATION
  - ARENA PERFORMANCE & AUTONOMY
  - TECHNICAL FEASIBILITY
  - DESIGN & DEMO CLARITY
  - CODE & CIRCUIT DOCUMENTATION
- JUDGES' DECISIONS ARE FINAL.
- TOTAL PRIZE POOL: RS. 30,000.
- SPECIAL AWARDS FOR BEST HARDWARE
  DESIGN, AUTONOMOUS BOT & WOMEN IN TECH.
- CERTIFICATES & TROPHIES FOR WINNERS.`,
  `ORGANIZERS & CONTACT

- PMEC ROBOTICS CLUB MAY UPDATE RULES
  AND WILL NOTIFY PARTICIPANTS.
- REGISTERING MEANS ACCEPTING THESE
  RULES AND COORDINATOR DECISIONS.
- THE COMMITTEE RESOLVES DISPUTES.

CONTACT THE ORGANIZERS:
Aarav Mohanty       +91 9437011223
Subham Patnaik      +91 9437044556
Ananya Dash         +91 9437077889
support@robomania2k27.in
robomania@pmec.ac.in
robotics@pmec.ac.in`,
];

function BookPageText({
  text,
  index,
  total,
  phase,
}: {
  text: string;
  index: number;
  total: number;
  phase: 'idle' | 'in' | 'out' | 'hidden';
}) {
  const [heading, ...lines] = text.split('\n');

  return (
    <div className="absolute inset-0 text-[#2c1d11]">
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-[5%] z-10 text-center text-[clamp(9px,2.2cqw,13px)] font-bold tracking-[0.06em] text-[#4a2e1d] max-[600px]:bottom-[4.6%] max-[600px]:text-[clamp(8.5px,2.4cqw,12px)] ${
          phase === 'hidden' ? 'opacity-0' : ''
        }`}
      >
        Page {index + 1} of {total}
      </div>
      <div
        className="absolute bottom-[13.5%] left-[13.5%] right-[12.5%] top-[9.5%] overflow-hidden break-words max-[600px]:bottom-[12%] max-[600px]:left-[11%] max-[600px]:right-[11%] max-[600px]:top-[8.5%]"
        aria-live="polite"
      >
        <h2
          className={`mb-[.7em] text-center text-[clamp(13px,3.8cqw,24px)] font-bold uppercase leading-[1.3] tracking-[0.05em] text-[#3b1d0e] min-[601px]:text-[clamp(11px,3.2cqw,21px)] max-[600px]:text-[clamp(10px,3.1cqw,16px)] max-[600px]:leading-[1.2] ${
            phase === 'hidden'
              ? 'opacity-0'
              : phase === 'out'
                ? '[animation:mcb-line-out_220ms_ease-in_forwards]'
                : phase === 'in'
                  ? 'opacity-0 [animation:mcb-line-in_220ms_ease-out_forwards]'
                  : ''
          } motion-reduce:[animation-duration:1ms]`}
        >
          {heading}
        </h2>
        <div className="whitespace-pre-wrap break-words text-[clamp(9px,2.5cqw,17px)] leading-[1.65] [overflow-wrap:anywhere] min-[601px]:text-[clamp(8.5px,2.2cqw,15px)] max-[600px]:text-[clamp(7.5px,2.1cqw,12.5px)] max-[600px]:leading-[1.45]">
          {lines.map((line, idx) => {
            const isBullet = line.trim().startsWith('-');
            const isSubBullet =
              line.trim().startsWith('  -') || line.trim().startsWith('-   -') || (line.startsWith('  ') && line.trim().startsWith('-'));
            return (
              <span
                key={`${index}-${idx}`}
                className={`block min-h-[1.4em] break-words [overflow-wrap:anywhere] max-[600px]:min-h-[1.2em] ${
                  isBullet ? 'my-[0.15em] pl-[1.2em] -indent-[1.2em]' : ''
                } ${isSubBullet ? 'my-[0.1em] pl-[2.4em] -indent-[1.2em] text-[#422c1b]' : ''} ${
                  phase === 'hidden'
                    ? 'opacity-0'
                    : phase === 'out'
                      ? '[animation:mcb-line-out_220ms_ease-in_forwards]'
                      : phase === 'in'
                        ? 'opacity-0 [animation:mcb-line-in_220ms_ease-out_forwards] [animation-delay:calc(var(--line-index)_*_85ms)]'
                        : ''
                } motion-reduce:[animation-delay:0ms] motion-reduce:[animation-duration:1ms]`}
                style={{ '--line-index': idx + 1 } as React.CSSProperties}
              >
                {line.replace(/^\s*-\s*/, '• ')}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function MinecraftBook({ pages = DEFAULT_PAGES }: { pages?: string[] }) {
  const [pageIdx, setPageIdx] = useState(0);
  const [flip, setFlip] = useState<{ from: number; to: number; dir: 'next' | 'prev' } | null>(null);
  const [outIdxs, setOutIdxs] = useState<number[]>([]);
  const [inIdxs, setInIdxs] = useState<number[]>([]);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 600px)').matches);
  const timerA = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const timerB = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const busy = useRef(false);

  const total = pages.length;
  const step = isMobile ? 1 : 2;

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 600px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(timerA.current);
      clearTimeout(timerB.current);
    };
  }, []);

  const turn = (dir: 'next' | 'prev') => {
    if (busy.current) return;
    const nextIdx = pageIdx + (dir === 'next' ? step : -step);
    if (nextIdx < 0 || nextIdx >= total) return;
    busy.current = true;
    setInIdxs([]);
    clearTimeout(timerB.current);

    const visibleOut = isMobile ? [pageIdx] : [pageIdx, pageIdx + 1].filter((i) => i < total);
    setOutIdxs(visibleOut);

    const visibleIn = isMobile ? [nextIdx] : [nextIdx, nextIdx + 1].filter((i) => i < total);
    const maxLines = Math.max(...visibleIn.map((i) => pages[i].split('\n').length));

    timerA.current = setTimeout(() => {
      setFlip({ from: pageIdx, to: nextIdx, dir });
      setPageIdx(nextIdx);
      setOutIdxs([]);
      setInIdxs(visibleIn);
      timerA.current = setTimeout(() => {
        setFlip(null);
        busy.current = false;
      }, FLIP_DUR_MS);
      timerB.current = setTimeout(() => {
        setInIdxs([]);
      }, 240 + maxLines * LINE_DELAY_MS + 250);
    }, 220);
  };

  const renderSlot = (idx: number, side: 'left' | 'right') => {
    const hasPrev = pageIdx > 0;
    const hasNext = pageIdx + step < total;
    const phase = outIdxs.includes(idx) ? 'out' : inIdxs.includes(idx) ? 'in' : 'idle';

    return (
      <div
        key={`${side}-${idx}`}
        className="relative h-full flex-1 overflow-hidden [container-type:inline-size]"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-center bg-no-repeat [background-size:100%_100%]"
          style={{
            backgroundImage: `url(${ASSETS.bookSpread})`,
            transform: !isMobile && side === 'left' ? 'scaleX(-1)' : undefined,
          }}
        />
        <BookPageText text={pages[idx]} index={idx} total={total} phase={phase} />
        {side === (isMobile ? 'right' : 'left') && hasPrev && (
          <button
            type="button"
            className="absolute bottom-[3.5%] left-[15%] z-10 h-[6.2%] w-[14.5%] cursor-pointer border-0 bg-transparent p-0 transition-[filter] duration-[100ms] hover:brightness-125 active:translate-y-px focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-[#7b2a1a]"
            onClick={() => turn('prev')}
            aria-label="Previous page"
          >
            <img
              src={ASSETS.arrowPrev}
              alt=""
              className="h-full w-full object-contain"
              style={{
                filter:
                  'contrast(1.5) drop-shadow(0 2px 3px rgba(12,6,2,1)) drop-shadow(0 0 5px rgba(18,9,2,.95)) drop-shadow(0 0 4px rgba(244,173,61,.45))',
              }}
            />
          </button>
        )}
        {side === 'right' && hasNext && (
          <button
            type="button"
            className="absolute bottom-[3.5%] right-[15%] z-10 h-[6.2%] w-[14.5%] cursor-pointer border-0 bg-transparent p-0 transition-[filter] duration-[100ms] hover:brightness-125 active:translate-y-px focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-[#7b2a1a]"
            onClick={() => turn('next')}
            aria-label="Next page"
          >
            <img
              src={ASSETS.arrowNext}
              alt=""
              className="h-full w-full object-contain"
              style={{
                filter:
                  'contrast(1.5) drop-shadow(0 2px 3px rgba(12,6,2,1)) drop-shadow(0 0 5px rgba(18,9,2,.95)) drop-shadow(0 0 4px rgba(244,173,61,.45))',
              }}
            />
          </button>
        )}
      </div>
    );
  };

  const frontIdx = flip ? (isMobile ? flip.from : flip.dir === 'next' ? Math.min(flip.from + 1, total - 1) : flip.from) : 0;
  const backIdx = flip ? (isMobile ? flip.to : flip.dir === 'next' ? Math.min(flip.to, total - 1) : Math.min(flip.to + 1, total - 1)) : 0;

  return (
    <div
      className={`relative mx-auto flex h-full w-full select-none [font-family:'Press_Start_2P',monospace] [perspective:1800px] ${
        isMobile ? 'flex-col [aspect-ratio:736/904]' : 'flex-row [aspect-ratio:1472/904]'
      }`}
    >
      {isMobile ? (
        renderSlot(pageIdx, 'right')
      ) : (
        <>
          {renderSlot(pageIdx, 'left')}
          {pageIdx + 1 < total && renderSlot(pageIdx + 1, 'right')}
        </>
      )}

      {flip && (
        <div
          className={`mcb-page-roll absolute top-0 z-20 h-full overflow-visible [transform-style:preserve-3d] ${
            isMobile
              ? 'mcb-mobile-fold left-0 w-full'
              : flip.dir === 'next'
                ? 'left-1/2 w-1/2 origin-left'
                : 'left-0 w-1/2 origin-right'
          }`}
          style={{
            transformOrigin: isMobile ? (flip.dir === 'next' ? 'left center' : 'right center') : undefined,
            animation: `${isMobile ? 'mcb-mobile-fold' : 'mcb-page-roll'}-${flip.dir} 720ms cubic-bezier(.42,0,.18,1) both`,
          }}
          aria-hidden="true"
        >
          <div className="absolute inset-0 overflow-hidden bg-[#fff8dc] [backface-visibility:hidden]">
            <div
              className="absolute inset-0 bg-center bg-no-repeat [background-size:100%_100%]"
              style={{
                backgroundImage: `url(${ASSETS.bookSpread})`,
                transform: !isMobile && flip.dir === 'prev' ? 'scaleX(-1)' : undefined,
              }}
            />
            <BookPageText text={pages[frontIdx]} index={frontIdx} total={total} phase="hidden" />
          </div>
          <div className="absolute inset-0 overflow-hidden bg-[#fff8dc] [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div
              className="absolute inset-0 bg-center bg-no-repeat [background-size:100%_100%]"
              style={{
                backgroundImage: `url(${ASSETS.bookSpread})`,
                transform: !isMobile && flip.dir === 'next' ? 'scaleX(-1)' : undefined,
              }}
            />
            <BookPageText text={pages[backIdx]} index={backIdx} total={total} phase="hidden" />
          </div>
        </div>
      )}

      <style>{`
        .mcb-mobile-fold{filter:drop-shadow(10px 0 12px rgba(0,0,0,.34))}
        .mcb-mobile-fold::before{content:"";position:absolute;inset:0;z-index:5;pointer-events:none;background:linear-gradient(90deg,transparent 55%,rgba(38,20,8,.08) 72%,rgba(22,10,4,.4) 96%,rgba(255,236,196,.3) 100%);opacity:0;animation:mcb-mobile-fold-shade 720ms cubic-bezier(.42,0,.18,1) both}
        @keyframes mcb-mobile-fold-shade{0%{opacity:0}28%{opacity:.45}58%{opacity:.9}100%{opacity:0}}
        @keyframes mcb-mobile-fold-next{0%{transform:rotateY(0) translateZ(0)}48%{transform:rotateY(-92deg) translateZ(8px)}100%{transform:rotateY(-180deg) translateZ(0)}}
        @keyframes mcb-mobile-fold-prev{0%{transform:rotateY(0) translateZ(0)}48%{transform:rotateY(92deg) translateZ(8px)}100%{transform:rotateY(180deg) translateZ(0)}}
        @keyframes mcb-line-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
        @keyframes mcb-line-out{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-4px)}}
        @keyframes mcb-page-roll-next{from{transform:rotateY(0)}to{transform:rotateY(-180deg)}}
        @keyframes mcb-page-roll-prev{from{transform:rotateY(0)}to{transform:rotateY(180deg)}}
        @media(prefers-reduced-motion:reduce){.mcb-page-roll{animation-duration:1ms!important}}
      `}</style>
    </div>
  );
}
