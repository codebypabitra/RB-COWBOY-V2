import React, { useCallback, useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import { getLenisInstance } from '../components/LenisScroll';
import { useToast } from '../components/ToastProvider';
import { triggerPixelConfetti } from '../components/PixelConfetti';
import { callGasApi, formatApiError } from '../lib/api';
import { ASSETS } from '../lib/assets';

interface TeamContact {
  id: number;
  name: string;
  role: string;
  phone: string;
  image: string;
}

const TEAM_CONTACTS: TeamContact[] = [
  {
    id: 1,
    name: 'Aarav Mohanty',
    role: 'Fest Convener · Robostreaks',
    phone: '9437011223',
    image: ASSETS.khushwantImg,
  },
  {
    id: 2,
    name: 'Subham Patnaik',
    role: 'Robo Race & Sumo Head',
    phone: '9437044556',
    image: ASSETS.hrishikeshImg,
  },
  {
    id: 3,
    name: 'Rohan Jena',
    role: 'Line Follower & Innovation Lead',
    phone: '9437077889',
    image: ASSETS.khushwantImg,
  },
  {
    id: 4,
    name: 'Ananya Mishra',
    role: 'Registrations & Hospitality Desk',
    phone: '9437099100',
    image: ASSETS.hrishikeshImg,
  },
];

const PIXELATED = '[image-rendering:pixelated]';
const PX_FONT = "[font-family:'Press_Start_2P','Courier_New',monospace]";
const VT_FONT = "[font-family:VT323,'Courier_New',monospace]";
const BG_STRETCH = 'bg-center bg-no-repeat [background-size:100%_100%]';
const BG_COVER = 'bg-center bg-cover bg-no-repeat';
const FOCUS_GOLD =
  'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#ffd24a] focus-visible:outline-offset-2';
const FOCUS_BROWN =
  'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#6b2f0c] focus-visible:outline-offset-2';

const bgStyle = (src: string): React.CSSProperties => ({ backgroundImage: `url(${src})` });
const tintBgStyle = (src: string, tint: string): React.CSSProperties => ({
  backgroundImage: `linear-gradient(${tint}, ${tint}), url(${src})`,
});

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

const EASE_VARS = cx(
  '[--e-title:cubic-bezier(0.2,0.9,0.25,1.15)]',
  '[--e-plank:cubic-bezier(0.2,0.8,0.3,1)]',
  '[--e-drop:cubic-bezier(0.3,1.45,0.5,1)]',
  '[--e-rise:cubic-bezier(0.16,1,0.3,1)]',
  '[--e-pop:cubic-bezier(0.34,1.56,0.64,1)]',
  '[--e-fade:cubic-bezier(0.4,0,0.2,1)]'
);

const LANTERN_CROP = { x: 0, w: 8.6, y: 11.5, h: 28.5 };
const CARD_DELAYS = ['2.05s', '2.15s', '2.25s', '2.35s'];
const FRAME_WOOD =
  'border-solid border-[#7a4e27] border-t-[#a47341] border-l-[#8f5f32] border-b-[#4d2f17] border-r-[#5b361b]';
const FRAME_FILL = 'bg-[linear-gradient(180deg,#2a1a10,#3b2616)]';

const CARD_BTN = cx(
  'ww-btn ww-btn-wood mt-auto min-h-[44px] min-w-[140px] flex-none text-[14px] leading-none',
  '[padding:8px_20px]',
  FOCUS_GOLD
);

const CARD_BTN_BG = undefined;

const ARROW_BTN = cx(
  'ww-btn ww-btn-wood ww-btn-compact pointer-events-auto flex flex-none items-center justify-center leading-none p-0',
  'h-[40px] w-[28px] text-[15px]',
  'min-[701px]:h-[max(30px,2.9cqw)] min-[701px]:w-[max(18px,1.7cqw)] min-[701px]:text-[length:max(10px,1.1cqw)]',
  'disabled:cursor-default disabled:opacity-30',
  FOCUS_GOLD
);

const EMBERS = {
  desktopA:
    '4vw 62vh 1px 0 #ffd36b, 12vw 40vh 1px 0 #ffb347, 21vw 70vh 1px 0 #ffd36b, 30vw 34vh 1px 0 #ffe9a8, 9vw 78vh 1px 0 #ffb347, 38vw 22vh 1px 0 #ffd36b, 52vw 20vh 1px 0 #ffe9a8, 70vw 19vh 1px 0 #ffb347, 89vw 58vh 1px 0 #ffd36b, 95vw 40vh 1px 0 #ffb347, 92vw 74vh 1px 0 #ffe9a8',
  desktopB:
    '7vw 52vh 1px 0 #ffe9a8, 17vw 30vh 1px 0 #ffd36b, 26vw 66vh 1px 0 #ffb347, 34vw 48vh 1px 0 #ffd36b, 3vw 36vh 1px 0 #ffb347, 46vw 21vh 1px 0 #ffd36b, 62vw 18vh 1px 0 #ffe9a8, 80vw 22vh 1px 0 #ffd36b, 97vw 66vh 1px 0 #ffe9a8, 91vw 30vh 1px 0 #ffb347',
  mobileA:
    '6vw 30vh 1px 0 #ffd36b, 90vw 44vh 1px 0 #ffb347, 12vw 66vh 1px 0 #ffe9a8, 84vw 80vh 1px 0 #ffd36b, 5vw 96vh 1px 0 #ffb347, 94vw 110vh 1px 0 #ffd36b, 50vw 52vh 1px 0 #ffe9a8, 70vw 24vh 1px 0 #ffb347',
  mobileB:
    '92vw 28vh 1px 0 #ffe9a8, 8vw 50vh 1px 0 #ffd36b, 88vw 62vh 1px 0 #ffb347, 4vw 84vh 1px 0 #ffd36b, 96vw 94vh 1px 0 #ffe9a8, 10vw 118vh 1px 0 #ffb347, 40vw 40vh 1px 0 #ffd36b',
};

const EMBER_BASE =
  'pointer-events-none absolute left-0 top-0 z-[1] h-[3px] w-[3px] bg-transparent opacity-0 [will-change:transform,opacity]';

const CONTACT_STYLES = `
@keyframes mc-title-in {
  0%   { opacity: 0; transform: translate3d(0, -18px, 0) scale(0.8); }
  100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}
@keyframes mc-plank-in {
  0%   { opacity: 0; transform: scaleX(0.35); }
  100% { opacity: 1; transform: scaleX(1); }
}
@keyframes mc-drop {
  0%   { opacity: 0; transform: translate3d(0, -110px, 0); }
  30%  { opacity: 1; }
  100% { opacity: 1; transform: translate3d(0, 0, 0); }
}
@keyframes mc-rise {
  0%   { opacity: 0; transform: translate3d(0, 80px, 0); }
  100% { opacity: 1; transform: translate3d(0, 0, 0); }
}
@keyframes mc-pop {
  0%   { opacity: 0; transform: translate3d(0, 12px, 0) scale(0.7); }
  100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}
@keyframes mc-spawn {
  0%   { opacity: 0; filter: brightness(3.5); }
  45%  { opacity: 1; filter: brightness(2); }
  100% { opacity: 1; filter: brightness(1); }
}
@keyframes mc-fade {
  0%   { opacity: 0; }
  100% { opacity: 1; }
}
@keyframes mc-embers {
  0%   { transform: translate3d(0, 0, 0); opacity: 0; }
  15%  { opacity: 1; }
  50%  { transform: translate3d(14px, -14vh, 0); opacity: 0.85; }
  85%  { opacity: 0.9; }
  100% { transform: translate3d(-10px, -26vh, 0); opacity: 0; }
}
@keyframes mc-lantern-sway {
  0%, 100% { transform: rotate(-1deg); }
  50%      { transform: rotate(1deg); }
}
@keyframes mc-lantern-blink {
  0%, 84%, 100% { filter: brightness(1); }
  88% { filter: brightness(1.28); }
  92% { filter: brightness(0.94); }
  96% { filter: brightness(1.14); }
}
@keyframes mc-lantern-halo {
  0%, 84%, 100% { opacity: 0.25; }
  88% { opacity: 1; }
  92% { opacity: 0.3; }
  96% { opacity: 0.8; }
}
.mc-a-title     { animation: mc-title-in 0.8s var(--e-title) 0.35s backwards; }
.mc-a-plank     { animation: mc-plank-in 0.7s var(--e-plank) 0.7s backwards; }
.mc-a-drop      { animation: mc-drop 1.1s var(--e-drop) 0.8s backwards; }
.mc-a-rise      { animation: mc-rise 1s var(--e-rise) 0.7s backwards; }
.mc-a-pop-h2    { animation: mc-pop 0.55s var(--e-pop) 1.5s backwards; }
.mc-a-spawn     { animation: mc-spawn 0.9s var(--e-fade) 1.65s backwards; }
.mc-a-fade-card { animation: mc-fade 0.8s var(--e-fade) 1.65s backwards; }
.mc-a-pop-info  { animation: mc-pop 0.55s var(--e-pop) 1.8s backwards; }
.mc-a-pop-head  { animation: mc-pop 0.55s var(--e-pop) 1.95s backwards; }
.mc-a-pop-card  { animation: mc-pop 0.55s var(--e-pop) backwards; }
.mc-a-posts     { animation: mc-fade 0.9s var(--e-fade) 0.7s backwards; }
.mc-a-ember-1   { animation: mc-embers 9s linear infinite; }
.mc-a-ember-2   { animation: mc-embers 12s linear 4.5s infinite; }
.mc-a-lantern-sway  { animation: mc-lantern-sway 4.6s ease-in-out infinite; transform-origin: 50% 0; will-change: transform; }
.mc-a-lantern-blink { animation: mc-lantern-blink 5s linear infinite; }
.mc-a-lantern-halo  { animation: mc-lantern-halo 5s linear infinite; }
`;

export default function Contact() {
  const [selected, setSelected] = useState<TeamContact>(TEAM_CONTACTS[0]);
  const [flipped, setFlipped] = useState(false);
  const [ready, setReady] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactSending, setContactSending] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    topic: 'General Fest Inquiry',
    message: '',
  });
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({});
  const { toast } = useToast();
  const stripRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateScrollButtons = useCallback(() => {
    const el = stripRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 2);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;
    updateScrollButtons();
    el.addEventListener('scroll', updateScrollButtons, { passive: true });
    window.addEventListener('resize', updateScrollButtons);
    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateScrollButtons);
      ro.observe(el);
    }
    return () => {
      el.removeEventListener('scroll', updateScrollButtons);
      window.removeEventListener('resize', updateScrollButtons);
      ro?.disconnect();
    };
  }, [updateScrollButtons]);

  const scrollStrip = (dir: -1 | 1) => {
    const el = stripRef.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 10;
    const step = first ? first.getBoundingClientRect().width + gap : el.clientWidth * 0.6;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  useEffect(() => {
    let cancelled = false;
    const triggerReady = () => {
      if (!cancelled) {
        requestAnimationFrame(() => requestAnimationFrame(() => !cancelled && setReady(true)));
      }
    };
    const pageLoaded =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>((res) => window.addEventListener('load', () => res(), { once: true }));
    Promise.all([pageLoaded, document.fonts ? document.fonts.ready : Promise.resolve()]).then(
      triggerReady
    );
    const timeoutId = setTimeout(triggerReady, 1200);
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    const docEl = document.documentElement;
    const prevBg = docEl.style.backgroundColor;
    const classes = [
      'min-[701px]:[scrollbar-width:none]',
      'min-[701px]:[&::-webkit-scrollbar]:hidden',
      'min-[701px]:overflow-hidden',
    ];
    docEl.style.backgroundColor = '#1d1530';
    docEl.classList.add(...classes);
    return () => {
      docEl.style.backgroundColor = prevBg;
      docEl.classList.remove(...classes);
    };
  }, []);

  const anim = (cls: string) => (ready ? cls : '');
  const hiddenUntilReady = ready ? '' : 'opacity-0';

  const handleSelectMember = (member: TeamContact) => {
    setSelected(member);
    setFlipped(false);
  };

  useEffect(() => {
    if (!contactOpen) return;
    const lenis = getLenisInstance();
    lenis?.stop?.();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !contactSending) setContactOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      lenis?.start?.();
    };
  }, [contactOpen, contactSending]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const name = contactForm.name.trim();
    const email = contactForm.email.trim();
    const message = contactForm.message.trim();

    if (name.length < 2) errs.name = 'Enter your full name';
    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(email)) {
      errs.email = 'Enter a valid email address';
    }
    if (message.length < 10) errs.message = 'Message must be at least 10 characters';

    if (Object.keys(errs).length > 0) {
      setContactErrors(errs);
      toast.error(Object.values(errs)[0], 'CHECK FORM FIELDS');
      return;
    }

    setContactSending(true);
    try {
      const res = await callGasApi<{ inquiry_id?: string; message?: string }>('submitContact', {
        name,
        email,
        topic: contactForm.topic,
        message,
      });
      triggerPixelConfetti('burst');
      toast.success(
        res.message || 'Your message was sent to the Robostreaks Desk!',
        'MESSAGE SENT'
      );
      setContactForm({ name: '', email: '', topic: 'General Fest Inquiry', message: '' });
      setContactErrors({});
      setContactOpen(false);
    } catch (err) {
      const errMsg = formatApiError(err, 'Failed to send your message. Please try again.');
      toast.error(errMsg, 'SEND FAILED');
    } finally {
      setContactSending(false);
    }
  };

  return (
    <>
      <Navbar />
      <style>{CONTACT_STYLES}</style>
      <div
        className={cx(
          'relative isolate flex min-h-[100dvh] w-full flex-col overflow-x-clip',
          'min-[701px]:h-[100dvh] min-[701px]:min-h-0 min-[701px]:overflow-hidden',
          'bg-cover bg-no-repeat bg-[#3a1d1a] [background-position:70%_center]',
          'min-[701px]:bg-[#1d1530] min-[701px]:[background-position:center_58%]',
          'text-[#3b2414]',
          VT_FONT,
          '[--strip-h:56px]',
          'min-[701px]:[--u:min(1vw,1.36vh)]',
          'min-[701px]:[--strip-h:clamp(40px,calc(var(--u)_*_7),100px)]',
          'min-[701px]:[--board-bottom-pad:clamp(18px,calc(var(--u)_*_3.2),64px)]',
          EASE_VARS
        )}
        style={bgStyle(ASSETS.contactBg)}
      >
        <main
          className={cx(
            'relative flex-[1_0_auto] min-[701px]:flex min-[701px]:flex-col',
            hiddenUntilReady
          )}
        >
          <span
            aria-hidden="true"
            className={cx(EMBER_BASE, 'max-[700px]:hidden', anim('mc-a-ember-1'))}
            style={{ boxShadow: EMBERS.desktopA }}
          />
          <span
            aria-hidden="true"
            className={cx(EMBER_BASE, 'max-[700px]:hidden', anim('mc-a-ember-2'))}
            style={{ boxShadow: EMBERS.desktopB }}
          />
          <span
            aria-hidden="true"
            className={cx(EMBER_BASE, 'min-[701px]:hidden', anim('mc-a-ember-1'))}
            style={{ boxShadow: EMBERS.mobileA }}
          />
          <span
            aria-hidden="true"
            className={cx(EMBER_BASE, 'min-[701px]:hidden', anim('mc-a-ember-2'))}
            style={{ boxShadow: EMBERS.mobileB }}
          />

          <section className="px-[14px] pt-[100px] text-center min-[701px]:px-4 min-[701px]:pt-[80px]">
            <h1
              className={cx(
                'mx-auto mb-2 aspect-[1400/256] w-[min(78vw,340px)] md:mt-15',
                'min-[701px]:mb-[clamp(6px,var(--u),14px)] min-[701px]:w-[clamp(180px,calc(var(--u)_*_31),480px)]',
                '[filter:drop-shadow(0_3px_0_rgba(0,0,0,0.4))]',
                anim('mc-a-title')
              )}
            >
              <img
                src={ASSETS.contactTitleImg}
                alt="Contact Us"
                className={cx('block h-full w-full object-contain', PIXELATED)}
              />
            </h1>
            <p
              className={cx(
                'inline-block max-w-full text-white',
                '[padding:9px_22px] text-[15px] leading-[1.1]',
                'min-[701px]:[padding:clamp(7px,calc(var(--u)_*_1.1),15px)_clamp(26px,calc(var(--u)_*_3.4),48px)]',
                'min-[701px]:text-[length:clamp(13px,calc(var(--u)_*_1.6),22px)] min-[701px]:leading-[1.15]',
                '[text-shadow:0_1px_0_rgba(255,226,170,0.5)]',
                BG_STRETCH,
                PIXELATED,
                anim('mc-a-plank')
              )}
              style={bgStyle(ASSETS.plankLongBanner)}
            >
              Reach the Robostreaks Fest Desk at PMEC Berhampur for event &amp; squad support.
            </p>
          </section>

          <div
            className={cx(
              'relative mx-auto grid w-full max-w-[560px] grid-cols-[minmax(0,1fr)] gap-[16px]',
              '[padding:40px_14px_28px] max-[380px]:px-[10px]',
              '[container-type:inline-size]',
              '[filter:drop-shadow(0_0_2px_rgba(0,0,0,0.9))_drop-shadow(0_8px_16px_rgba(0,0,0,0.6))]',
              'min-[701px]:[--hdr:calc(80px_+_60px_+_8px_+_clamp(180px,calc(var(--u)_*_31),480px)_*_0.18286_+_clamp(6px,var(--u),14px)_+_2_*_clamp(7px,calc(var(--u)_*_1.1),15px)_+_1.15_*_clamp(13px,calc(var(--u)_*_1.6),22px))]',
              'min-[701px]:[--gap-top:clamp(6px,calc(var(--u)_*_0.8),14px)]',
              'min-[701px]:[--S:min(2200px,98vw,calc((100dvh_-_var(--hdr)_-_var(--gap-top)_-_clamp(6px,calc(var(--u)_*_0.9),14px)_-_var(--board-bottom-pad))_/_0.5162_+_2vw))]',
              'min-[701px]:[--mid-gap:clamp(0px,calc(98vw_-_var(--S)),9vw)]',
              'min-[701px]:mt-auto min-[701px]:mb-0 min-[701px]:max-w-[var(--S)]',
              'min-[701px]:grid-cols-[minmax(0,30fr)_minmax(0,70fr)] min-[701px]:items-start min-[701px]:gap-x-[1%] min-[701px]:gap-y-0',
              'min-[701px]:[padding:clamp(6px,calc(var(--u)_*_0.9),14px)_1%_var(--board-bottom-pad)]'
            )}
          >
            <div
              aria-hidden="true"
              className={cx(
                'pointer-events-none absolute z-[-1] max-[700px]:hidden',
                'col-start-2 col-end-3 row-start-1 row-end-2 left-[calc(11%_+_var(--mid-gap)_*_0.5)] top-[78%] w-[72%]',
                'h-[calc(22%_+_var(--board-bottom-pad)_-_var(--strip-h)_*_0.083_+_12px)]',
                'bg-bottom bg-no-repeat [background-size:100%_auto]',
                PIXELATED,
                anim('mc-a-posts')
              )}
              style={bgStyle(ASSETS.contactPosts)}
            />

            <section
              aria-labelledby="email-heading"
              className={cx(
                'relative isolate grid aspect-[1088/674] w-full max-w-[460px] grid-cols-2 items-center justify-items-center justify-self-center',
                'text-[#3b2414] [padding:3.5%_11%_12.5%_11%]',
                'min-[701px]:max-w-none min-[701px]:self-end',
                'min-[701px]:[--bk:1.2] min-[701px]:w-[calc(100%_*_var(--bk))] min-[701px]:left-[calc(var(--mid-gap)_*_-0.5)]',
                'min-[701px]:mb-[calc(51.1%_*_var(--bk)_-_var(--board-bottom-pad)_+_var(--strip-h)_*_0.083_-_10px)]',
                anim('mc-a-drop')
              )}
            >
              <div
                aria-hidden="true"
                className={cx('pointer-events-none absolute inset-0 z-[-1]', BG_STRETCH, PIXELATED)}
                style={bgStyle(ASSETS.bookOpen)}
              />
              <div
                aria-hidden="true"
                className={cx(
                  'pointer-events-none absolute left-1/2 top-[76%] z-[-2] aspect-[513/627] w-[54%] -translate-x-1/2 max-[700px]:hidden',
                  BG_STRETCH,
                  PIXELATED
                )}
                style={bgStyle(ASSETS.contactLectern)}
              />
              <h2
                id="email-heading"
                className="text-center text-[#3b2414] leading-none text-[length:clamp(15px,4.6cqw,22px)] min-[701px]:text-[length:max(12px,calc(2.2cqw_*_var(--bk)))]"
              >
                <img
                  src={ASSETS.contactFeatherQuill}
                  alt=""
                  aria-hidden="true"
                  className={cx(
                    'mx-auto mb-[0.3em] block aspect-[749/801] w-[clamp(34px,11cqw,56px)] min-[701px]:w-[clamp(40px,calc(6.3cqw_*_var(--bk)),108px)]',
                    PIXELATED
                  )}
                />
                Fest Support
              </h2>
              <div className="flex w-full min-w-0 flex-col items-center gap-1.5 min-[701px]:gap-[calc(0.9cqw_*_var(--bk))]">
                {['robostreaks@pmec.ac.in', 'robomania@pmec.ac.in'].map((email) => (
                  <a
                    key={email}
                    href={`mailto:${email}`}
                    className={cx(
                      'flex max-w-full flex-col items-center text-center text-[#3b2414] underline underline-offset-[3px] [overflow-wrap:anywhere]',
                      'leading-[1.05] text-[length:clamp(11px,3.4cqw,16px)] min-[701px]:text-[length:max(9.5px,calc(1.45cqw_*_var(--bk)))]',
                      'min-[701px]:hover:text-[#6b2f0c]',
                      FOCUS_BROWN
                    )}
                  >
                    <img
                      src={ASSETS.contactEnvelope}
                      alt=""
                      aria-hidden="true"
                      className={cx(
                        'mb-[2px] block aspect-[616/443] w-[clamp(18px,5.8cqw,26px)] min-[701px]:w-[clamp(22px,calc(2.5cqw_*_var(--bk)),42px)]',
                        PIXELATED
                      )}
                    />
                    {email}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  className={cx(
                    'ww-btn ww-btn-gold ww-btn-compact mt-1 px-3 py-1.5 leading-none',
                    'text-[length:clamp(9px,2.4cqw,13px)] min-[701px]:text-[length:max(8px,calc(1.05cqw_*_var(--bk)))]',
                    FOCUS_GOLD
                  )}
                >
                  Send Message ✉
                </button>
              </div>
            </section>

            <section
              id="contact"
              aria-labelledby="contact-heading"
              className={cx(
                'relative block w-full text-[#f4f1e8] [--bs:0.72] [--is:1.12] [--cs:1.35] [--ps:0.85] [--mw:calc(100%_-_16px)]',
                '[--k:1.0] [--hn:calc(100cqw_*_0.7026_*_var(--k))] [--m:calc(var(--board-h)_-_var(--hn)_*_0.67)]',
                '[--win:clamp(170px,45vw,225px)] [--card-h:calc(var(--win)_+_84px)] [--board-h:calc((var(--card-h)_+_56px)_/_0.7)]',
                '[padding:calc(var(--board-h)_*_0.185)_18.5%_0_18%] bg-top bg-no-repeat',
                'min-[701px]:grid min-[701px]:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)] min-[701px]:grid-rows-[auto_auto_auto_auto]',
                'min-[701px]:content-evenly min-[701px]:items-stretch min-[701px]:gap-x-[3%] min-[701px]:gap-y-0',
                'min-[701px]:[--board-grow:1.06] min-[701px]:w-[calc(100%_*_var(--board-grow))] min-[701px]:max-w-none min-[701px]:justify-self-end min-[701px]:left-[calc(var(--mid-gap)_*_0.5)]',
                'min-[701px]:aspect-[1288/905] min-[701px]:min-h-0 min-[701px]:[padding:15.9%_19.8%_18%_19.5%]',
                'min-[701px]:[background-size:100%_100%] min-[701px]:bg-center min-[701px]:[background-image:var(--board-img)]',
                PIXELATED,
                anim('mc-a-rise')
              )}
              style={{ '--board-img': `url("${ASSETS.contactBoard}")` } as React.CSSProperties}
            >
              {/* Mobile 3-slice stretchable board */}
              <div
                aria-hidden="true"
                className={cx(
                  'pointer-events-none absolute inset-x-0 top-0 z-0 bg-no-repeat min-[701px]:hidden',
                  PIXELATED
                )}
                style={{
                  height: 'calc(var(--hn) * 0.45)',
                  backgroundImage: `url(${ASSETS.contactBoard})`,
                  backgroundSize: '100% var(--hn)',
                  backgroundPosition: 'center top',
                }}
              />
              <div
                aria-hidden="true"
                className={cx(
                  'pointer-events-none absolute inset-x-0 z-0 bg-no-repeat min-[701px]:hidden',
                  PIXELATED
                )}
                style={{
                  top: 'calc(var(--hn) * 0.45 - 1px)',
                  height: 'calc(var(--m) + 2px)',
                  backgroundImage: `url(${ASSETS.contactBoard})`,
                  backgroundSize: '100% calc(var(--m) / 0.33)',
                  backgroundPosition: '0 calc(var(--m) * -1.3636)',
                }}
              />
              <div
                aria-hidden="true"
                className={cx(
                  'pointer-events-none absolute inset-x-0 z-0 bg-no-repeat min-[701px]:hidden',
                  PIXELATED
                )}
                style={{
                  top: 'calc(var(--board-h) - var(--hn) * 0.22)',
                  height: 'calc(var(--hn) * 0.22)',
                  backgroundImage: `url(${ASSETS.contactBoard})`,
                  backgroundSize: '100% var(--hn)',
                  backgroundPosition: 'center bottom',
                }}
              />

              {/* Swaying Lanterns Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 z-0 h-[var(--hn)] w-full min-[701px]:h-full"
              >
                {(['left', 'right'] as const).map((side, idx) => {
                  const leftPct =
                    side === 'left' ? LANTERN_CROP.x : 100 - LANTERN_CROP.x - LANTERN_CROP.w;
                  return (
                    <div
                      key={side}
                      className={anim('mc-a-lantern-sway')}
                      style={{
                        position: 'absolute',
                        left: `${leftPct}%`,
                        top: `${LANTERN_CROP.y}%`,
                        width: `${LANTERN_CROP.w}%`,
                        height: `${LANTERN_CROP.h}%`,
                        overflow: 'hidden',
                        animationDelay: idx ? '-2.3s' : '0s',
                      }}
                    >
                      <div
                        className={cx(PIXELATED, anim('mc-a-lantern-blink'))}
                        style={{
                          position: 'absolute',
                          left: `${(-leftPct / LANTERN_CROP.w) * 100}%`,
                          top: `${(-LANTERN_CROP.y / LANTERN_CROP.h) * 100}%`,
                          width: `${(100 / LANTERN_CROP.w) * 100}%`,
                          height: `${(100 / LANTERN_CROP.h) * 100}%`,
                          backgroundImage: `url(${ASSETS.contactBoard})`,
                          backgroundSize: '100% 100%',
                          backgroundRepeat: 'no-repeat',
                          animationDelay: idx ? '-2.5s' : '0s',
                        }}
                      />
                      <div
                        className={anim('mc-a-lantern-halo')}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          opacity: 0.25,
                          mixBlendMode: 'screen',
                          background:
                            'radial-gradient(ellipse closest-side at 50% 72%, rgba(255,190,90,0.55) 0%, rgba(255,150,50,0.18) 55%, rgba(255,150,50,0) 100%)',
                          animationDelay: idx ? '-2.5s' : '0s',
                        }}
                      />
                    </div>
                  );
                })}
              </div>

              <h2
                id="contact-heading"
                className={cx(
                  'relative z-[1] mx-auto mb-2 w-[70%] text-center text-[#f4f1e8] leading-[1.2]',
                  '[padding:0.5em_0.4em_0.55em] text-[length:clamp(9px,3.15cqw,13px)]',
                  '[text-shadow:2px_2px_0_#1b1b1b]',
                  'border-[3px] border-solid border-[#1f1f1f]',
                  '[box-shadow:inset_0_0_0_2px_rgba(190,190,190,0.35),0_3px_0_rgba(0,0,0,0.35)]',
                  'min-[701px]:col-span-full min-[701px]:row-start-1 min-[701px]:justify-self-center min-[701px]:w-[54%] min-[701px]:mx-0',
                  'min-[701px]:mb-[calc(1.1cqw_*_var(--is))] min-[701px]:[padding:0.55em_0.4em_0.6em]',
                  'min-[701px]:text-[length:max(9px,calc(1.1cqw_*_var(--is)))]',
                  PX_FONT,
                  BG_COVER,
                  PIXELATED,
                  anim('mc-a-pop-h2')
                )}
                style={tintBgStyle(ASSETS.contactHeaderPlate, 'rgba(0,0,0,0.22)')}
              >
                Contact Person
              </h2>

              <div className="relative z-[1] mb-[calc(var(--board-h)_*_0.115_+_12px)] min-[701px]:contents">
                {/* Desktop Avatar Frame */}
                <div
                  className={cx(
                    'relative z-[1] hidden min-w-0 overflow-hidden min-[701px]:block',
                    'min-[701px]:col-start-1 min-[701px]:row-start-2 min-[701px]:row-end-5 min-[701px]:self-stretch',
                    '[border-width:max(6px,calc(0.75cqw_*_var(--is)))]',
                    FRAME_WOOD,
                    FRAME_FILL,
                    '[box-shadow:0_0_0_2px_#1a0f08,inset_0_0_0_2px_#24140a,inset_0_0_18px_rgba(0,0,0,0.6),0_4px_0_2px_rgba(0,0,0,0.35)]',
                    anim('mc-a-spawn')
                  )}
                >
                  <img
                    src={selected.image}
                    alt={`${selected.name} Minecraft character`}
                    className={cx(
                      'absolute inset-0 block h-full w-full object-cover object-top',
                      '[filter:drop-shadow(0_6px_0_rgba(0,0,0,0.35))]',
                      PIXELATED
                    )}
                  />
                </div>

                {/* Desktop Parchment Info Card */}
                <div
                  className={cx(
                    'relative z-[1] hidden min-w-0 flex-col items-center justify-center text-center text-[#3b2414] [overflow-wrap:anywhere]',
                    'min-[701px]:flex min-[701px]:col-start-2 min-[701px]:row-start-2',
                    'min-[701px]:min-h-[calc(8cqw_*_var(--is))] [padding:4.5%_8%]',
                    '[filter:drop-shadow(0_3px_0_rgba(0,0,0,0.35))]',
                    BG_STRETCH,
                    PIXELATED,
                    anim('mc-a-pop-info')
                  )}
                  style={bgStyle(ASSETS.parchmentLarge)}
                >
                  <div>
                    <h3 className="mb-[0.15em] text-[#2b1608] leading-[0.95] [overflow-wrap:break-word] [text-wrap:balance] text-[length:max(13px,calc(2.25cqw_*_var(--is)))]">
                      {selected.name}
                    </h3>
                    <p className="my-[0.1em] text-[#3b2414] leading-none text-[length:max(11px,calc(1.6cqw_*_var(--is)))]">
                      {selected.role}
                    </p>
                    <a
                      href={`tel:${selected.phone}`}
                      className={cx(
                        'text-[#5a2d0a] underline underline-offset-[3px] hover:text-[#8a3d0c] leading-none text-[length:max(11px,calc(1.6cqw_*_var(--is)))]',
                        FOCUS_BROWN
                      )}
                    >
                      {selected.phone}
                    </a>
                  </div>
                </div>

                {/* Mobile 3D Flip Card */}
                <div
                  className={cx(
                    'relative z-[1] mx-auto h-[var(--card-h)] w-[var(--mw)] overflow-hidden [perspective:1000px] min-[701px]:hidden',
                    anim('mc-a-fade-card')
                  )}
                >
                  <div
                    className={cx(
                      'relative h-full w-full [transform-style:preserve-3d] transition-transform duration-[600ms] ease-[ease]',
                      flipped ? '[transform:rotateY(180deg)]' : ''
                    )}
                  >
                    <div
                      className={cx(
                        'absolute inset-0 flex flex-col items-center justify-start gap-[10px] overflow-hidden [padding:6px_6px_8px] text-[#f4f1e8]',
                        'border-[6px]',
                        FRAME_WOOD,
                        FRAME_FILL,
                        '[box-shadow:0_0_0_2px_#1a0f08,inset_0_0_0_2px_#24140a,inset_0_0_18px_rgba(0,0,0,0.6)]',
                        '[backface-visibility:hidden] [-webkit-backface-visibility:hidden]'
                      )}
                    >
                      <img
                        src={selected.image}
                        alt={`${selected.name} Minecraft character`}
                        className={cx(
                          'block h-[var(--win)] w-full flex-none object-cover object-top',
                          '[mask-image:linear-gradient(to_bottom,#000_78%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,#000_78%,transparent_100%)]',
                          PIXELATED
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => setFlipped(true)}
                        className={CARD_BTN}
                        style={CARD_BTN_BG}
                      >
                        Contact
                      </button>
                    </div>

                    <div
                      className={cx(
                        'absolute inset-0 flex flex-col items-center justify-center overflow-hidden text-center text-[#3b2414] [overflow-wrap:anywhere]',
                        '[padding:8%_10%] [transform:rotateY(180deg)]',
                        '[backface-visibility:hidden] [-webkit-backface-visibility:hidden]',
                        BG_STRETCH,
                        PIXELATED
                      )}
                      style={bgStyle(ASSETS.parchmentLarge)}
                    >
                      <h3 className="mb-[6px] text-[#2b1608] leading-[0.95] [text-wrap:balance] text-[length:clamp(25px,7cqw,34px)]">
                        {selected.name}
                      </h3>
                      <p className="my-[2px] text-[#3b2414] leading-none text-[length:clamp(20px,5.4cqw,26px)]">
                        {selected.role}
                      </p>
                      <p className="my-[2px] text-[#3b2414] leading-none text-[length:clamp(20px,5.4cqw,26px)]">
                        <a
                          href={`tel:${selected.phone}`}
                          className="text-[#5a2d0a] underline underline-offset-[3px]"
                        >
                          {selected.phone}
                        </a>
                      </p>
                      <button
                        type="button"
                        onClick={() => setFlipped(false)}
                        className={CARD_BTN}
                        style={CARD_BTN_BG}
                      >
                        Show Avatar
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <h3
                className={cx(
                  'relative z-[1] block text-center text-[#1b1b1b] leading-[1.2]',
                  'box-border w-[var(--mw)] [margin:0_auto] [padding:0.7em_0.4em_0.75em] text-[length:clamp(9px,3.3cqw,13px)]',
                  '[text-shadow:0_1px_0_rgba(255,255,255,0.45)]',
                  'border-[3px] border-solid border-[#2e2e2e]',
                  '[box-shadow:inset_0_0_0_2px_rgba(255,255,255,0.3),0_3px_0_rgba(0,0,0,0.35)]',
                  'min-[701px]:col-start-2 min-[701px]:row-start-3 min-[701px]:self-end min-[701px]:w-full',
                  'min-[701px]:[margin:calc(1.3cqw_*_var(--ps))_0_calc(0.8cqw_*_var(--ps))] min-[701px]:[padding:0.55em_0.4em_0.6em]',
                  'min-[701px]:text-[length:max(8px,calc(0.95cqw_*_var(--ps)))]',
                  PX_FONT,
                  BG_COVER,
                  PIXELATED,
                  anim('mc-a-pop-head')
                )}
                style={tintBgStyle(ASSETS.contactHeaderPlate, 'rgba(255,255,255,0.2)')}
              >
                ROBOSTREAKS COORDINATORS
              </h3>

              <div
                className={cx(
                  'relative z-[1] box-border min-w-0 w-[var(--mw)] [margin:0_auto]',
                  'min-[701px]:col-start-2 min-[701px]:row-start-4 min-[701px]:m-0 min-[701px]:w-full min-[701px]:max-w-full'
                )}
              >
                <div
                  ref={stripRef}
                  className={cx(
                    'relative flex w-full min-w-0 flex-nowrap items-start overflow-x-auto overflow-y-hidden min-h-max',
                    '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden [-webkit-overflow-scrolling:touch]',
                    '[scroll-snap-type:x_mandatory]',
                    'gap-[10px] [padding:12px_30px_24px] [scroll-padding-inline:30px]',
                    'max-[700px]:border-[6px] max-[700px]:border-solid max-[700px]:border-[#7a4e27] max-[700px]:border-t-0',
                    'max-[700px]:border-l-[#8f5f32] max-[700px]:border-b-[#4d2f17] max-[700px]:border-r-[#5b361b]',
                    'max-[700px]:bg-[linear-gradient(180deg,#3b2616,#2a1a10)]',
                    'max-[700px]:[box-shadow:inset_0_0_14px_rgba(0,0,0,0.5)]',
                    'min-[701px]:max-w-full min-[701px]:items-stretch',
                    'min-[701px]:gap-[calc(1cqw_*_var(--cs))] min-[701px]:[padding:max(5px,0.8cqw)_max(16px,1.75cqw)_max(8px,1.2cqw)] min-[701px]:[scroll-padding-inline:max(16px,1.75cqw)]'
                  )}
                >
                  {TEAM_CONTACTS.map((member, index) => {
                    const isActive = selected.id === member.id;
                    return (
                      <button
                        key={member.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => handleSelectMember(member)}
                        style={{
                          ...bgStyle(ASSETS.parchmentSmall),
                          animationDelay: CARD_DELAYS[Math.min(index, 3)],
                        }}
                        className={cx(
                          'snap-start shrink-0 grow-0 aspect-[1032/488]',
                          '[--cw:min(clamp(150px,44vw,190px),100%)] min-[701px]:[--cw:calc((100%_-_calc(1cqw_*_var(--cs)))_/_2)]',
                          'w-[var(--cw)] min-w-[var(--cw)] max-w-[var(--cw)]',
                          'flex flex-col items-center justify-center text-center text-[#3b2414] [padding:5%_9%] min-[701px]:[padding:calc(var(--cw)_*_0.04)_calc(var(--cw)_*_0.055)] [overflow-wrap:anywhere]',
                          '[transition:transform_0.12s_steps(2),translate_0.12s_steps(2),filter_0.12s_steps(2)] motion-reduce:[transition:none]',
                          isActive
                            ? '-translate-y-[3px] [filter:drop-shadow(0_0_6px_#ffd24a)_drop-shadow(0_0_2px_#ffd24a)] motion-reduce:translate-y-0'
                            : 'hover:brightness-[1.08]',
                          BG_STRETCH,
                          PIXELATED,
                          FOCUS_GOLD,
                          anim('mc-a-pop-card')
                        )}
                      >
                        <h4 className="mb-[0.2em] w-full text-[19px] leading-[0.95] text-[#2b1608] [text-wrap:balance] [overflow-wrap:anywhere] min-[701px]:text-[length:max(11px,calc(1.45cqw_*_var(--cs)))]">
                          {member.name}
                        </h4>
                        <p className="w-full text-[15px] leading-none text-[#3b2414] [overflow-wrap:anywhere] min-[701px]:text-[length:max(9px,calc(1.15cqw_*_var(--cs)))]">
                          {member.role}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="pointer-events-none absolute inset-y-0 left-[2px] z-[2] flex items-center pb-[14px] min-[701px]:pb-[6px]">
                  <button
                    type="button"
                    aria-label="Show previous team members"
                    disabled={!canPrev}
                    onClick={() => scrollStrip(-1)}
                    className={ARROW_BTN}
                    style={CARD_BTN_BG}
                  >
                    &lt;
                  </button>
                </div>

                <div className="pointer-events-none absolute inset-y-0 right-[2px] z-[2] flex items-center pb-[14px] min-[701px]:pb-[6px]">
                  <button
                    type="button"
                    aria-label="Show next team members"
                    disabled={!canNext}
                    onClick={() => scrollStrip(1)}
                    className={ARROW_BTN}
                    style={CARD_BTN_BG}
                  >
                    &gt;
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>

      {contactOpen && (
        <div
          data-lenis-prevent="true"
          onClick={() => !contactSending && setContactOpen(false)}
          className="fixed inset-0 z-[150] flex items-center justify-center overflow-y-auto overscroll-contain bg-black/80 p-3 sm:p-6 backdrop-blur-[2px]"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-form-title"
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden border-4 border-black bg-[#2b1c12] text-[#f5e9d6] shadow-[inset_4px_4px_0_#6e4a2e,inset_-4px_-4px_0_#160d07,0_12px_0_rgba(0,0,0,0.65)]"
          >
            <div className="h-3.5 w-full shrink-0 border-b-4 border-black bg-[#c97a16]" />
            <div className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-black/60 px-5 py-4">
              <h2
                id="contact-form-title"
                className="font-['Press_Start_2P',monospace] text-xs text-[#ffd24a] [text-shadow:2px_2px_0_#000] sm:text-sm"
              >
                Message Robostreaks Desk
              </h2>
              <button
                type="button"
                disabled={contactSending}
                onClick={() => setContactOpen(false)}
                aria-label="Close contact form"
                className="ww-btn ww-btn-red ww-btn-compact px-2.5 py-1 text-[11px]"
              >
                X
              </button>
            </div>

            <form
              data-lenis-prevent="true"
              onSubmit={handleContactSubmit}
              className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-5 font-['VT323',monospace] text-[22px]"
            >
              <div>
                <label htmlFor="contact-name" className="mb-1 block text-[#f1f1f1]">
                  Your Name <span className="text-red-400">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={contactForm.name}
                  onChange={(e) => {
                    setContactForm((p) => ({ ...p, name: e.target.value }));
                    if (contactErrors.name) setContactErrors((p) => ({ ...p, name: '' }));
                  }}
                  placeholder="Enter your name"
                  className={`block w-full border-[3px] bg-[#160e08] px-3 py-2 text-white outline-none shadow-[inset_3px_3px_0_#0a0502,inset_-3px_-3px_0_#523622] focus:outline-[3px] focus:outline-[#d98a1c] ${
                    contactErrors.name ? 'border-[#d23232]' : 'border-black'
                  }`}
                />
                {contactErrors.name && (
                  <p className="mt-1 text-[20px] text-[#ff7b7b]">! {contactErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-email" className="mb-1 block text-[#f1f1f1]">
                  Email Address <span className="text-red-400">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={contactForm.email}
                  onChange={(e) => {
                    setContactForm((p) => ({ ...p, email: e.target.value }));
                    if (contactErrors.email) setContactErrors((p) => ({ ...p, email: '' }));
                  }}
                  placeholder="you@example.com"
                  className={`block w-full border-[3px] bg-[#160e08] px-3 py-2 text-white outline-none shadow-[inset_3px_3px_0_#0a0502,inset_-3px_-3px_0_#523622] focus:outline-[3px] focus:outline-[#d98a1c] ${
                    contactErrors.email ? 'border-[#d23232]' : 'border-black'
                  }`}
                />
                {contactErrors.email && (
                  <p className="mt-1 text-[20px] text-[#ff7b7b]">! {contactErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-topic" className="mb-1 block text-[#f1f1f1]">
                  Topic / Event
                </label>
                <select
                  id="contact-topic"
                  value={contactForm.topic}
                  onChange={(e) => setContactForm((p) => ({ ...p, topic: e.target.value }))}
                  className="block w-full border-[3px] border-black bg-[#160e08] px-3 py-2 text-white outline-none shadow-[inset_3px_3px_0_#0a0502,inset_-3px_-3px_0_#523622] focus:outline-[3px] focus:outline-[#d98a1c]"
                >
                  <option value="General Fest Inquiry">General Fest Inquiry</option>
                  <option value="Robo Race">Robo Race</option>
                  <option value="Line Follower">Line Follower</option>
                  <option value="Robo Sumo">Robo Sumo</option>
                  <option value="The Innovation Challenge">The Innovation Challenge</option>
                  <option value="Registration & Payment">Registration &amp; Payment</option>
                  <option value="Sponsorship">Sponsorship</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="mb-1 block text-[#f1f1f1]">
                  Message <span className="text-red-400">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={contactForm.message}
                  onChange={(e) => {
                    setContactForm((p) => ({ ...p, message: e.target.value }));
                    if (contactErrors.message) setContactErrors((p) => ({ ...p, message: '' }));
                  }}
                  placeholder="How can we help your squad?"
                  className={`block w-full border-[3px] bg-[#160e08] px-3 py-2 text-white outline-none shadow-[inset_3px_3px_0_#0a0502,inset_-3px_-3px_0_#523622] focus:outline-[3px] focus:outline-[#d98a1c] ${
                    contactErrors.message ? 'border-[#d23232]' : 'border-black'
                  }`}
                />
                {contactErrors.message && (
                  <p className="mt-1 text-[20px] text-[#ff7b7b]">! {contactErrors.message}</p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={contactSending}
                  onClick={() => setContactOpen(false)}
                  className="ww-btn ww-btn-wood px-5 py-3 text-[12px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={contactSending}
                  className="ww-btn ww-btn-green px-6 py-3 text-[12px]"
                >
                  {contactSending ? 'Sending...' : 'Submit Inquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
