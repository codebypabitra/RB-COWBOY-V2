import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Camera, Check, Code2, Copy, MapPin as LucideMapPin, Rocket, Trophy } from 'lucide-react';
import { ASSETS } from '../lib/assets';
import { handleImgErrorRetry } from '../lib/assetLoader';
import { useToast } from './ToastProvider';

function InstagramPixelIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 448 512" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" />
    </svg>
  );
}

function LinkedInPixelIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 448 512" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z" />
    </svg>
  );
}

function HomeIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 576 512" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M575.8 255.5c0 18-15 32.1-32 32.1h-32l.7 160.2c0 2.7-.2 5.4-.5 8.1v16.1c0 22.1-17.9 40-40 40h-16c-1.1 0-2.2 0-3.3-.1-1.4.1-2.8.1-4.2.1L416 512h-24c-22.1 0-40-17.9-40-40V360c0-17.7-14.3-32-32-32h-64c-17.7 0-32 14.3-32 32v112c0 22.1-17.9 40-40 40h-24l-31.9 0c-1.5 0-3-.1-4.5-.2-1.2.1-2.4.2-3.6.2h-16c-22.1 0-40-17.9-40-40V360c0-.9 0-1.9.1-2.8v-69.7H32c-18 0-32-14-32-32.1 0-9 3-17 10-24L266.4 8c7-7 15-8 22-8s15 2 21 7l255.4 224.5c8 7 12 15 11 24z" />
    </svg>
  );
}

function MailIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4 0-26.5-21.5-48-48-48H48zM0 176v208c0 35.3 28.7 64 64 64h384c35.3 0 64-28.7 64-64V176L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z" />
    </svg>
  );
}

function QuestionIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM169.8 165.3c7.9-22.3 29.1-37.3 52.8-37.3h58.3c34.9 0 63.1 28.3 63.1 63.1 0 22.6-12.1 43.5-31.7 54.8L280 264.4c-.2 13-10.9 23.6-24 23.6-13.3 0-24-10.7-24-24v-13.5c0-8.6 4.6-16.5 12.1-20.8l44.3-25.4c4.7-2.7 7.6-7.7 7.6-13.1 0-8.4-6.8-15.1-15.1-15.1h-58.3c-3.4 0-6.4 2.1-7.5 5.3l-.4 1.2c-4.4 12.5-18.2 19-30.6 14.6s-19-18.2-14.6-30.6l.4-1.2zM224 352a32 32 0 1 1 64 0 32 32 0 1 1-64 0z" />
    </svg>
  );
}

const VENUE = {
  name: 'Parala Maharaja Engineering College (PMEC)',
  street: 'Sitalapalli Road, Ganjam Dist.',
  cityPin: 'Berhampur – 761003, Odisha, India',
  landmark: 'Main Robotics Arena · Near Tata Steel SEZ Road',
  hours: 'Fest Check-in & Pit Desk: 8:30 AM onwards',
  fullAddress:
    'Parala Maharaja Engineering College (PMEC), Sitalapalli Road, Berhampur - 761003, Odisha, India',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Parala+Maharaja+Engineering+College+Berhampur+Odisha',
};

const SOCIALS = [
  {
    label: 'INSTAGRAM',
    href: 'https://www.instagram.com/pmec_robotics/',
    aria: 'PMEC Robotics Club on Instagram (opens in a new tab)',
    external: true,
    Icon: InstagramPixelIcon,
  },
  {
    label: 'LINKEDIN',
    href: 'https://www.linkedin.com/school/parala-maharaja-engineering-college/',
    aria: 'PMEC Berhampur on LinkedIn (opens in a new tab)',
    external: true,
    Icon: LinkedInPixelIcon,
  },
  {
    label: 'EMAIL',
    href: 'mailto:robomania@pmec.ac.in',
    aria: 'Email ROBOMANIA 2K27 at robomania@pmec.ac.in',
    external: false,
    Icon: MailIcon,
  },
];

const QUICK_LINKS = [
  { label: 'HOME', to: '/', Icon: HomeIcon },
  { label: 'EVENTS', to: '/events', Icon: Trophy },
  { label: 'GALLERY', to: '/gallery', Icon: Camera },
  { label: 'REGISTER', to: '/register', Icon: Rocket },
  { label: 'FAQ', to: '/faq', Icon: QuestionIcon },
  { label: 'CONTACT', to: '/contact', Icon: MailIcon },
  { label: 'WEBDEV', to: '/team', Icon: Code2 },
];

const PX_FONT = "font-['Press_Start_2P',monospace]";
const BODY_FONT = "font-['VT323','Courier_New',monospace]";
const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#F2C14E]';

const px = (n: number) => `calc(var(--p) * ${n})`;
const PLANK_COLOR = '#B98B53';
const SEAM_DARK = 'rgba(70, 42, 16, 0.55)';
const BAND_DARK = 'rgba(60, 36, 14, 0.62)';
const EDGE_HI = 'rgba(255, 236, 190, 0.34)';
const EDGE_LO = 'rgba(50, 28, 10, 0.45)';
const PIXEL_GRAIN =
  'repeating-conic-gradient(rgba(255,255,255,0.07) 0% 25%, rgba(0,0,0,0.06) 0% 50%)';
const vSeam = (pos: number) =>
  `linear-gradient(90deg, transparent ${px(pos)}, ${SEAM_DARK} ${px(pos)}, ${SEAM_DARK} ${px(
    pos + 1
  )}, transparent ${px(pos + 1)})`;

const PLANK_STRIP_STYLE: React.CSSProperties = {
  backgroundColor: PLANK_COLOR,
  backgroundImage: [
    `linear-gradient(${EDGE_HI}, ${EDGE_HI})`,
    `linear-gradient(${EDGE_LO}, ${EDGE_LO})`,
    `linear-gradient(180deg, transparent ${px(5)}, ${BAND_DARK} ${px(5)})`,
    vSeam(11),
    vSeam(21),
    vSeam(15),
    PIXEL_GRAIN,
  ].join(', '),
  backgroundSize: [
    `100% ${px(1)}`,
    `100% ${px(1)}`,
    `100% ${px(6)}`,
    `${px(30)} ${px(5)}`,
    `${px(26)} ${px(5)}`,
    `${px(34)} ${px(5)}`,
    `${px(2)} ${px(2)}`,
  ].join(', '),
  backgroundPosition: [
    '0 0',
    '0 100%',
    '0 0',
    '0 0',
    `0 ${px(6)}`,
    `0 ${px(12)}`,
    '0 0',
  ].join(', '),
  backgroundRepeat: [
    'no-repeat',
    'no-repeat',
    'repeat-y',
    'repeat-x',
    'repeat-x',
    'repeat-x',
    'repeat',
  ].join(', '),
  imageRendering: 'pixelated',
  boxShadow: `0 ${px(1)} 0 rgba(0, 0, 0, 0.5)`,
};

const TOP_TABS: Array<[number, number]> = [
  [1.5, 4.5],
  [9, 3.2],
  [15.5, 5.6],
  [24, 3.8],
  [31, 5],
  [40, 3.4],
  [47.5, 6],
  [57, 3.6],
  [63, 5.2],
  [72, 3.4],
  [79.5, 5.8],
  [88, 3.6],
  [94, 4.6],
];

const HANG_TABS: Array<[number, number]> = [
  [3.5, 3.4],
  [11, 2.8],
  [19.5, 4.2],
  [27, 3],
  [35.5, 3.8],
  [44, 2.8],
  [52, 4.4],
  [60.5, 3],
  [68, 3.8],
  [76, 2.8],
  [83, 4.2],
  [91, 3.2],
];

const TAB_STYLE: React.CSSProperties = {
  backgroundColor: PLANK_COLOR,
  backgroundImage: [
    `linear-gradient(${EDGE_HI}, ${EDGE_HI})`,
    `linear-gradient(${EDGE_LO}, ${EDGE_LO})`,
    vSeam(4),
    PIXEL_GRAIN,
  ].join(', '),
  backgroundSize: [`100% ${px(1)}`, `100% ${px(1)}`, `${px(14)} 100%`, `${px(2)} ${px(2)}`].join(', '),
  backgroundPosition: '0 0, 0 100%, 0 0, 0 0',
  backgroundRepeat: 'no-repeat, no-repeat, repeat-x, repeat',
  imageRendering: 'pixelated',
  minWidth: px(6),
  height: px(3),
};

function PlankOverhang() {
  return (
    <div aria-hidden="true" className="relative z-10 w-full" style={{ height: px(20) }}>
      {TOP_TABS.map(([left, width]) => (
        <span
          key={`top-${left}`}
          className="absolute top-0"
          style={{ ...TAB_STYLE, left: `${left}%`, width: `${width}%` }}
        />
      ))}
      <div
        className="absolute inset-x-0"
        style={{ ...PLANK_STRIP_STYLE, top: px(3), height: px(17) }}
      />
      {HANG_TABS.map(([left, width]) => (
        <span
          key={`hang-${left}`}
          className="absolute"
          style={{
            ...TAB_STYLE,
            left: `${left}%`,
            width: `${width}%`,
            top: px(20),
            boxShadow: `0 ${px(1)} 0 rgba(0, 0, 0, 0.45)`,
          }}
        />
      ))}
    </div>
  );
}

const BEDROCK_BG: React.CSSProperties = {
  backgroundColor: '#1c120b',
  backgroundImage: `linear-gradient(rgba(22, 13, 7, 0.62), rgba(14, 8, 4, 0.78)), url(${ASSETS.footerBedrock})`,
  backgroundRepeat: 'repeat',
  backgroundSize: 'auto, 96px 96px',
  imageRendering: 'pixelated',
};

const PIN_GRID = ['.DDDD.', 'DGGGGD', 'DGDDGD', 'DGGGGD', '.DGGD.', '..DD..'];
const PIN_COLORS: Record<string, string> = {
  D: 'bg-[#151A17]',
  G: 'bg-[#F2C14E]',
};

function MapPin() {
  return (
    <span aria-hidden="true" className="grid grid-cols-6">
      {PIN_GRID.flatMap((row, r) =>
        [...row].map((cell, c) => (
          <span key={`${r}-${c}`} className={`h-1 w-1 sm:h-[5px] sm:w-[5px] ${PIN_COLORS[cell] ?? ''}`} />
        ))
      )}
    </span>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3
      className={`${PX_FONT} flex items-center gap-2 text-[10px] leading-relaxed text-[#F2C14E] [text-shadow:2px_2px_0_#151A17]`}
    >
      <span aria-hidden="true" className="inline-block h-2 w-2 shrink-0 bg-[#c97a16]" />
      {children}
    </h3>
  );
}

function PixelButtonLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`ww-btn ww-btn-green ww-btn-compact self-start px-3.5 py-2 text-[11px] leading-snug tracking-[0.07em] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${FOCUS_RING}`}
    >
      {children}
    </a>
  );
}

function FindUsSection() {
  const [imgErr, setImgErr] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const { toast } = useToast();

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(VENUE.fullAddress);
      setCopiedAddr(true);
      toast.success('PMEC Berhampur campus address copied to clipboard.', 'ADDRESS COPIED');
      setTimeout(() => setCopiedAddr(false), 2200);
    } catch {
      toast.error('Could not copy automatically. Use Open Maps for directions.', 'COPY FAILED');
    }
  };

  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <SectionHeading>VENUE &amp; ADDRESS</SectionHeading>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
        <div className="relative w-full max-w-[9rem] shrink-0 border-4 border-[#160d07] bg-[#160e08] shadow-[3px_3px_0_0_#140b06,0_0_0_2px_#5A3B1E] sm:w-40 md:w-44">
          {imgErr ? (
            <div
              role="img"
              aria-label="Minecraft map of the venue; image not available"
              className={`${PX_FONT} flex aspect-square items-center justify-center p-2 text-center text-[8px] leading-relaxed text-[#C5C9BE]`}
            >
              MAP IMAGE NOT FOUND
            </div>
          ) : (
            <img
              src={ASSETS.footerMap}
              alt="Minecraft-style map showing the PMEC campus in Berhampur"
              loading="eager"
              decoding="async"
              draggable={false}
              onError={(e) => handleImgErrorRetry(e, 3, () => setImgErr(true))}
              className="block h-auto w-full select-none [image-rendering:pixelated]"
            />
          )}
          <a
            href={VENUE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open the venue location in Google Maps (opens in a new tab)"
            title="Open in Google Maps"
            className={`absolute left-[58%] top-[44%] -translate-x-1/2 -translate-y-full transition-transform hover:-translate-y-[130%] motion-reduce:transition-none motion-reduce:hover:-translate-y-full ${FOCUS_RING}`}
          >
            <MapPin />
          </a>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
          <div className="border-2 border-[#160d07] bg-[#2b1c12]/90 p-3 shadow-[inset_2px_2px_0_rgba(255,220,165,0.1),3px_3px_0_#140b06]">
            <p className={`${PX_FONT} break-words text-[9px] leading-[1.7] text-[#F5F2E8]`}>
              {VENUE.name}
            </p>
            <address className={`${BODY_FONT} mt-1.5 flex flex-col gap-0.5 text-[19px] not-italic leading-tight text-[#d8ddd3]`}>
              <span className="inline-flex items-start gap-1.5">
                <LucideMapPin className="mt-1 h-3.5 w-3.5 shrink-0 text-[#55ff55]" aria-hidden="true" />
                <span>
                  {VENUE.street}, {VENUE.cityPin}
                </span>
              </span>
              <span className="pl-5 text-[17px] text-[#ffd54f]">{VENUE.landmark}</span>
              <span className="inline-flex items-center gap-1.5 pt-0.5 text-[17px] text-[#A8E063]">
                <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{VENUE.hours}</span>
              </span>
            </address>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <PixelButtonLink href={VENUE.mapsUrl}>OPEN MAPS</PixelButtonLink>
            <button
              type="button"
              onClick={handleCopyAddress}
              className={`ww-btn ww-btn-wood ww-btn-compact px-3.5 py-2 text-[11px] leading-snug tracking-[0.07em] ${FOCUS_RING}`}
            >
              {copiedAddr ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#c7f284]" aria-hidden="true" />
                  <span className="text-[#c7f284]">COPIED!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>COPY ADDRESS</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ConnectSection() {
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <SectionHeading>CONNECT WITH US</SectionHeading>
      <p className={`${BODY_FONT} max-w-xs text-[19px] leading-snug text-[#d4d8ce]`}>
        Follow PMEC Robotics Club (Robostreaks) for live brackets, arena updates, and squad alerts.
      </p>
      <a
        href="mailto:robomania@pmec.ac.in"
        className={`${BODY_FONT} inline-flex self-start items-center gap-2 border-b border-dashed border-[#A8E063]/60 pb-0.5 text-[18px] text-[#A8E063] transition-colors hover:border-[#F2C14E] hover:text-[#F2C14E] ${FOCUS_RING}`}
      >
        <MailIcon className="h-3.5 w-3.5 shrink-0" />
        <span>robomania@pmec.ac.in</span>
      </a>
      <ul className="flex flex-wrap gap-x-5 gap-y-3 pt-1">
        {SOCIALS.map(({ label, href, aria, external, Icon }) => (
          <li key={label}>
            <a
              href={href}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              aria-label={aria}
              className={`group flex flex-col items-center gap-2 ${FOCUS_RING}`}
            >
              <span className="flex h-11 w-11 items-center justify-center border-4 border-[#160d07] bg-[#382417] text-[#F5F2E8] shadow-[inset_2px_2px_0_0_#593a24,inset_-2px_-2px_0_0_#140b06,3px_3px_0_0_#140b06] transition-[transform,border-color,color,box-shadow] group-hover:-translate-y-1 group-hover:border-[#c97a16] group-hover:text-[#F2C14E] group-hover:shadow-[inset_2px_2px_0_0_#593a24,inset_-2px_-2px_0_0_#140b06,4px_5px_0_0_#140b06] group-focus-visible:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                <Icon className="h-5 w-5" />
              </span>
              <span className={`${PX_FONT} text-[7px] leading-none text-[#C5C9BE] transition-colors group-hover:text-[#F2C14E]`}>
                {label}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function QuickLinksSection() {
  return (
    <nav aria-label="Footer quick links" className="flex flex-col gap-3">
      <SectionHeading>QUICK LINKS</SectionHeading>
      <ul className="grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-1">
        {QUICK_LINKS.map(({ label, to, Icon }) => (
          <li key={label}>
            <Link
              to={to}
              className={`group inline-flex items-center gap-3 ${PX_FONT} text-[9px] leading-none text-[#F5F2E8] transition-colors hover:text-[#F2C14E] motion-reduce:transition-none ${FOCUS_RING}`}
            >
              <span className="flex h-6 w-6 items-center justify-center border-2 border-[#160d07] bg-[#382417] text-[#F2C14E] shadow-[inset_1px_1px_0_0_#593a24,2px_2px_0_0_#140b06] transition-[transform,border-color,color] group-hover:-translate-y-0.5 group-hover:border-[#F2C14E] group-hover:text-[#F2C14E] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                <Icon className="h-3 w-3" />
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      aria-label="Site footer"
      className="relative z-40 w-full [--p:3px] sm:[--p:4px]"
      style={{ background: 'transparent', marginTop: px(-3) }}
    >
      <PlankOverhang />
      <div style={BEDROCK_BG}>
        <div className="mx-auto flex w-full max-w-6xl flex-col px-3 pb-3 pt-6 sm:px-6 sm:pb-4 sm:pt-6 lg:px-8">
          <div className="flex flex-col items-center gap-1.5 text-center sm:gap-2">
            <p
              className={`${PX_FONT} text-[8px] leading-relaxed tracking-wider text-[#A8E063] [text-shadow:2px_2px_0_#0C100D] sm:text-[10px]`}
            >
              BUILD YOUR NEXT ADVENTURE
            </p>
            <h2
              className={`${PX_FONT} text-base leading-[1.6] text-[#FFD966] [text-shadow:3px_3px_0_#5A3B1E] min-[400px]:text-xl sm:text-2xl md:text-3xl`}
            >
              JOIN THE COMMUNITY
            </h2>
            <p
              className={`${PX_FONT} max-w-xl text-[8px] leading-[1.9] text-white [text-shadow:2px_2px_0_#0C100D] sm:text-[10px]`}
            >
              BUILD. COLLABORATE. CREATE SOMETHING LEGENDARY.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-5 md:mt-6 md:grid-cols-2 md:gap-y-6 lg:grid-cols-[1.4fr_1fr_0.7fr]">
            <div className="md:col-span-2 lg:col-span-1">
              <FindUsSection />
            </div>
            <div className="grid grid-cols-2 items-start gap-x-4 md:contents">
              <ConnectSection />
              <QuickLinksSection />
            </div>
          </div>

          <div className="mt-4 flex flex-col items-center justify-between gap-2 border-t-2 border-white/10 pt-3 text-center sm:mt-6 sm:flex-row sm:text-left">
            <p className={`${PX_FONT} text-[7px] leading-relaxed text-[#C5C9BE] sm:text-[8px]`}>
              © {year} ROBOMANIA 2K27 · PMEC ROBOTICS. ALL RIGHTS RESERVED.
            </p>
            <div className="flex items-center gap-4">
              <Link
                to="/team"
                className={`${PX_FONT} text-[7px] leading-relaxed text-[#55FFFF] transition-colors hover:text-[#F2C14E] sm:text-[8px] ${FOCUS_RING}`}
              >
                WEBDEV TEAM
              </Link>
              <Link
                to="/admin"
                className={`${PX_FONT} text-[7px] leading-relaxed text-[#C5C9BE] transition-colors hover:text-[#F2C14E] sm:text-[8px] ${FOCUS_RING}`}
              >
                ADMIN
              </Link>
              <p className={`${PX_FONT} text-[7px] leading-relaxed text-[#A8E063] sm:text-[8px]`}>
                PRESENTED BY ROBOSTREAKS · PMEC
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
