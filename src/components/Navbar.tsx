import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ASSETS } from '../lib/assets';
import { getLenisInstance } from './LenisScroll';

const MotionLink = motion.create(Link);
const SIGN_IMAGES = [ASSETS.navSignChainA, ASSETS.navSignChainB];

interface NavItem {
  label: string;
  to: string;
  section?: string;
}

const LEFT_NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/', section: 'home' },
  { label: 'Schedule', to: '/', section: 'schedule' },
  { label: 'Sponsors', to: '/sponsors' },
];

const RIGHT_NAV_ITEMS: NavItem[] = [
  { label: 'Events', to: '/events' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' },
];

const ALL_NAV_ITEMS = [...LEFT_NAV_ITEMS, ...RIGHT_NAV_ITEMS];
const HIDE_THRESHOLD = 110;
let hasAnimatedIntro = false;

function scrollToSection(id: string): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  const lenis = getLenisInstance();
  if (lenis?.scrollTo) {
    lenis.scrollTo(el);
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  return true;
}

interface HangingSignProps {
  to?: string;
  index: number;
  children: React.ReactNode;
  square?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  label?: string;
  expanded?: boolean;
  skipIntro?: boolean;
}

function HangingSign({
  to,
  index,
  children,
  square = false,
  onClick,
  label,
  expanded,
  skipIntro,
}: HangingSignProps) {
  const imgSrc = SIGN_IMAGES[index % SIGN_IMAGES.length];

  const innerContent = (
    <div
      className={`relative aspect-[1.406] transition-[filter] duration-150 sm:group-hover:brightness-125 sm:group-hover:drop-shadow-[0_6px_0_rgba(0,0,0,0.35)] ${
        square ? 'w-[5rem] sm:w-[4.5rem]' : 'w-[clamp(4.2rem,9.8vw,8.4rem)]'
      }`}
    >
      <img
        src={imgSrc}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-fill"
      />
      <span
        className={`absolute inset-x-[8%] flex items-center justify-center text-center font-['Press_Start_2P',monospace] text-[7px] uppercase leading-tight tracking-[0.5px] text-black [text-shadow:1px_1px_0_rgba(255,255,255,0.3)] sm:text-[10px] ${
          square
            ? 'top-[58%] bottom-[6%]'
            : 'top-[61%] bottom-[8%] sm:group-hover:animate-[sign-bob_0.5s_ease-in-out_infinite]'
        }`}
      >
        {children}
      </span>
    </div>
  );

  return (
    <motion.div
      className="pointer-events-auto"
      initial={skipIntro ? false : { y: -180, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 80, damping: 9, delay: 0.12 * index }}
    >
      {to ? (
        <MotionLink
          to={to}
          onClick={onClick}
          className="group block cursor-pointer"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 600, damping: 14 }}
        >
          {innerContent}
        </MotionLink>
      ) : (
        <motion.button
          type="button"
          onClick={onClick}
          aria-label={label}
          aria-expanded={expanded}
          className="group block cursor-pointer"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 600, damping: 14 }}
        >
          {innerContent}
        </motion.button>
      )}
    </motion.div>
  );
}

function HamburgerBars({ open }: { open: boolean }) {
  return (
    <span className="relative block h-4 w-5 shrink-0">
      <motion.span
        className="absolute left-0 top-0 block h-1 w-5 bg-[#2a1808] shadow-[inset_1px_1px_0_rgba(255,255,255,0.3)]"
        animate={open ? { y: 6, rotate: 45 } : { y: 0, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      />
      <motion.span
        className="absolute left-0 top-[6px] block h-1 w-5 bg-[#2a1808] shadow-[inset_1px_1px_0_rgba(255,255,255,0.3)]"
        animate={open ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
        transition={{ duration: 0.15 }}
      />
      <motion.span
        className="absolute left-0 top-[12px] block h-1 w-5 bg-[#2a1808] shadow-[inset_1px_1px_0_rgba(255,255,255,0.3)]"
        animate={open ? { y: -6, rotate: -45 } : { y: 0, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      />
    </span>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { pathname } = location;
  const navigate = useNavigate();
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [hovered, setHovered] = useState(false);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [skipIntro] = useState(() => hasAnimatedIntro);

  useEffect(() => {
    hasAnimatedIntro = true;
  }, []);

  useEffect(() => {
    const navState = location.state as { scrollTo?: string } | null;
    const targetSection = navState?.scrollTo;
    if (!targetSection) return;

    let cancelled = false;
    let rafId = 0;
    let attempts = 0;

    const tryScroll = () => {
      if (cancelled) return;
      const el = document.getElementById(targetSection);
      if (el) {
        if (attempts++ < 5) {
          rafId = requestAnimationFrame(tryScroll);
        } else {
          const lenis = getLenisInstance();
          if (lenis?.scrollTo) {
            lenis.resize();
            lenis.scrollTo(el, { duration: 1.2, force: true });
          } else {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          navigate(location.pathname, { replace: true, state: null });
        }
      } else if (attempts++ < 180) {
        rafId = requestAnimationFrame(tryScroll);
      }
    };

    rafId = requestAnimationFrame(tryScroll);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [location.key, location.state, location.pathname, navigate]);

  const handleNavClick = (e: React.MouseEvent, item: NavItem) => {
    if (item.section) {
      e.preventDefault();
      if (pathname === item.to || (item.to === '/' && pathname === '/home')) {
        scrollToSection(item.section);
      } else {
        navigate(item.to, { state: { scrollTo: item.section } });
      }
    }
  };

  useEffect(() => {
    setHiddenOnScroll(false);
    const infoEl = document.getElementById('info');
    if (!infoEl) return;

    let rafId = 0;
    const check = () => {
      rafId = 0;
      setHiddenOnScroll(infoEl.getBoundingClientRect().top <= HIDE_THRESHOLD);
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(check);
    };

    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  useEffect(() => () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
  }, []);

  const handleMouseEnter = () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setHovered(true);
  };

  const handleMouseLeave = () => {
    leaveTimer.current = setTimeout(() => setHovered(false), 200);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const isVisible = !hiddenOnScroll || hovered;

  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-50 hidden md:block"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleMouseEnter}
        onBlur={handleMouseLeave}
      >
        <div className="pointer-events-auto absolute inset-x-0 top-0 h-20" />
        <motion.nav
          className="pointer-events-none flex items-start justify-center gap-1 sm:gap-2 lg:gap-4"
          animate={{ y: isVisible ? 0 : '-120%' }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        >
          {LEFT_NAV_ITEMS.map((item, idx) => (
            <HangingSign
              key={item.label}
              to={item.to}
              index={idx}
              skipIntro={skipIntro}
              onClick={(e) => handleNavClick(e, item)}
            >
              {item.label}
            </HangingSign>
          ))}
          {RIGHT_NAV_ITEMS.map((item, idx) => (
            <HangingSign
              key={item.label}
              to={item.to}
              index={idx + LEFT_NAV_ITEMS.length}
              skipIntro={skipIntro}
              onClick={(e) => handleNavClick(e, item)}
            >
              {item.label}
            </HangingSign>
          ))}
        </motion.nav>
      </div>

      <nav className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-start justify-between px-3 md:hidden">
        <HangingSign to="/" index={0} square skipIntro={skipIntro}>
          <p className="text-[9px] mt-[2px]">PMEC ROBO</p>
        </HangingSign>
        <HangingSign
          index={1}
          square
          skipIntro={skipIntro}
          onClick={() => setMenuOpen((prev) => !prev)}
          label={menuOpen ? 'Close menu' : 'Open menu'}
          expanded={menuOpen}
        >
          <HamburgerBars open={menuOpen} />
        </HangingSign>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              key="backdrop"
              className="fixed inset-0 z-40 bg-black/50 sm:hidden backdrop-blur-[3px] overflow-hidden touch-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              key="panel"
              className="fixed right-3 top-[78px] z-50 w-[min(14rem,calc(100vw-1.5rem))] sm:hidden"
              style={{ transformOrigin: '100% 0%' }}
              initial={{ opacity: 0, y: -24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -24, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 220, damping: 16 }}
            >
              <div className="relative p-5">
                <img
                  src={ASSETS.navPlankDrawer}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-fill"
                />
                <div className="relative z-10">
                  <p className="mb-3 mt-1 text-center font-['Press_Start_2P',monospace] text-[9px] uppercase leading-none tracking-[0.5px] text-[#2a1808] [text-shadow:2px_2px_0_rgba(255,255,255,0.2)]">
                    Menu
                  </p>
                  <div className="flex flex-col gap-3">
                    {ALL_NAV_ITEMS.map((item, idx) => (
                      <MotionLink
                        key={item.label}
                        to={item.to}
                        onClick={(e) => {
                          setMenuOpen(false);
                          handleNavClick(e, item);
                        }}
                        className="block w-full cursor-pointer border-4 border-black bg-[#8c5628] px-4 py-3 text-center font-['Press_Start_2P',monospace] text-[10px] uppercase leading-snug text-white [text-shadow:2px_2px_0_rgba(0,0,0,0.55)] shadow-[inset_4px_4px_0_rgba(255,255,255,0.38),inset_-4px_-4px_0_rgba(0,0,0,0.38),0_4px_0_rgba(0,0,0,0.4)] transition-[filter] duration-150 ease-in-out hover:brightness-[1.2] active:brightness-[1.2]"
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + idx * 0.06, duration: 0.3 }}
                        whileTap={{ scale: 0.96 }}
                      >
                        {item.label}
                      </MotionLink>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
