import React from 'react';
import { Award, CheckCircle2, Sparkles, Trophy } from 'lucide-react';
import { EVENT_CONFIG } from '../../config/eventConfig';

export default function PrizesPerksSection() {
  return (
    <section id="prizes" className="relative border-t border-slate-800/70 bg-[#060913] py-20 sm:py-24">
      <div
        className="pointer-events-none absolute right-0 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full opacity-20 blur-[110px]"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.5) 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Honest Prize Pool Status */}
        <div className="mb-12 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-400">
              Prizes &amp; Participant Rewards
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-4xl">
              Recognition built to propel student engineering forward.
            </h2>
            <p className="max-w-2xl text-base text-slate-300">
              {EVENT_CONFIG.prizePoolNote}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="rm-glass rounded-2xl p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  Total Prize Pool
                </span>
                <Trophy className="h-5 w-5 text-cyan-400" />
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                {EVENT_CONFIG.prizePoolLabel}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                Updated officially via PMEC Technical Club notice.
              </p>
            </div>
          </div>
        </div>

        {/* Award Tiers */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {EVENT_CONFIG.prizeTiers.map((item, idx) => (
            <div
              key={item.tier}
              className={`rm-card rounded-2xl p-6 ${
                idx === 0
                  ? 'border-blue-500/35 bg-gradient-to-b from-blue-950/35 to-[#0b1120]/90'
                  : ''
              }`}
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300 tabular-nums">
                  TIER {item.rank}
                </span>
                <Award className={`h-5 w-5 ${idx === 0 ? 'text-cyan-300' : 'text-slate-400'}`} />
              </div>
              <h3 className="font-display text-xl font-bold text-white">{item.tier}</h3>
              <p className="mt-1 font-mono text-sm font-medium text-blue-300">
                {item.amount}
              </p>
              <ul className="mt-5 space-y-2.5 border-t border-slate-800/80 pt-4 text-sm text-slate-300">
                {item.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Participant Perks */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EVENT_CONFIG.perks.map((perk) => (
            <div
              key={perk.title}
              className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-5"
            >
              <Sparkles className="mb-3 h-4 w-4 text-violet-400" />
              <h4 className="font-display text-base font-semibold text-white">
                {perk.title}
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                {perk.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
