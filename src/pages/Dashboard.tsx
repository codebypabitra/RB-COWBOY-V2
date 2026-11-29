import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Check, Crop, ExternalLink, Trash2, UserPlus, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MinecraftAlertModal from '../components/MinecraftAlertModal';
import { McCube } from '../components/MinecraftScene';
import {
  BackendMember,
  BackendTeam,
  PPT_TEMPLATE_URL,
  callGasApi,
  formatApiError,
  resolveImageUrl,
  uploadImageToDrive,
} from '../lib/api';
import { ASSETS } from '../lib/assets';
import { triggerPixelConfetti } from '../components/PixelConfetti';

type RoleSlot = 'lead' | 'member1' | 'member2' | 'member3' | 'member4';
type MemberPrefix = 'lead' | 'm1' | 'm2' | 'm3' | 'm4';
type EditableSection =
  | 'teamInfo'
  | 'lead'
  | 'member1'
  | 'member2'
  | 'member3'
  | 'member4'
  | 'submission';

const ACCENT_COLORS = {
  team: '#b074ff',
  submission: '#ff8a1f',
  lead: '#e5484d',
  member1: '#4c8dff',
  member2: '#f2b705',
  member3: '#55c038',
  member4: '#ff6fae',
};

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const PHONE_RE = /^[6-9]\d{9}$/;

const DASHBOARD_CSS = `
.hf4 { --accent:#d98a1c; font-family:'VT323', ui-monospace, monospace; font-size:22px; color:#f3e6d3; }
.hf4 .px { font-family:'Press Start 2P', ui-monospace, monospace; letter-spacing:0; }
.hf4 *, .hf4 *::before, .hf4 *::after { box-sizing:border-box; }
.hf4 .mc-logo { filter:drop-shadow(0 6px 0 rgba(0,0,0,.5)); }
.hf4 .mc-shell {
  background:rgba(43,28,18,.92); border:4px solid #000;
  box-shadow: inset 4px 4px 0 #6e4a2e, inset -4px -4px 0 #160d07, 0 12px 0 rgba(0,0,0,.45);
}
.hf4 .mc-grass {
  height:20px; border-bottom:4px solid #000;
  background:
    linear-gradient(#d99326,#d99326) top / 100% 10px no-repeat,
    repeating-linear-gradient(90deg,#b86f18 0 16px,#995710 16px 32px) 0 10px / 100% 10px no-repeat;
}
.hf4 .mc-card {
  background:rgba(43,28,18,.92); border:4px solid #000;
  box-shadow: inset 4px 4px 0 #6e4a2e, inset -4px -4px 0 #160d07, 0 8px 0 rgba(0,0,0,.4);
}
.hf4 .mc-card-bar {
  height:12px; background:var(--accent); border-bottom:4px solid #000;
  box-shadow: inset 0 3px 0 rgba(255,255,255,.35);
}
.hf4 .mc-title { text-shadow:3px 3px 0 #000; }
.hf4 .mc-panel {
  background:#1e130c; border:3px solid #000;
  box-shadow: inset 3px 3px 0 #0f0804, inset -3px -3px 0 #4c321f;
}
.hf4 .mc-label { display:block; margin-bottom:6px; color:#e6d3bd; font-size:21px; line-height:1.1; }
.hf4 .mc-input {
  display:block; width:100%; min-height:48px; border-radius:0; outline:none;
  background:#160e08; color:#fff7e6; font:inherit; font-size:23px; line-height:1.15; padding:9px 12px;
  border:3px solid #000; box-shadow: inset 3px 3px 0 #0a0502, inset -3px -3px 0 #523622;
  caret-color:var(--accent); transition:box-shadow .12s;
}
.hf4 .mc-input::placeholder { color:#8f7763; }
.hf4 .mc-input:focus { outline:3px solid var(--accent); outline-offset:2px; }
.hf4 .mc-input.err { border-color:#d23232; animation:mc-shake .35s steps(7) 1; }
@keyframes mc-shake {
  0%,100%{transform:translateX(0)}
  20%{transform:translateX(-6px)}
  40%{transform:translateX(6px)}
  60%{transform:translateX(-4px)}
  80%{transform:translateX(4px)}
}
.hf4 select.mc-input {
  appearance:none; -webkit-appearance:none; padding-right:42px; cursor:pointer;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'><path fill='%23ffffff' d='M1 2h6v1H6v1H5v1H4v1H3V5H2V4H1z'/></svg>");
  background-repeat:no-repeat; background-position:right 12px center; background-size:18px 18px;
}
.hf4 select.mc-input option { background:#21150d; color:#fff7e6; }
.hf4 textarea.mc-input { resize:vertical; min-height:160px; }
.hf4 input[type=file].mc-input { padding:8px; cursor:pointer; font-size:20px; }
.hf4 input[type=file].mc-input::file-selector-button {
  font-family:'Press Start 2P', monospace; font-size:10px;
  margin-right:12px; padding:10px 12px; cursor:pointer; border-radius:0;
  background:var(--accent); color:#fff; border:3px solid #000; text-shadow:2px 2px 0 rgba(0,0,0,.5);
  box-shadow: inset 3px 3px 0 rgba(255,255,255,.4), inset -3px -3px 0 rgba(0,0,0,.35);
}
.hf4 .mc-value {
  background:#160e08; border:3px solid #000;
  box-shadow: inset 3px 3px 0 #0a0502, inset -3px -3px 0 #523622;
  padding:9px 12px; min-height:46px; color:#fff7e6; font-size:23px; line-height:1.15; overflow-wrap:anywhere;
}
.hf4 .mc-error { color:#ff7b7b; margin-top:6px; font-size:21px; line-height:1.1; }
.hf4 .mc-error::before { content:"! "; }
.hf4 .mc-hint { color:#b5997e; margin-top:6px; font-size:20px; line-height:1.1; }
.hf4 .mc-ok { color:#f6bd58; margin-top:6px; font-size:20px; word-break:break-all; }
.hf4 .mc-btn {
  display:inline-flex; align-items:center; justify-content:center; gap:10px; cursor:pointer;
  font-family:'Press Start 2P', monospace; font-size:10px; line-height:1.4;
  color:#fff7e6; text-align:center; padding:13px 16px; min-height:48px;
  border:3px solid #000; border-radius:0; background:#8c5628;
  text-shadow:2px 2px 0 #381d08;
  box-shadow: inset 3px 3px 0 #c78b52, inset -3px -3px 0 #522e12;
  transition:background-color .1s;
}
.hf4 .mc-btn:hover:not(:disabled) {
  background:#a66933;
  box-shadow: inset 3px 3px 0 #dfa368, inset -3px -3px 0 #5c3414;
}
.hf4 .mc-btn:active:not(:disabled) { filter:brightness(.92); }
.hf4 .mc-btn:focus-visible { outline:3px solid #fff; outline-offset:3px; }
.hf4 .mc-btn:disabled {
  cursor:not-allowed; color:#9e8d7f; text-shadow:none; background:#47392e;
  box-shadow: inset 3px 3px 0 #615043, inset -3px -3px 0 #2b211a;
}
.hf4 .mc-btn.green {
  background:#c97a16; color:#fffaf0; text-shadow:2px 2px 0 #4a2604;
  box-shadow: inset 3px 3px 0 #f6bd58, inset -3px -3px 0 #7a4408;
}
.hf4 .mc-btn.green:hover:not(:disabled) {
  background:#de8c22;
  box-shadow: inset 3px 3px 0 #ffd278, inset -3px -3px 0 #7a4408;
}
.hf4 .mc-btn.red {
  background:#a83224; color:#fff6ee; text-shadow:2px 2px 0 #3d0d07;
  box-shadow: inset 3px 3px 0 #de6a58, inset -3px -3px 0 #631810;
}
.hf4 .mc-btn.red:hover:not(:disabled) {
  background:#bf3d2d;
  box-shadow: inset 3px 3px 0 #f0806e, inset -3px -3px 0 #631810;
}
.hf4 .mc-btn.blue {
  background:#3e5c76; color:#fff8ed; text-shadow:2px 2px 0 #162430;
  box-shadow: inset 3px 3px 0 #7294b0, inset -3px -3px 0 #223647;
}
.hf4 .mc-btn.blue:hover:not(:disabled) {
  background:#4c6f8c;
  box-shadow: inset 3px 3px 0 #88aac4, inset -3px -3px 0 #223647;
}
.hf4 .mc-btn.sm { padding:9px 12px; min-height:40px; font-size:9px; border-radius:0; }
.hf4 .mc-btn.block { width:100%; }
.hf4 .mc-btn.big { padding:18px 22px; font-size:12px; }
.hf4 .mc-x {
  display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; flex:0 0 36px;
  cursor:pointer; color:#fff7e6; border-radius:0;
  background:#8c5628; border:3px solid #000;
  box-shadow: inset 2px 2px 0 #c78b52, inset -2px -2px 0 #522e12;
  transition:background-color .1s;
}
.hf4 .mc-x:hover { background:#a83224; box-shadow: inset 2px 2px 0 #de6a58, inset -2px -2px 0 #631810; }
.hf4 .mc-x:focus-visible { outline:3px solid #fff; outline-offset:2px; }
.hf4 .mc-badge {
  display:inline-block; font-family:'Press Start 2P', monospace; font-size:9px; line-height:1.3;
  color:#fff; padding:9px 10px; border:3px solid #000;
  text-shadow:2px 2px 0 rgba(0,0,0,.55);
  box-shadow: inset 3px 3px 0 rgba(255,255,255,.35), inset -3px -3px 0 rgba(0,0,0,.3);
}
.hf4 .mc-badge.green { background:#c97a16; }
.hf4 .mc-badge.gold { background:#d48f12; }
.hf4 .mc-badge.red { background:#a83224; }
.hf4 .mc-badge.purple { background:#99482d; }
.hf4 .mc-avatar {
  position:relative; width:84px; height:84px; overflow:hidden; background:#160e08;
  border:4px solid var(--accent); box-shadow: 0 0 0 3px #000, 0 4px 0 3px rgba(0,0,0,.4);
}
.hf4 .mc-avatar img { width:100%; height:100%; object-fit:cover; display:block; }
.hf4 .mc-avatar-letter {
  width:100%; height:100%; display:flex; align-items:center; justify-content:center;
  font-size:22px; text-shadow:3px 3px 0 #000;
}
.hf4 .mc-avatar-hover {
  position:absolute; inset:0; display:flex; align-items:center; justify-content:center;
  background:rgba(0,0,0,.55); color:#fff; opacity:0; cursor:pointer; transition:opacity .12s;
}
.hf4 .group:hover .mc-avatar-hover { opacity:1; }
.hf4 .mc-cam {
  position:absolute; right:-10px; bottom:-10px; display:flex; align-items:center; justify-content:center;
  width:34px; height:34px; cursor:pointer; color:#fffaf0; border-radius:0;
  background:#d48f12; border:3px solid #000;
  box-shadow: inset 2px 2px 0 #ffe07d, inset -2px -2px 0 #825204;
  transition:background-color .1s;
}
.hf4 .mc-cam:hover { background:#e6a01e; }
.hf4 .mc-cam:focus-visible { outline:3px solid #fff; outline-offset:2px; }
.hf4 .mc-logo-sq {
  width:72px; height:72px; flex:0 0 72px; object-fit:cover; background:#160e08;
  border:4px solid #f2b705; box-shadow: 0 0 0 3px #000, 0 4px 0 3px rgba(0,0,0,.4);
}
.hf4 .mc-note { background:#2b2307; border:3px solid #f0b90b; color:#ffe27a; padding:10px 14px; font-size:22px; line-height:1.15; }
.hf4 .mc-scroll::-webkit-scrollbar { width:12px; height:12px; }
.hf4 .mc-scroll::-webkit-scrollbar-track { background:#160e08; }
.hf4 .mc-scroll::-webkit-scrollbar-thumb { background:#8c5628; border:2px solid #000; }
.hf4 .mc-scroll { scrollbar-width:thin; scrollbar-color:#8c5628 #160e08; }
.hf4 .mc-xp {
  position:relative; height:18px; background:#160e08; border:3px solid #000;
  box-shadow: inset 2px 2px 0 #0a0502, inset -2px -2px 0 #523622; overflow:hidden;
}
.hf4 .mc-xp-load {
  position:absolute; top:0; bottom:0; width:40%; background:#d99326;
  box-shadow: inset 0 3px 0 rgba(255,255,255,.45), inset 0 -3px 0 rgba(0,0,0,.3);
  animation:mc-load 1.4s steps(12) infinite;
}
@keyframes mc-load { from{transform:translateX(-100%)} to{transform:translateX(260%)} }
.hf4 .mc-pop { animation:mc-pop .25s ease-out both; }
@keyframes mc-pop { from{opacity:0; transform:scale(.95)} to{opacity:1; transform:scale(1)} }
.hf4 .mc-shell-in { opacity:0; transform:translateY(20px); transition:opacity .5s ease, transform .5s ease; }
.hf4.go .mc-shell-in { opacity:1; transform:none; }
.hf4 .mc-card-in { opacity:0; transform:translateY(16px); transition:opacity .45s ease var(--d,0s), transform .45s ease var(--d,0s); }
.hf4.go .mc-card-in { opacity:1; transform:none; }
@media (max-width:640px) { .hf4 { font-size:21px; } }
@media (prefers-reduced-motion: reduce) {
  .hf4 *, .hf4 *::before, .hf4 *::after { transition:none !important; animation:none !important; }
}
`;

const formatGenderDisplay = (g?: string): string => {
  if (!g) return 'Other';
  const low = String(g).trim().toLowerCase();
  if (low === 'm' || low === 'male') return 'Male';
  if (low === 'f' || low === 'female') return 'Female';
  return 'Other';
};

const normalizeGenderCode = (g?: string): string => {
  const low = String(g || '').trim().toLowerCase();
  if (low === 'f' || low === 'female') return 'F';
  if (low === 'm' || low === 'male') return 'M';
  return 'O';
};

function DashCard({
  title,
  accent,
  delay = 0,
  leading,
  action,
  className = '',
  children,
}: {
  title: string;
  accent: string;
  delay?: number;
  leading?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`mc-card mc-card-in ${className}`}
      style={{ '--accent': accent, '--d': `${delay}s` } as React.CSSProperties}
    >
      <div className="mc-card-bar" />
      <div className="p-4 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-4">
            {leading}
            <h2 className="px mc-title text-[11px] leading-relaxed text-white sm:text-sm">
              {title}
            </h2>
          </div>
          {action}
        </div>
        {children}
      </div>
    </section>
  );
}

function DashField({
  label,
  name,
  value,
  onChange,
  editing,
  type = 'text',
  options,
  display,
  placeholder,
  maxLength,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  editing: boolean;
  type?: string;
  options?: Array<{ value: string; text: string }>;
  display?: string;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <div>
      <label className="mc-label" htmlFor={editing ? name : undefined}>
        {label}
      </label>
      {editing ? (
        options ? (
          <select id={name} name={name} value={value} onChange={onChange} className="mc-input">
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.text}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={name}
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            maxLength={maxLength}
            className="mc-input"
          />
        )
      ) : (
        <p className="mc-value">{display === undefined ? value || '—' : display}</p>
      )}
    </div>
  );
}

interface TeamState {
  teamId: string;
  teamName: string;
  theme: string;
  pptLink: string;
  videoLink: string;
  teamSize: number;
  city: string;
  college: string;
  state: string;
  allottedLab: string | null;
  verificationStatus: string;
  paymentTransactionId: string;
  teamLogo: string;
  paymentProof: string;
  leadId: string;
  leadName: string;
  leadEmail: string;
  leadMobile: string;
  leadGender: string;
  leadProfilePic: string;
  m1Id: string;
  m1Name: string;
  m1Email: string;
  m1Mobile: string;
  m1Gender: string;
  m1ProfilePic: string;
  m2Id: string;
  m2Name: string;
  m2Email: string;
  m2Mobile: string;
  m2Gender: string;
  m2ProfilePic: string;
  m3Id: string;
  m3Name: string;
  m3Email: string;
  m3Mobile: string;
  m3Gender: string;
  m3ProfilePic: string;
  m4Id: string;
  m4Name: string;
  m4Email: string;
  m4Mobile: string;
  m4Gender: string;
  m4ProfilePic: string;
  [key: string]: unknown;
}

function buildTeamState(payload: {
  user: BackendMember;
  team: BackendTeam;
  players: BackendMember[];
}): TeamState {
  const { user: me, team: teamObj, players } = payload;
  const leadObj =
    players.find((p) => Boolean(p.is_leader) || p.role === 'lead') ||
    players.find((p) => p.id === me.id) ||
    players[0];
  const others = players.filter((p) => p !== leadObj);

  return {
    teamId: String(teamObj.id || ''),
    teamName: teamObj.name || 'My Team',
    theme: teamObj.theme || '',
    pptLink: teamObj.ppt_link || '',
    videoLink: teamObj.video_link || '',
    teamSize: Number(teamObj.size) || players.length || 2,
    city: teamObj.city || '',
    college: teamObj.college || '',
    state: teamObj.state || 'Odisha',
    allottedLab: teamObj.allotted_lab || null,
    verificationStatus: teamObj.verification_status || 'PENDING',
    paymentTransactionId: teamObj.payment_transaction_id || '',
    teamLogo: resolveImageUrl(teamObj.team_profile_pic || leadObj?.profile_url || ''),
    paymentProof: teamObj.receipt_url || '',
    leadId: String(leadObj?.id || me.id || ''),
    leadName: String(leadObj?.name || me.name || 'Team Lead'),
    leadEmail: String(leadObj?.email || me.email || ''),
    leadMobile: String(leadObj?.phone || ''),
    leadGender: normalizeGenderCode(leadObj?.gender),
    leadProfilePic: resolveImageUrl(leadObj?.profile_url || teamObj.team_profile_pic || ''),
    m1Id: String(others[0]?.id || ''),
    m1Name: String(others[0]?.name || ''),
    m1Email: String(others[0]?.email || ''),
    m1Mobile: String(others[0]?.phone || ''),
    m1Gender: normalizeGenderCode(others[0]?.gender),
    m1ProfilePic: resolveImageUrl(others[0]?.profile_url || ''),
    m2Id: String(others[1]?.id || ''),
    m2Name: String(others[1]?.name || ''),
    m2Email: String(others[1]?.email || ''),
    m2Mobile: String(others[1]?.phone || ''),
    m2Gender: normalizeGenderCode(others[1]?.gender),
    m2ProfilePic: resolveImageUrl(others[1]?.profile_url || ''),
    m3Id: String(others[2]?.id || ''),
    m3Name: String(others[2]?.name || ''),
    m3Email: String(others[2]?.email || ''),
    m3Mobile: String(others[2]?.phone || ''),
    m3Gender: normalizeGenderCode(others[2]?.gender),
    m3ProfilePic: resolveImageUrl(others[2]?.profile_url || ''),
    m4Id: String(others[3]?.id || ''),
    m4Name: String(others[3]?.name || ''),
    m4Email: String(others[3]?.email || ''),
    m4Mobile: String(others[3]?.phone || ''),
    m4Gender: normalizeGenderCode(others[3]?.gender),
    m4ProfilePic: resolveImageUrl(others[3]?.profile_url || ''),
  };
}

function MemberCard({
  title,
  prefix,
  accent,
  delay,
  avatar,
  editing,
  saving,
  showEdit,
  showRemove,
  onEdit,
  onCancel,
  onRemove,
  teamData,
  onChange,
}: {
  title: string;
  prefix: MemberPrefix;
  accent: string;
  delay: number;
  avatar: React.ReactNode;
  editing: boolean;
  saving: boolean;
  showEdit: boolean;
  showRemove: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onRemove?: () => void;
  teamData: TeamState;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
}) {
  const get = (suffix: string) => String(teamData[`${prefix}${suffix}`] || '');
  return (
    <DashCard
      title={title}
      accent={accent}
      delay={delay}
      leading={avatar}
      action={
        <div className="flex flex-wrap justify-end gap-2">
          {showEdit && (
            <>
              {editing && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={onCancel}
                  className="mc-btn sm"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={onEdit}
                className={`mc-btn sm ${editing ? 'green' : ''}`}
              >
                {saving ? 'Saving...' : editing ? 'Save' : 'Edit'}
              </button>
            </>
          )}
          {showRemove && onRemove && !editing && (
            <button type="button" onClick={onRemove} className="mc-btn sm red">
              <Trash2 size={14} />
              Remove
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        <DashField
          label="Full Name"
          name={`${prefix}Name`}
          value={get('Name')}
          onChange={onChange}
          editing={editing}
          maxLength={60}
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <DashField
            label="Email"
            type="email"
            name={`${prefix}Email`}
            value={get('Email')}
            onChange={onChange}
            editing={editing}
            maxLength={100}
          />
          <DashField
            label="Mobile"
            type="tel"
            name={`${prefix}Mobile`}
            value={get('Mobile')}
            onChange={onChange}
            editing={editing}
            maxLength={10}
          />
        </div>
        <DashField
          label="Gender"
          name={`${prefix}Gender`}
          value={get('Gender')}
          onChange={onChange}
          editing={editing}
          options={[
            { value: 'M', text: 'Male' },
            { value: 'F', text: 'Female' },
            { value: 'O', text: 'Other' },
          ]}
          display={formatGenderDisplay(get('Gender'))}
        />
      </div>
    </DashCard>
  );
}

function ModalInputField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  maxLength,
  placeholder,
  className = '',
}: {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  maxLength?: number;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mc-label">
        {label}
      </label>
      <input
        id={name}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        placeholder={placeholder}
        className={`mc-input ${error ? 'err' : ''}`}
      />
      {error && <p className="mc-error">{error}</p>}
    </div>
  );
}

function McModal({
  title,
  accent,
  onClose,
  wide,
  children,
}: {
  title: string;
  accent: string;
  onClose: () => void;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`mc-shell mc-pop mc-scroll max-h-[92vh] w-full overflow-y-auto ${
          wide ? 'max-w-2xl' : 'max-w-md'
        }`}
        style={{ '--accent': accent } as React.CSSProperties}
      >
        <div className="mc-grass" />
        <div className="p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2
              className="px mc-title text-xs leading-relaxed sm:text-sm"
              style={{ color: 'var(--accent)' }}
            >
              {title}
            </h2>
            <button type="button" onClick={onClose} className="mc-x" aria-label="Close">
              <X size={18} />
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [teamData, setTeamData] = useState<TeamState | null>(null);
  const savedSnapshotRef = useRef<TeamState | null>(null);

  const [alertModal, setAlertModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'info' | 'success' | 'error' | 'warning';
    confirmText: string;
    onConfirm: (() => void) | null;
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    confirmText: 'OK',
    onConfirm: null,
  });

  const showAlert = (
    message: string,
    title = 'NOTICE',
    type: 'info' | 'success' | 'error' | 'warning' = 'info',
    onConfirm: (() => void) | null = null,
    confirmText = 'OK'
  ) => {
    setAlertModal({ isOpen: true, title, message, type, confirmText, onConfirm });
  };
  const closeAlert = () => setAlertModal((prev) => ({ ...prev, isOpen: false }));

  const [isEditing, setIsEditing] = useState<Record<EditableSection, boolean>>({
    teamInfo: false,
    lead: false,
    member1: false,
    member2: false,
    member3: false,
    member4: false,
    submission: false,
  });
  const [savingSection, setSavingSection] = useState<EditableSection | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});
  const [logoFailed, setLogoFailed] = useState(false);

  const [showImagePreview, setShowImagePreview] = useState<Record<RoleSlot, boolean>>({
    lead: false,
    member1: false,
    member2: false,
    member3: false,
    member4: false,
  });
  const [showCropper, setShowCropper] = useState<Record<RoleSlot, boolean>>({
    lead: false,
    member1: false,
    member2: false,
    member3: false,
    member4: false,
  });
  const [cropPos, setCropPos] = useState<Record<RoleSlot, { x: number; y: number }>>({
    lead: { x: 0, y: 0 },
    member1: { x: 0, y: 0 },
    member2: { x: 0, y: 0 },
    member3: { x: 0, y: 0 },
    member4: { x: 0, y: 0 },
  });
  const [cropSize, setCropSize] = useState<Record<RoleSlot, number>>({
    lead: 100,
    member1: 100,
    member2: 100,
    member3: 100,
    member4: 100,
  });
  const [dragMode, setDragMode] = useState<Record<RoleSlot, 'move' | 'resize' | null>>({
    lead: null,
    member1: null,
    member2: null,
    member3: null,
    member4: null,
  });
  const [dragStart, setDragStart] = useState<
    Record<RoleSlot, { x: number; y: number; initialX?: number; initialY?: number; initialSize?: number }>
  >({
    lead: { x: 0, y: 0 },
    member1: { x: 0, y: 0 },
    member2: { x: 0, y: 0 },
    member3: { x: 0, y: 0 },
    member4: { x: 0, y: 0 },
  });

  const cropContainerRefs = {
    lead: useRef<HTMLDivElement | null>(null),
    member1: useRef<HTMLDivElement | null>(null),
    member2: useRef<HTMLDivElement | null>(null),
    member3: useRef<HTMLDivElement | null>(null),
    member4: useRef<HTMLDivElement | null>(null),
  };

  const [selectedImage, setSelectedImage] = useState<Record<RoleSlot, string | null>>({
    lead: null,
    member1: null,
    member2: null,
    member3: null,
    member4: null,
  });
  const hiddenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRefs = {
    lead: useRef<HTMLInputElement | null>(null),
    member1: useRef<HTMLInputElement | null>(null),
    member2: useRef<HTMLInputElement | null>(null),
    member3: useRef<HTMLInputElement | null>(null),
    member4: useRef<HTMLInputElement | null>(null),
  };

  const navigate = useNavigate();
  const [isLead, setIsLead] = useState<boolean>(false);
  const [memberId, setMemberId] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [addingMember, setAddingMember] = useState(false);
  const [newMemberData, setNewMemberData] = useState<{
    name: string;
    email: string;
    mobile: string;
    gender: string;
    profilePic: File | null;
  }>({
    name: '',
    email: '',
    mobile: '',
    gender: 'M',
    profilePic: null,
  });
  const [addErrors, setAddErrors] = useState<Record<string, string>>({});

  const [showPwdModal, setShowPwdModal] = useState(false);
  const [pwdData, setPwdData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [pwdErrors, setPwdErrors] = useState<Record<string, string>>({});
  const [changingPwd, setChangingPwd] = useState(false);

  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [removingMember, setRemovingMember] = useState(false);
  const [removePwd, setRemovePwd] = useState('');
  const [targetRemoveMember, setTargetRemoveMember] = useState<{ id: string; name: string } | null>(
    null
  );
  const [removeError, setRemoveError] = useState('');

  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);

  const applyDashboardPayload = (res: {
    user: BackendMember;
    team: BackendTeam;
    players: BackendMember[];
  }) => {
    setIsLead(Boolean(res.user?.is_leader));
    setMemberId(res.user?.id || null);
    const nextState = buildTeamState(res);
    setTeamData(nextState);
    savedSnapshotRef.current = nextState;
  };

  const loadDashboardData = async (token: string) => {
    try {
      const res = await callGasApi<{
        user: BackendMember;
        team: BackendTeam;
        players: BackendMember[];
      }>('getDashboard', {}, token);

      applyDashboardPayload(res);
    } catch (err) {
      showAlert(
        formatApiError(err, 'Failed to load dashboard data. Please log in again.'),
        'SESSION EXPIRED',
        'error',
        () => navigate('/login'),
        'LOGIN'
      );
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const rawUser = localStorage.getItem('user');
    const parsedUser = rawUser ? JSON.parse(rawUser) : null;
    setIsLead(Boolean(parsedUser?.is_lead));
    setMemberId(parsedUser?.member_id ?? null);
    if (!token) {
      navigate('/login');
      return;
    }
    loadDashboardData(token);
  }, [navigate]);

  useEffect(() => {
    let cancelled = false;
    const markDone = () => {
      if (!cancelled) setFontsLoaded(true);
    };
    const timer = setTimeout(markDone, 1200);
    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load("12px 'Press Start 2P'"),
        document.fonts.load("22px 'VT323'"),
      ])
        .then(markDone)
        .catch(markDone);
    } else {
      markDone();
    }
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!teamData) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setAnimateIn(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [teamData]);

  const handleFieldChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    const cleaned =
      /Mobile$/.test(name)
        ? value.replace(/\D/g, '').slice(0, 10)
        : /Email$/.test(name)
          ? value.replace(/\s/g, '').slice(0, 100)
          : value;
    setTeamData((prev) => (prev ? { ...prev, [name]: cleaned } : prev));
  };

  const startEdit = (section: EditableSection) => {
    savedSnapshotRef.current = teamData ? { ...teamData } : null;
    setIsEditing((prev) => ({ ...prev, [section]: true }));
  };

  const cancelEdit = (section: EditableSection) => {
    if (savedSnapshotRef.current) {
      setTeamData({ ...savedSnapshotRef.current });
    }
    setIsEditing((prev) => ({ ...prev, [section]: false }));
  };

  const handleLogout = () => {
    const token = localStorage.getItem('authToken');
    if (token) {
      callGasApi('logout', {}, token).catch(() => undefined);
    }
    localStorage.clear();
    navigate('/login');
  };

  const handlePwdInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPwdData((prev) => ({ ...prev, [name]: value }));
    if (pwdErrors[name]) {
      setPwdErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validatePasswordModal = () => {
    const errs: Record<string, string> = {};
    if (!pwdData.oldPassword) errs.oldPassword = 'Current password is required';
    if (!pwdData.newPassword) errs.newPassword = 'New password is required';
    else if (pwdData.newPassword.length < 8) {
      errs.newPassword = 'Password must be at least 8 characters';
    } else if (!/[A-Za-z]/.test(pwdData.newPassword) || !/\d/.test(pwdData.newPassword)) {
      errs.newPassword = 'Must contain at least a letter and a number';
    }
    if (!pwdData.confirmNewPassword) errs.confirmNewPassword = 'Please confirm new password';
    else if (pwdData.newPassword !== pwdData.confirmNewPassword) {
      errs.confirmNewPassword = 'Passwords do not match';
    }
    setPwdErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePasswordModal()) return;
    setChangingPwd(true);
    try {
      const token = localStorage.getItem('authToken');
      const data = await callGasApi<{ message?: string }>(
        'changePassword',
        {
          current_password: pwdData.oldPassword,
          new_password: pwdData.newPassword,
        },
        token
      );
      showAlert(data?.message || 'Password changed successfully!', 'SUCCESS', 'success');
      setShowPwdModal(false);
      setPwdData({ oldPassword: '', newPassword: '', confirmNewPassword: '' });
      setPwdErrors({});
    } catch (err) {
      showAlert(formatApiError(err, 'Error changing password. Please try again.'), 'FAILED', 'error');
    } finally {
      setChangingPwd(false);
    }
  };

  const handleSaveSection = async (section: EditableSection) => {
    if (!teamData) return;
    const token = localStorage.getItem('authToken');
    setSavingSection(section);
    try {
      if (section === 'teamInfo') {
        if (teamData.teamName.trim().length < 3 || teamData.teamName.trim().length > 30) {
          throw new Error('Team name must be between 3 and 30 characters.');
        }
        if (teamData.college.trim().length < 3) {
          throw new Error('Please enter a valid college name.');
        }
        if (teamData.city.trim().length < 2) {
          throw new Error('Please enter a valid city.');
        }

        await callGasApi(
          'updateTeamInfo',
          {
            team_name: teamData.teamName.trim(),
            college: teamData.college.trim(),
            city: teamData.city.trim(),
            state: teamData.state.trim(),
          },
          token
        );
        savedSnapshotRef.current = { ...teamData };
        setIsEditing((prev) => ({ ...prev, teamInfo: false }));
        showAlert('Team information updated successfully!', 'SAVED', 'success');
      } else if (section === 'submission') {
        const ppt = (teamData.pptLink || '').trim();
        const vid = (teamData.videoLink || '').trim();
        if (ppt && !/^https?:\/\/.+/i.test(ppt)) {
          throw new Error('PPT link must start with http:// or https://');
        }
        if (vid && !/^https?:\/\/.+/i.test(vid)) {
          throw new Error('Video link must start with http:// or https://');
        }

        await callGasApi(
          'updateSubmission',
          {
            ppt_link: ppt,
            video_link: vid,
          },
          token
        );
        savedSnapshotRef.current = { ...teamData };
        setIsEditing((prev) => ({ ...prev, submission: false }));
        triggerPixelConfetti('burst');
        showAlert('Presentation & demo links saved!', 'SAVED', 'success');
      } else {
        const prefixMap: Record<RoleSlot, MemberPrefix> = {
          lead: 'lead',
          member1: 'm1',
          member2: 'm2',
          member3: 'm3',
          member4: 'm4',
        };
        const prefix = prefixMap[section];
        const uid = String(teamData[`${prefix}Id`] || '');
        const name = String(teamData[`${prefix}Name`] || '').trim();
        const email = String(teamData[`${prefix}Email`] || '').trim();
        const phone = String(teamData[`${prefix}Mobile`] || '').trim();
        const gender = normalizeGenderCode(String(teamData[`${prefix}Gender`] || 'M'));

        if (name.length < 3) throw new Error('Full name must be at least 3 characters.');
        if (!EMAIL_RE.test(email)) throw new Error('Please enter a valid email address.');
        if (!PHONE_RE.test(phone)) {
          throw new Error('Mobile number must be a valid 10-digit Indian number.');
        }

        await callGasApi(
          'updateMember',
          {
            member_id: uid,
            name,
            email,
            phone,
            gender,
          },
          token
        );
        savedSnapshotRef.current = { ...teamData };
        setIsEditing((prev) => ({ ...prev, [section]: false }));
        showAlert('Member details updated successfully!', 'SAVED', 'success');
      }
    } catch (err) {
      showAlert(
        formatApiError(err, 'Something went wrong while updating information.'),
        'UPDATE FAILED',
        'error'
      );
    } finally {
      setSavingSection(null);
    }
  };

  const handleImageFileSelect = (slot: RoleSlot, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showAlert('Please select a valid image file (PNG, JPG, JPEG, WEBP).', 'INVALID FILE', 'warning');
      return;
    }
    if (file.size > 5242880) {
      showAlert('Image size should be less than 5MB.', 'FILE TOO LARGE', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = String(ev.target?.result || '');
      setSelectedImage((prev) => ({ ...prev, [slot]: dataUrl }));
      setShowImagePreview((prev) => ({ ...prev, [slot]: true }));
      setCropPos((prev) => ({ ...prev, [slot]: { x: 0, y: 0 } }));
      const img = new Image();
      img.onload = () => {
        const minSide = Math.min(img.width, img.height, 100);
        setCropSize((prev) => ({ ...prev, [slot]: minSide }));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const applyCrop = (slot: RoleSlot) => {
    const src = selectedImage[slot];
    if (!src) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      const box = cropContainerRefs[slot].current;
      if (!box || !ctx) return;
      const scaleX = img.width / box.offsetWidth;
      const scaleY = img.height / box.offsetHeight;
      const sx = cropPos[slot].x * scaleX;
      const sy = cropPos[slot].y * scaleY;
      const sSize = cropSize[slot] * Math.min(scaleX, scaleY);
      canvas.width = 400;
      canvas.height = 400;
      ctx.drawImage(img, sx, sy, sSize, sSize, 0, 0, 400, 400);
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          const fr = new FileReader();
          fr.onload = (ev) => {
            setSelectedImage((prev) => ({ ...prev, [slot]: String(ev.target?.result || '') }));
          };
          fr.readAsDataURL(blob);
        },
        'image/jpeg',
        0.9
      );
      setShowCropper((prev) => ({ ...prev, [slot]: false }));
    };
    img.src = src;
  };

  const startDrag = (slot: RoleSlot, clientX: number, clientY: number, mode: 'move' | 'resize') => {
    setDragMode((prev) => ({ ...prev, [slot]: mode }));
    setDragStart((prev) => ({
      ...prev,
      [slot]: {
        x: clientX,
        y: clientY,
        initialX: cropPos[slot].x,
        initialY: cropPos[slot].y,
        initialSize: cropSize[slot],
      },
    }));
  };

  const moveDrag = (slot: RoleSlot, clientX: number, clientY: number) => {
    const mode = dragMode[slot];
    const box = cropContainerRefs[slot].current;
    if (!mode || !box) return;
    const rect = box.getBoundingClientRect();
    const start = dragStart[slot];
    const dx = clientX - start.x;
    const dy = clientY - start.y;
    const initX = start.initialX ?? 0;
    const initY = start.initialY ?? 0;
    const initSz = start.initialSize ?? 100;

    if (mode === 'move') {
      const nx = Math.max(0, Math.min(initX + dx, rect.width - cropSize[slot]));
      const ny = Math.max(0, Math.min(initY + dy, rect.height - cropSize[slot]));
      setCropPos((prev) => ({ ...prev, [slot]: { x: nx, y: ny } }));
    } else if (mode === 'resize') {
      const delta = Math.max(dx, dy);
      const maxAllow = Math.min(rect.width - initX, rect.height - initY);
      const ns = Math.max(50, Math.min(maxAllow, initSz + delta));
      setCropSize((prev) => ({ ...prev, [slot]: ns }));
    }
  };

  const toSquareWebpBlob = (src: string, slot: RoleSlot): Promise<Blob | null> => {
    if (showCropper[slot] && selectedImage[slot]) {
      return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.onload = () => {
          const box = cropContainerRefs[slot].current;
          if (!box || !ctx) {
            resolve(null);
            return;
          }
          const scaleX = img.width / box.offsetWidth;
          const scaleY = img.height / box.offsetHeight;
          const sx = cropPos[slot].x * scaleX;
          const sy = cropPos[slot].y * scaleY;
          const sSize = cropSize[slot] * Math.min(scaleX, scaleY);
          canvas.width = 400;
          canvas.height = 400;
          ctx.drawImage(img, sx, sy, sSize, sSize, 0, 0, 400, 400);
          canvas.toBlob((blob) => resolve(blob), 'image/webp', 0.92);
        };
        img.src = src;
      });
    }
    return new Promise((resolve) => {
      const canvas = hiddenCanvasRef.current || document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.onload = () => {
        if (!ctx) {
          resolve(null);
          return;
        }
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        canvas.width = 400;
        canvas.height = 400;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, 400, 400);
        canvas.toBlob((blob) => resolve(blob), 'image/webp', 0.92);
      };
      img.src = src;
    });
  };

  const uploadAvatar = async (slot: RoleSlot) => {
    if (!teamData) return;
    const src = selectedImage[slot];
    if (!src) {
      showAlert('No image selected. Please choose an image to upload.', 'NO IMAGE', 'warning');
      return;
    }
    try {
      setUploadingImage(true);
      const token = localStorage.getItem('authToken');
      const blob = await toSquareWebpBlob(src, slot);
      if (!blob) throw new Error('Failed to process image');

      const uploaded = await uploadImageToDrive(blob, `${teamData.teamId}_${slot}_avatar.webp`, 'avatars');
      const imageUrl = resolveImageUrl(uploaded.imageUrl || uploaded.driveUrl);

      const idMap: Record<RoleSlot, string> = {
        lead: teamData.leadId,
        member1: teamData.m1Id,
        member2: teamData.m2Id,
        member3: teamData.m3Id,
        member4: teamData.m4Id,
      };

      await callGasApi(
        'updateProfilePicture',
        {
          member_id: idMap[slot],
          profile_url: imageUrl,
        },
        token
      );

      const picKey =
        slot === 'lead'
          ? 'leadProfilePic'
          : slot === 'member1'
            ? 'm1ProfilePic'
            : slot === 'member2'
              ? 'm2ProfilePic'
              : slot === 'member3'
                ? 'm3ProfilePic'
                : 'm4ProfilePic';

      setFailedAvatars((prev) => ({ ...prev, [slot]: false }));
      if (slot === 'lead') setLogoFailed(false);

      setTeamData((prev) => {
        if (!prev) return prev;
        const updated = {
          ...prev,
          [picKey]: imageUrl,
          teamLogo: slot === 'lead' ? imageUrl : prev.teamLogo,
        };
        savedSnapshotRef.current = updated;
        return updated;
      });
      setSelectedImage((prev) => ({ ...prev, [slot]: null }));
      setShowImagePreview((prev) => ({ ...prev, [slot]: false }));
      setShowCropper((prev) => ({ ...prev, [slot]: false }));
      showAlert('Profile picture updated successfully!', 'SUCCESS', 'success');
    } catch (err) {
      showAlert(
        formatApiError(err, 'Failed to upload and update profile picture.'),
        'UPLOAD FAILED',
        'error'
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddMemberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const name = newMemberData.name.trim();
    const email = newMemberData.email.trim();
    const mobile = newMemberData.mobile.trim();

    if (name.length < 3) errs.name = 'Full name must be at least 3 characters';
    if (!EMAIL_RE.test(email)) errs.email = 'Enter a valid email address';
    if (!PHONE_RE.test(mobile)) errs.mobile = 'Enter a valid 10-digit Indian mobile number';

    if (Object.keys(errs).length > 0) {
      setAddErrors(errs);
      return;
    }

    setAddingMember(true);
    try {
      const token = localStorage.getItem('authToken');
      let profileUrl = '';
      const slotTag = teamData && teamData.m3Name ? 'm4' : teamData && teamData.m2Name ? 'm3' : 'm2';
      if (newMemberData.profilePic) {
        const uploaded = await uploadImageToDrive(
          newMemberData.profilePic,
          `${teamData?.teamId || 'team'}_${slotTag}_${Date.now()}.webp`,
          'avatars'
        );
        profileUrl = uploaded.imageUrl || uploaded.driveUrl;
      }

      const res = await callGasApi<{
        user: BackendMember;
        team: BackendTeam;
        players: BackendMember[];
      }>(
        'addMember',
        {
          name,
          email,
          phone: mobile,
          gender: newMemberData.gender,
          profile_url: profileUrl,
        },
        token
      );

      applyDashboardPayload(res);
      setShowAddModal(false);
      setNewMemberData({ name: '', email: '', mobile: '', gender: 'M', profilePic: null });
      setAddErrors({});
      showAlert(
        `${slotTag === 'm4' ? '5th' : slotTag === 'm3' ? '4th' : '3rd'} team member added successfully!`,
        'MEMBER ADDED',
        'success'
      );
    } catch (err) {
      showAlert(formatApiError(err, 'Failed to add team member.'), 'ADD FAILED', 'error');
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMemberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRemoveMember) return;
    if (!removePwd.trim()) {
      setRemoveError('Leader password is required.');
      return;
    }

    setRemovingMember(true);
    setRemoveError('');
    try {
      const token = localStorage.getItem('authToken');
      const res = await callGasApi<{
        user: BackendMember;
        team: BackendTeam;
        players: BackendMember[];
      }>(
        'removeMember',
        {
          member_id: targetRemoveMember.id,
          password: removePwd,
        },
        token
      );

      applyDashboardPayload(res);
      setShowRemoveModal(false);
      setTargetRemoveMember(null);
      setRemovePwd('');
      showAlert('Team member removed and team size updated.', 'MEMBER REMOVED', 'success');
    } catch (err) {
      setRemoveError(formatApiError(err, 'Failed to remove member.'));
    } finally {
      setRemovingMember(false);
    }
  };

  const closeImageModal = (slot: RoleSlot) => {
    setSelectedImage((prev) => ({ ...prev, [slot]: null }));
    setShowImagePreview((prev) => ({ ...prev, [slot]: false }));
    setShowCropper((prev) => ({ ...prev, [slot]: false }));
    if (fileInputRefs[slot].current) {
      fileInputRefs[slot].current!.value = '';
    }
  };

  const renderAvatar = (
    slot: RoleSlot,
    picUrl: string,
    name: string,
    accent: string,
    canEditAvatar: boolean
  ) => {
    const previewOpen = showImagePreview[slot];
    const pickedUrl = selectedImage[slot];
    const cropOpen = showCropper[slot];
    const resolved = resolveImageUrl(picUrl);
    const showFallbackLetter = !resolved || Boolean(failedAvatars[slot]);

    return (
      <div className="group relative shrink-0">
        <div className="mc-avatar" style={{ '--accent': accent } as React.CSSProperties}>
          {pickedUrl && !cropOpen ? (
            <img src={pickedUrl} alt={name} />
          ) : !showFallbackLetter ? (
            <img
              src={resolved}
              alt={name}
              referrerPolicy="no-referrer"
              onError={() => setFailedAvatars((prev) => ({ ...prev, [slot]: true }))}
            />
          ) : (
            <div className="mc-avatar-letter px" style={{ color: accent }}>
              {name?.charAt(0) || 'M'}
            </div>
          )}
          {canEditAvatar && !previewOpen && (
            <div
              className="mc-avatar-hover"
              onClick={() => fileInputRefs[slot].current?.click()}
            >
              <Camera size={24} />
            </div>
          )}
        </div>

        {canEditAvatar && !previewOpen && (
          <button
            type="button"
            className="mc-cam"
            style={{ '--accent': accent } as React.CSSProperties}
            onClick={() => fileInputRefs[slot].current?.click()}
            aria-label="Change photo"
          >
            <Camera size={14} />
          </button>
        )}

        {previewOpen && pickedUrl && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3">
            <div
              className="mc-shell mc-pop mc-scroll max-h-[94vh] w-full max-w-sm overflow-y-auto p-5"
              style={{ '--accent': accent } as React.CSSProperties}
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <h4 className="px mc-title text-[10px] leading-relaxed text-white sm:text-xs">
                  Crop Profile Picture
                </h4>
                <button
                  type="button"
                  onClick={() => closeImageModal(slot)}
                  className="mc-x"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>

              {cropOpen ? (
                <div className="space-y-4">
                  <div
                    ref={cropContainerRefs[slot]}
                    className="relative mx-auto h-64 w-64 select-none overflow-hidden border-4 border-black bg-black"
                    onMouseMove={(e) =>
                      dragMode[slot] && (e.preventDefault(), moveDrag(slot, e.clientX, e.clientY))
                    }
                    onMouseUp={() => setDragMode((prev) => ({ ...prev, [slot]: null }))}
                    onMouseLeave={() => setDragMode((prev) => ({ ...prev, [slot]: null }))}
                    onTouchMove={(e) => {
                      if (!dragMode[slot]) return;
                      e.preventDefault();
                      const t = e.touches[0];
                      moveDrag(slot, t.clientX, t.clientY);
                    }}
                    onTouchEnd={() => setDragMode((prev) => ({ ...prev, [slot]: null }))}
                  >
                    <img
                      src={pickedUrl}
                      alt="Crop preview"
                      className="pointer-events-none h-full w-full object-contain"
                      style={{ touchAction: 'none' }}
                    />
                    <div
                      className="absolute select-none border-2 border-white shadow-lg"
                      style={{
                        left: cropPos[slot].x,
                        top: cropPos[slot].y,
                        width: cropSize[slot],
                        height: cropSize[slot],
                        boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)',
                        cursor: 'move',
                        touchAction: 'none',
                      }}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        startDrag(slot, e.clientX, e.clientY, 'move');
                      }}
                      onTouchStart={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const t = e.touches[0];
                        startDrag(slot, t.clientX, t.clientY, 'move');
                      }}
                    >
                      <div
                        className="absolute bottom-0 right-0 h-6 w-6 cursor-nwse-resize select-none bg-white"
                        style={{ transform: 'translate(25%, 25%)', touchAction: 'none' }}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          startDrag(slot, e.clientX, e.clientY, 'resize');
                        }}
                        onTouchStart={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const t = e.touches[0];
                          startDrag(slot, t.clientX, t.clientY, 'resize');
                        }}
                      />
                    </div>
                  </div>
                  <p className="text-center text-[21px] text-gray-300">
                    Drag to move • Drag the corner to resize
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCropper((prev) => ({ ...prev, [slot]: false }))}
                      className="mc-btn sm flex-1"
                    >
                      Cancel
                    </button>
                    <button type="button" onClick={() => applyCrop(slot)} className="mc-btn sm blue flex-1">
                      Apply
                    </button>
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={() => uploadAvatar(slot)}
                      className="mc-btn sm green flex-1"
                    >
                      <Check size={14} />
                      {uploadingImage ? 'Uploading...' : 'Save'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div
                    className="mx-auto h-48 w-48 overflow-hidden border-4 border-black"
                    style={{ boxShadow: '0 0 0 3px var(--accent)' }}
                  >
                    <img src={pickedUrl} alt="Preview" className="h-full w-full object-cover" />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCropper((prev) => ({ ...prev, [slot]: true }))}
                      className="mc-btn sm blue flex-1"
                    >
                      <Crop size={14} />
                      Crop
                    </button>
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={() => uploadAvatar(slot)}
                      className="mc-btn sm green flex-1"
                    >
                      <Check size={14} />
                      {uploadingImage ? 'Uploading...' : 'Use As Is'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <input
          ref={fileInputRefs[slot]}
          type="file"
          accept="image/*"
          onChange={(e) => handleImageFileSelect(slot, e)}
          className="hidden"
        />
      </div>
    );
  };

  const activeMemberCount = teamData
    ? [teamData.leadName, teamData.m1Name, teamData.m2Name, teamData.m3Name, teamData.m4Name].filter(
        Boolean
      ).length
    : 0;
  const canAddMember = Boolean(teamData && activeMemberCount < 5 && isLead);
  const nextMemberOrdinal = activeMemberCount + 1 === 3 ? '3rd' : activeMemberCount + 1 === 4 ? '4th' : '5th';
  const ready = fontsLoaded && animateIn;

  const toggleOrSave = (section: EditableSection) => () => {
    if (isEditing[section]) handleSaveSection(section);
    else startEdit(section);
  };

  const verificationBadgeClass =
    teamData?.verificationStatus === 'APPROVED' || teamData?.verificationStatus === 'VERIFIED'
      ? 'green'
      : teamData?.verificationStatus === 'REJECTED'
        ? 'red'
        : 'gold';

  return (
    <div className={`hf4 relative isolate min-h-screen w-full overflow-x-hidden ${ready ? 'go' : ''}`}>
      <style>{DASHBOARD_CSS}</style>
      <img
        src={ASSETS.loginBg}
        alt=""
        aria-hidden="true"
        className="fixed top-0 left-0 z-0 h-screen w-screen object-cover pointer-events-none select-none"
      />
      <div className="fixed inset-0 z-0 bg-black/25 pointer-events-none" aria-hidden="true" />
      <canvas ref={hiddenCanvasRef} style={{ display: 'none' }} />

      {teamData ? (
        <>
          <main className="relative z-10 mx-auto w-full max-w-6xl px-3 pb-14 pt-24 sm:px-6 sm:pt-28">
            <Navbar />

            <header className="mc-shell mc-shell-in mb-6">
              <div className="mc-grass" />
              <div className="p-4 sm:p-6">
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    {teamData.teamLogo && !logoFailed ? (
                      <img
                        src={resolveImageUrl(teamData.teamLogo)}
                        alt="Team Logo"
                        referrerPolicy="no-referrer"
                        className="mc-logo-sq"
                        onError={() => setLogoFailed(true)}
                      />
                    ) : (
                      <div
                        className="flex h-[72px] w-[72px] shrink-0 items-center justify-center border-4 border-[#f2b705] bg-[#1b1b1b]"
                        style={{ boxShadow: '0 0 0 3px #000, 0 4px 0 3px rgba(0,0,0,.4)' }}
                      >
                        <McCube variant="grass" size={38} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <img
                          src={ASSETS.logo}
                          alt="ROBOMANIA 2K27"
                          className="mc-logo h-7 w-auto sm:h-9"
                        />
                        <span className="mc-badge gold">Team Dashboard</span>
                      </div>
                      <h1 className="mt-2 break-words text-[30px] leading-none text-white sm:text-[38px]">
                        {teamData.teamName}
                      </h1>
                      <p className="mt-1 text-[22px] text-gray-300">{teamData.theme}</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 md:items-end">
                    <div className="flex flex-wrap gap-2">
                      <span className="mc-badge purple">ID: {teamData.teamId}</span>
                      <span className={`mc-badge ${verificationBadgeClass}`}>
                        Payment: {teamData.verificationStatus}
                      </span>
                      {teamData.allottedLab && (
                        <span className="mc-badge green">Lab: {teamData.allottedLab}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setShowPwdModal(true)}
                        className="mc-btn sm blue"
                      >
                        Change Password
                      </button>
                      <button type="button" onClick={handleLogout} className="mc-btn sm red">
                        Logout
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-center gap-2 border-t-4 border-black/60 pt-3 text-[20px] text-gray-400">
                  Organized by{' '}
                  <span className="text-[#ffd24a]">PMEC Robotics Club · Berhampur, Odisha</span>
                </div>
              </div>
            </header>

            {canAddMember && (
              <div className="mc-card-in mb-6" style={{ '--d': '0.15s' } as React.CSSProperties}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="mc-btn green block big"
                >
                  <UserPlus size={22} />
                  Add {nextMemberOrdinal} Team Member
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <DashCard
                title="Team Information"
                accent={ACCENT_COLORS.team}
                delay={0.2}
                action={
                  isLead ? (
                    <div className="flex gap-2">
                      {isEditing.teamInfo && (
                        <button
                          type="button"
                          disabled={savingSection === 'teamInfo'}
                          onClick={() => cancelEdit('teamInfo')}
                          className="mc-btn sm"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={savingSection === 'teamInfo'}
                        onClick={toggleOrSave('teamInfo')}
                        className={`mc-btn sm ${isEditing.teamInfo ? 'green' : ''}`}
                      >
                        {savingSection === 'teamInfo'
                          ? 'Saving...'
                          : isEditing.teamInfo
                            ? 'Save'
                            : 'Edit'}
                      </button>
                    </div>
                  ) : null
                }
              >
                <div className="space-y-4">
                  <DashField
                    label="Team Name"
                    name="teamName"
                    value={teamData.teamName}
                    onChange={handleFieldChange}
                    editing={isEditing.teamInfo}
                    maxLength={30}
                  />
                  <DashField
                    label="College"
                    name="college"
                    value={teamData.college}
                    onChange={handleFieldChange}
                    editing={isEditing.teamInfo}
                    maxLength={100}
                  />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <DashField
                      label="City"
                      name="city"
                      value={teamData.city}
                      onChange={handleFieldChange}
                      editing={isEditing.teamInfo}
                      maxLength={50}
                    />
                    <DashField
                      label="State"
                      name="state"
                      value={teamData.state}
                      onChange={handleFieldChange}
                      editing={isEditing.teamInfo}
                      maxLength={50}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <span className="mc-label">Team Size</span>
                      <p className="mc-value">{teamData.teamSize} Members</p>
                    </div>
                    <div>
                      <span className="mc-label">Transaction ID / UTR</span>
                      <p className="mc-value">{teamData.paymentTransactionId || '—'}</p>
                    </div>
                  </div>
                  {teamData.paymentProof && (
                    <div className="pt-2">
                      <a
                        href={teamData.paymentProof}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mc-btn sm blue inline-flex items-center gap-2"
                      >
                        <ExternalLink size={14} />
                        View Payment Receipt
                      </a>
                    </div>
                  )}
                </div>
              </DashCard>

              <DashCard
                title="Presentation & Demo Links"
                accent={ACCENT_COLORS.submission}
                delay={0.28}
                action={
                  isLead ? (
                    <div className="flex gap-2">
                      {isEditing.submission && (
                        <button
                          type="button"
                          disabled={savingSection === 'submission'}
                          onClick={() => cancelEdit('submission')}
                          className="mc-btn sm"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={savingSection === 'submission'}
                        onClick={toggleOrSave('submission')}
                        className={`mc-btn sm ${isEditing.submission ? 'green' : ''}`}
                      >
                        {savingSection === 'submission'
                          ? 'Saving...'
                          : isEditing.submission
                            ? 'Save'
                            : 'Edit'}
                      </button>
                    </div>
                  ) : null
                }
              >
                {isEditing.submission ? (
                  <div className="space-y-4">
                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <label className="mc-label !mb-0 text-yellow-300">
                          Presentation PPT Link
                        </label>
                        <a
                          href={PPT_TEMPLATE_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[#7dea2b] underline hover:text-white"
                        >
                          <span>PPT Template</span>
                          <span>↗</span>
                        </a>
                      </div>
                      <input
                        type="url"
                        name="pptLink"
                        value={teamData.pptLink || ''}
                        onChange={handleFieldChange}
                        className="mc-input"
                        placeholder="https://... shareable presentation link"
                      />
                      <p className="mc-hint">
                        Ensure link access is set to &apos;Anyone with the link can view&apos;
                      </p>
                    </div>
                    <div>
                      <label className="mc-label text-yellow-300">
                        Demo Video Link (Optional)
                      </label>
                      <input
                        type="url"
                        name="videoLink"
                        value={teamData.videoLink || ''}
                        onChange={handleFieldChange}
                        className="mc-input"
                        placeholder="https://... shareable video link"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="pt-1">
                      <span className="text-xs uppercase tracking-wider text-gray-400">
                        Presentation &amp; Demo Links
                      </span>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        {teamData.pptLink ? (
                          <a
                            href={teamData.pptLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mc-btn sm inline-flex items-center gap-2 text-xs text-yellow-300 hover:text-white"
                          >
                            <span>Open Presentation PPT</span>
                            <span>↗</span>
                          </a>
                        ) : (
                          <span className="text-sm text-gray-400">No PPT link submitted yet.</span>
                        )}
                        {teamData.videoLink && (
                          <a
                            href={teamData.videoLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mc-btn sm blue inline-flex items-center gap-2 text-xs"
                          >
                            <span>Open Demo Video</span>
                            <span>↗</span>
                          </a>
                        )}
                        <a
                          href={PPT_TEMPLATE_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mc-btn sm inline-flex items-center gap-2 text-xs text-green-300 hover:text-white"
                        >
                          <span>Official PPT Template</span>
                          <span>↗</span>
                        </a>
                      </div>
                      {teamData.pptLink && (
                        <p className="mt-2 select-all truncate font-mono text-xs text-gray-400">
                          {teamData.pptLink}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </DashCard>

              <MemberCard
                title="Team Lead"
                prefix="lead"
                accent={ACCENT_COLORS.lead}
                delay={0.36}
                avatar={renderAvatar(
                  'lead',
                  teamData.leadProfilePic,
                  teamData.leadName,
                  ACCENT_COLORS.lead,
                  isLead
                )}
                editing={isEditing.lead}
                saving={savingSection === 'lead'}
                showEdit={isLead}
                showRemove={false}
                onEdit={toggleOrSave('lead')}
                onCancel={() => cancelEdit('lead')}
                teamData={teamData}
                onChange={handleFieldChange}
              />

              {teamData.m1Name && (
                <MemberCard
                  title="Member 1"
                  prefix="m1"
                  accent={ACCENT_COLORS.member1}
                  delay={0.44}
                  avatar={renderAvatar(
                    'member1',
                    teamData.m1ProfilePic,
                    teamData.m1Name,
                    ACCENT_COLORS.member1,
                    isLead || memberId === teamData.m1Id
                  )}
                  editing={isEditing.member1}
                  saving={savingSection === 'member1'}
                  showEdit={isLead || memberId === teamData.m1Id}
                  showRemove={isLead && activeMemberCount > 2}
                  onEdit={toggleOrSave('member1')}
                  onCancel={() => cancelEdit('member1')}
                  onRemove={() => {
                    setTargetRemoveMember({ id: teamData.m1Id, name: teamData.m1Name });
                    setShowRemoveModal(true);
                    setRemovePwd('');
                    setRemoveError('');
                  }}
                  teamData={teamData}
                  onChange={handleFieldChange}
                />
              )}

              {teamData.m2Name && (
                <MemberCard
                  title="Member 2"
                  prefix="m2"
                  accent={ACCENT_COLORS.member2}
                  delay={0.52}
                  avatar={renderAvatar(
                    'member2',
                    teamData.m2ProfilePic,
                    teamData.m2Name,
                    ACCENT_COLORS.member2,
                    isLead || memberId === teamData.m2Id
                  )}
                  editing={isEditing.member2}
                  saving={savingSection === 'member2'}
                  showEdit={isLead || memberId === teamData.m2Id}
                  showRemove={isLead && activeMemberCount > 2}
                  onEdit={toggleOrSave('member2')}
                  onCancel={() => cancelEdit('member2')}
                  onRemove={() => {
                    setTargetRemoveMember({ id: teamData.m2Id, name: teamData.m2Name });
                    setShowRemoveModal(true);
                    setRemovePwd('');
                    setRemoveError('');
                  }}
                  teamData={teamData}
                  onChange={handleFieldChange}
                />
              )}

              {teamData.m3Name && (
                <MemberCard
                  title="Member 3"
                  prefix="m3"
                  accent={ACCENT_COLORS.member3}
                  delay={0.6}
                  avatar={renderAvatar(
                    'member3',
                    teamData.m3ProfilePic,
                    teamData.m3Name,
                    ACCENT_COLORS.member3,
                    isLead || memberId === teamData.m3Id
                  )}
                  editing={isEditing.member3}
                  saving={savingSection === 'member3'}
                  showEdit={isLead || memberId === teamData.m3Id}
                  showRemove={isLead && activeMemberCount > 2}
                  onEdit={toggleOrSave('member3')}
                  onCancel={() => cancelEdit('member3')}
                  onRemove={() => {
                    setTargetRemoveMember({ id: teamData.m3Id, name: teamData.m3Name });
                    setShowRemoveModal(true);
                    setRemovePwd('');
                    setRemoveError('');
                  }}
                  teamData={teamData}
                  onChange={handleFieldChange}
                />
              )}

              {teamData.m4Name && (
                <MemberCard
                  title="Member 4"
                  prefix="m4"
                  accent={ACCENT_COLORS.member4}
                  delay={0.68}
                  avatar={renderAvatar(
                    'member4',
                    teamData.m4ProfilePic,
                    teamData.m4Name,
                    ACCENT_COLORS.member4,
                    isLead || memberId === teamData.m4Id
                  )}
                  editing={isEditing.member4}
                  saving={savingSection === 'member4'}
                  showEdit={isLead || memberId === teamData.m4Id}
                  showRemove={isLead && activeMemberCount > 2}
                  onEdit={toggleOrSave('member4')}
                  onCancel={() => cancelEdit('member4')}
                  onRemove={() => {
                    setTargetRemoveMember({ id: teamData.m4Id, name: teamData.m4Name });
                    setShowRemoveModal(true);
                    setRemovePwd('');
                    setRemoveError('');
                  }}
                  teamData={teamData}
                  onChange={handleFieldChange}
                />
              )}
            </div>
          </main>

          {showAddModal && (
            <McModal
              title={`Add ${nextMemberOrdinal} Team Member`}
              accent="#55c038"
              wide
              onClose={() => {
                if (addingMember) return;
                setShowAddModal(false);
                setNewMemberData({
                  name: '',
                  email: '',
                  mobile: '',
                  gender: 'M',
                  profilePic: null,
                });
                setAddErrors({});
              }}
            >
              <form onSubmit={handleAddMemberSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <ModalInputField
                    label="Full Name *"
                    name="name"
                    value={newMemberData.name}
                    onChange={(e) => {
                      setNewMemberData((prev) => ({ ...prev, name: e.target.value }));
                      setAddErrors((prev) => ({ ...prev, name: '' }));
                    }}
                    error={addErrors.name}
                    maxLength={60}
                    placeholder="Full name"
                  />
                  <ModalInputField
                    label="Email *"
                    type="email"
                    name="email"
                    value={newMemberData.email}
                    onChange={(e) => {
                      setNewMemberData((prev) => ({
                        ...prev,
                        email: e.target.value.replace(/\s/g, ''),
                      }));
                      setAddErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    error={addErrors.email}
                    maxLength={100}
                    placeholder="member@example.com"
                  />
                  <ModalInputField
                    label="Mobile *"
                    type="tel"
                    name="mobile"
                    value={newMemberData.mobile}
                    onChange={(e) => {
                      setNewMemberData((prev) => ({
                        ...prev,
                        mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                      }));
                      setAddErrors((prev) => ({ ...prev, mobile: '' }));
                    }}
                    error={addErrors.mobile}
                    maxLength={10}
                    placeholder="10-digit number"
                  />
                  <div>
                    <label htmlFor="gender" className="mc-label">
                      Gender
                    </label>
                    <select
                      id="gender"
                      name="gender"
                      value={newMemberData.gender}
                      onChange={(e) =>
                        setNewMemberData((prev) => ({ ...prev, gender: e.target.value }))
                      }
                      className="mc-input"
                    >
                      <option value="M">Male</option>
                      <option value="F">Female</option>
                      <option value="O">Other</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="profilePic" className="mc-label">
                      Profile Picture (Optional)
                    </label>
                    <input
                      id="profilePic"
                      type="file"
                      name="profilePic"
                      onChange={(e) =>
                        setNewMemberData((prev) => ({
                          ...prev,
                          profilePic: e.target.files?.[0] || null,
                        }))
                      }
                      accept="image/*"
                      className={`mc-input ${addErrors.profilePic ? 'err' : ''}`}
                    />
                    {addErrors.profilePic && <p className="mc-error">{addErrors.profilePic}</p>}
                    {newMemberData.profilePic && (
                      <p className="mc-ok">Selected: {newMemberData.profilePic.name}</p>
                    )}
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    disabled={addingMember}
                    onClick={() => setShowAddModal(false)}
                    className="mc-btn flex-1"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={addingMember} className="mc-btn green flex-1">
                    {addingMember ? 'Adding...' : 'Add Member'}
                  </button>
                </div>
              </form>
            </McModal>
          )}

          {showPwdModal && (
            <McModal
              title="Change Password"
              accent="#4c8dff"
              onClose={() => {
                if (changingPwd) return;
                setShowPwdModal(false);
                setPwdData({ oldPassword: '', newPassword: '', confirmNewPassword: '' });
                setPwdErrors({});
              }}
            >
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <ModalInputField
                  label="Current Password *"
                  type="password"
                  name="oldPassword"
                  value={pwdData.oldPassword}
                  onChange={handlePwdInput}
                  error={pwdErrors.oldPassword}
                />
                <ModalInputField
                  label="New Password *"
                  type="password"
                  name="newPassword"
                  value={pwdData.newPassword}
                  onChange={handlePwdInput}
                  error={pwdErrors.newPassword}
                  placeholder="Min 8 chars, letter + number"
                />
                <ModalInputField
                  label="Confirm New Password *"
                  type="password"
                  name="confirmNewPassword"
                  value={pwdData.confirmNewPassword}
                  onChange={handlePwdInput}
                  error={pwdErrors.confirmNewPassword}
                />
                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    disabled={changingPwd}
                    onClick={() => setShowPwdModal(false)}
                    className="mc-btn flex-1"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={changingPwd} className="mc-btn blue flex-1">
                    {changingPwd ? 'Changing...' : 'Change Password'}
                  </button>
                </div>
              </form>
            </McModal>
          )}

          {showRemoveModal && (
            <McModal
              title="Remove Member"
              accent="#e5484d"
              onClose={() => {
                if (removingMember) return;
                setShowRemoveModal(false);
                setTargetRemoveMember(null);
                setRemovePwd('');
                setRemoveError('');
              }}
            >
              <div className="mb-5">
                <p className="mb-2 text-[24px] text-white">
                  Are you sure you want to remove{' '}
                  <span className="text-red-400">{targetRemoveMember?.name}</span>?
                </p>
                <div className="mc-note">
                  This action cannot be undone. Enter your team password to confirm removal.
                </div>
              </div>
              <form onSubmit={handleRemoveMemberSubmit} className="space-y-4">
                <div>
                  <label htmlFor="deletePassword" className="mc-label">
                    Your Password *
                  </label>
                  <input
                    id="deletePassword"
                    type="password"
                    value={removePwd}
                    onChange={(e) => {
                      setRemovePwd(e.target.value);
                      setRemoveError('');
                    }}
                    className={`mc-input ${removeError ? 'err' : ''}`}
                    placeholder="Enter your password"
                  />
                  {removeError && <p className="mc-error">{removeError}</p>}
                </div>
                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    disabled={removingMember}
                    onClick={() => setShowRemoveModal(false)}
                    className="mc-btn flex-1"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={removingMember} className="mc-btn red flex-1">
                    {removingMember ? 'Removing...' : 'Remove Member'}
                  </button>
                </div>
              </form>
            </McModal>
          )}
        </>
      ) : (
        <div className="relative z-10 flex min-h-screen items-center justify-center p-4 pt-24">
          <Navbar />
          <div className="mc-shell w-full max-w-md">
            <div className="mc-grass" />
            <div className="p-6 text-center sm:p-8">
              <div className="mb-4 flex items-center justify-center gap-4">
                <McCube variant="grass" size={34} />
                <img src={ASSETS.logo} alt="ROBOMANIA 2K27" className="mc-logo h-12 w-auto" />
                <McCube variant="ore" size={34} reverse />
              </div>
              <p className="px mc-title text-xs text-yellow-400 sm:text-sm">
                Loading Team Dashboard...
              </p>
              <div className="mc-xp mt-5">
                <div className="mc-xp-load" />
              </div>
              <p className="mt-3 text-[21px] text-gray-300">
                Fetching your squad profile &amp; verification status
              </p>
            </div>
          </div>
        </div>
      )}

      <MinecraftAlertModal
        isOpen={alertModal.isOpen}
        title={alertModal.title}
        message={alertModal.message}
        type={alertModal.type}
        confirmText={alertModal.confirmText}
        onConfirm={alertModal.onConfirm}
        onClose={closeAlert}
      />

      <Footer />
    </div>
  );
}
