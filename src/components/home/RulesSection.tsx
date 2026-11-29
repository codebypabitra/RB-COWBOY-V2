import React, { useState } from 'react';
import { BookOpenCheck, Check, ShieldCheck } from 'lucide-react';
import { EVENT_CONFIG } from '../../config/eventConfig';

export default function RulesSection() {
  const [selectedId, setSelectedId] = useState(EVENT_CONFIG.ruleCategories[0].id);
  const currentCategory =
    EVENT_CONFIG.ruleCategories.find((c) => c.id === selectedId) ||
    EVENT_CONFIG.ruleCategories[0];

  return (
    <section id="rules" className="relative border-t border-slate-800/70 bg-[#060913] py-20 sm:py-24">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-blue-400">
            Official Guidelines
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-4xl">
            Rules, eligibility, and hardware safety handbook.
          </h2>
          <p className="text-base text-slate-300">
            Review how teams form squads, safely operate robotics assemblies on campus, and submit
            deliverables for jury evaluation.
          </p>
        </div>

        <div className="rm-glass overflow-hidden rounded-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Sidebar Category Tabs */}
            <aside
              role="tablist"
              aria-label="Rule categories"
              className="flex gap-2 overflow-x-auto border-b border-slate-800/80 bg-[#080d1b]/90 p-3 lg:col-span-4 lg:flex-col lg:border-b-0 lg:border-r lg:p-5"
            >
              {EVENT_CONFIG.ruleCategories.map((cat) => {
                const active = cat.id === currentCategory.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedId(cat.id)}
                    className={`shrink-0 rounded-xl border px-4 py-3 text-left transition-all lg:shrink ${
                      active
                        ? 'border-cyan-400/50 bg-blue-600/15 text-white shadow-[0_6px_20px_-10px_rgba(34,211,238,0.4)]'
                        : 'border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                    }`}
                  >
                    <p className="font-display text-sm font-semibold">{cat.title}</p>
                  </button>
                );
              })}

              <div className="mt-auto hidden rounded-xl border border-slate-800/80 bg-slate-900/40 p-4 lg:block">
                <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Fair Play &amp; Safety</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Campus lab coordinators verify compliance prior to arena trials.
                </p>
              </div>
            </aside>

            {/* Rule Content Pane */}
            <div role="tabpanel" className="p-6 sm:p-8 lg:col-span-8 lg:p-10">
              <div className="mb-6 flex items-start gap-3.5 border-b border-slate-800/80 pb-5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                  <BookOpenCheck className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                    {currentCategory.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {currentCategory.summary}
                  </p>
                </div>
              </div>

              <ul className="space-y-4">
                {currentCategory.points.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                    <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-blue-500/35 bg-blue-500/15 text-blue-300">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
