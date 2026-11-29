import React, { useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ASSETS } from '../lib/assets';
import { handleImgErrorRetry } from '../lib/assetLoader';

const EVENT_NAME = 'ROBOMANIA 2K27';
const SPONSOR_EMAIL = 'robomania@pmec.ac.in';
const BROCHURE_PDF = ASSETS.brochurePdf;

const SPONSORS = [
  {
    id: 'tech',
    name: 'PMEC Robotics & Technology Partner',
    logo: ASSETS.beestackLogoPng,
    frame: ASSETS.sponsorsTechFrame,
    slot: '21% 12% 10%',
    bg: '#fff',
    pad: '6% 8%',
  },
];

const FRAME_DIM = {
  W: 1254,
  X: 172,
  CONTENT_BOTTOM: 120,
  MAX: 1600,
};

const NAV_CLEARANCE = 'clamp(62px, 11vw, 170px)';

const SPONSORS_CSS = `
.sp-root{--edge:clamp(4px,1vw,14px);--u:calc(min(100vw - 2 * var(--edge),${FRAME_DIM.MAX}px) / ${FRAME_DIM.W});position:relative;overflow:hidden;width:100%;min-height:100vh;min-height:100svh;display:flex;flex-direction:column;background:#050b12;color:#f4f1ea}
.sp-root *{box-sizing:border-box}
.sp-root .sp-nav{position:absolute;top:0;left:0;right:0;z-index:100}
.sp-root .sp-foot{position:relative;z-index:100}
.sp-root .sp-layers{position:absolute;top:0;left:0;right:0;overflow:hidden;pointer-events:none}
.sp-root .sp-bg{position:absolute;inset:0;width:100%;height:100%;background-size:cover;background-position:center top;background-repeat:no-repeat;will-change:transform;backface-visibility:hidden}
.sp-root .sp-page{position:relative;flex:1 0 auto;display:flex;justify-content:center;padding:0 var(--edge) 0}
.sp-root .sp-stage{position:relative;width:100%;max-width:${FRAME_DIM.MAX}px;display:flex;flex-direction:column;gap:calc(6 * var(--u));padding:calc(${NAV_CLEARANCE} + clamp(16px,2.5vw,36px)) calc(${FRAME_DIM.X} * var(--u)) calc(${FRAME_DIM.CONTENT_BOTTOM} * var(--u))}
.sp-root .sp-grid{position:relative;z-index:3;display:grid;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr));gap:calc(6 * var(--u))}
.sp-root .sp-grid.sp-n1{width:62%;align-self:center}
.sp-root .sp-n1{--cols:1}
.sp-root .sp-n2{--cols:2}
.sp-root .sp-n3{--cols:3}
.sp-root .sp-n4{--cols:2}
.sp-root .sp-card{position:relative;aspect-ratio:1/1;animation:sp-pop .7s cubic-bezier(.34,1.56,.64,1) both;transition:transform .18s cubic-bezier(.34,1.56,.64,1), filter .18s ease;transform-origin:center center;will-change:transform;animation-play-state:var(--anim-play, running);cursor:pointer}
.sp-root .sp-card:nth-child(2){animation-delay:.12s}
.sp-root .sp-card:nth-child(3){animation-delay:.24s}
.sp-root .sp-card:hover,.sp-root .sp-card:focus-within{transform:scale(1.15);filter:brightness(1.15) drop-shadow(0 0 22px rgb(255, 255, 255));z-index:10}
.sp-root .sp-card:active{transform:scale(1.08)}
.sp-root .sp-slot{position:absolute;inset:13%;display:flex;align-items:center;justify-content:center;overflow:hidden;z-index:1;box-shadow:inset 0 2px 6px rgba(0,0,0,.45), inset 0 -1px 3px rgba(255,255,255,.08), inset 0 0 0 1px rgba(80,200,220,.12)}
.sp-root .sp-slot img{width:100%;height:100%;object-fit:contain;display:block}
.sp-root .sp-card>img{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;user-select:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.4)) drop-shadow(0 0 2px rgba(120,220,235,.18));transition:filter .25s ease}
.sp-root .sp-card:hover>img{filter:drop-shadow(0 10px 16px rgba(0,0,0,.5)) drop-shadow(0 0 4px rgba(120,220,235,.3))}
.sp-root .sp-slot::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.5) 44%,rgba(255,255,255,.95) 50%,rgba(255,255,255,.5) 56%,transparent 65%);background-size:250% 100%;background-repeat:no-repeat;background-position:150% 0;animation:sp-shimmer 2.8s ease-in-out infinite;animation-play-state:var(--anim-play, running)}
.sp-root .sp-card::before{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;background:linear-gradient(115deg,transparent 30%,rgba(210,240,250,.22) 42%,rgba(255,255,255,.55) 50%,rgba(210,240,250,.22) 58%,transparent 70%);background-size:300% 100%;background-repeat:no-repeat;background-position:160% 0;animation:sp-sweep 5.5s ease-in-out infinite;will-change:background-position;animation-play-state:var(--anim-play, running);-webkit-mask-image:var(--frame-mask);mask-image:var(--frame-mask);-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
.sp-root .sp-card:nth-child(2)::before{animation-delay:.9s}
.sp-root .sp-card:nth-child(3)::before{animation-delay:1.8s}
.sp-root .sp-card:nth-child(4)::before{animation-delay:2.7s}
@keyframes sp-shimmer{0%{background-position:150% 0}60%,100%{background-position:-50% 0}}
@keyframes sp-sweep{0%,15%{background-position:160% 0}55%{background-position:-60% 0}100%{background-position:-60% 0}}
@keyframes sp-pop{from{transform:scale(.4);opacity:.2}to{transform:none;opacity:1}}
.sp-root .sp-board{position:relative;z-index:3;width:72%;align-self:center;container-type:inline-size}
.sp-root .sp-board>img{display:block;width:100%;height:auto;filter:drop-shadow(0 8px 18px rgba(0,0,0,.55));user-select:none}
.sp-root .sp-board-inner{position:absolute;top:17%;bottom:19%;left:20.5%;right:20.5%;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;padding:2% 3%}
.sp-root .sp-board-title{margin:0;font-family:'Press Start 2P',monospace;font-size:clamp(7.5px,2.45cqw,24px);line-height:1.55;color:#140e08;text-align:center;text-shadow:0 2px 0 rgba(255,245,214,.65);word-break:break-word}
.sp-root .sp-btns{width:100%;display:flex;justify-content:center;align-items:center;gap:6%}
.sp-root .sp-btns a{display:block;width:47%;transition:transform .2s}
.sp-root .sp-btns a img{display:block;width:100%;height:auto}
.sp-root .sp-btns a:hover{transform:scale(1.05)}
.sp-root .sp-btns a:active{transform:scale(.96)}
.sp-root .sp-btns a:focus-visible{outline:3px solid #fff;outline-offset:3px}
@media(max-width:640px),(max-width:1023px) and (orientation:portrait){
  .sp-root .sp-grid,.sp-root .sp-grid.sp-n1{grid-template-columns:minmax(0,1fr);gap:calc(18 * var(--u));width:100%}
  .sp-root .sp-board{width:106%}
  .sp-root .sp-board-title{font-size:clamp(6.5px,2.65cqw,16px);line-height:1.45}
}
@media(prefers-reduced-motion:reduce){
  .sp-root .sp-card{animation:none}
  .sp-root .sp-slot::after,.sp-root .sp-card::before{display:none}
  .sp-root .sp-card:hover,.sp-root .sp-card:focus-within{transform:none;filter:none}
}
`;

export default function Sponsors() {
  const rootRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const bg = bgRef.current;
    const foot = footRef.current;
    if (!root || !bg || !foot) return;

    const sync = () => {
      const vh = window.innerHeight;
      const contentH = root.offsetHeight - foot.offsetHeight;
      bg.style.height = `${Math.max(vh, contentH)}px`;
      if (bg.parentElement) bg.parentElement.style.height = `${contentH}px`;
    };

    let rafId = 0;
    const queueSync = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          sync();
        });
      }
    };

    sync();
    const onLoad = () => queueSync();
    window.addEventListener('load', onLoad);
    const ro = new ResizeObserver(queueSync);
    ro.observe(root);
    ro.observe(foot);
    window.addEventListener('resize', queueSync);
    window.addEventListener('orientationchange', queueSync);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('resize', queueSync);
      window.removeEventListener('orientationchange', queueSync);
    };
  }, []);

  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>('.sp-card');
    if (!cards.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          (entry.target as HTMLElement).style.setProperty('--anim-play', entry.isIntersecting ? 'running' : 'paused');
        });
      },
      { rootMargin: '200px' }
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <div className="sp-root" ref={rootRef}>
      <style>{SPONSORS_CSS}</style>
      <div className="sp-nav">
        <Navbar />
      </div>
      <div className="sp-layers" aria-hidden="true">
        <div className="sp-bg" ref={bgRef} style={{ backgroundImage: `url(${ASSETS.sponsorsBg})` }} />
      </div>

      <div className="sp-page">
        <div className="sp-stage">
          <div className={`sp-grid sp-n${SPONSORS.length}`} id="sponsors">
            {SPONSORS.map((sp) => (
              <div
                key={sp.id}
                className="sp-card"
                id={`sponsor-${sp.id}`}
                style={{ '--frame-mask': `url(${sp.frame})` } as React.CSSProperties}
              >
                <div className="sp-slot" style={{ inset: sp.slot, background: sp.bg, padding: sp.pad }}>
                  <img src={sp.logo} alt={sp.name} loading="eager" decoding="async" onError={(e) => handleImgErrorRetry(e)} />
                </div>
                <img src={sp.frame} alt="" aria-hidden="true" loading="eager" decoding="async" onError={(e) => handleImgErrorRetry(e)} draggable={false} />
              </div>
            ))}
          </div>
          <div className="sp-board">
            <img src={ASSETS.sponsorsBoard} alt="" aria-hidden="true" loading="eager" decoding="async" onError={(e) => handleImgErrorRetry(e)} draggable={false} />
            <div className="sp-board-inner">
              <p className="sp-board-title">
                LIGHT UP {EVENT_NAME} TOGETHER WITH US.
              </p>
              <div className="sp-btns">
                <a
                  href={`mailto:${SPONSOR_EMAIL}?subject=${encodeURIComponent(`${EVENT_NAME} sponsorship`)}`}
                  aria-label={`Sponsor us: email ${SPONSOR_EMAIL}`}
                >
                  <img src={ASSETS.sponsorBtn} alt="Sponsor us" loading="eager" decoding="async" onError={(e) => handleImgErrorRetry(e)} draggable={false} />
                </a>
                <a href={BROCHURE_PDF} target="_blank" rel="noopener noreferrer" aria-label="Open the sponsorship brochure">
                  <img src={ASSETS.brochureBtn} alt="Brochure" loading="eager" decoding="async" onError={(e) => handleImgErrorRetry(e)} draggable={false} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="sp-foot" ref={footRef}>
        <Footer />
      </div>
    </div>
  );
}
