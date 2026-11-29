import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, FileText, MapPin, Phone, Users } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MinecraftAlertModal from '../components/MinecraftAlertModal';
import {
  McCube,
  PIXEL_ICONS,
  PixelAvatar,
  PixelSvg,
  TEAM_SKINS,
} from '../components/MinecraftScene';
import {
  callGasApi,
  formatApiError,
  uploadDocumentToDrive,
  uploadImageToDrive,
} from '../lib/api';
import { useToast } from '../components/ToastProvider';
import { triggerPixelConfetti } from '../components/PixelConfetti';
import { ASSETS } from '../lib/assets';
import { handleImgErrorRetry } from '../lib/assetLoader';
import { getEventBySlug, ROBOMANIA_EVENTS } from '../lib/eventsData';

const EVENT_NAME = 'ROBOMANIA 2K27';
const FEE_INR = 150;

const MIN_TEAM_LEN = 3;
const MAX_TEAM_LEN = 30;
const MAX_FILE_BYTES = 10485760;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const ALLOWED_ABSTRACT_ACCEPT =
  '.pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,image/png,image/jpeg,image/webp';
const ALLOWED_ABSTRACT_EXTENSIONS = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.png', '.jpg', '.jpeg', '.webp'];

interface StepDef {
  id: StepId;
  label: string;
  accent: string;
}

type StepId =
  | 'teamInfo'
  | 'lead'
  | 'member1'
  | 'member2'
  | 'member3'
  | 'member4'
  | 'abstract'
  | 'payment';

const STEP_CONFIG: Record<StepId, { label: string; accent: string }> = {
  teamInfo: { label: 'Team Info', accent: '#9aa0a6' },
  lead: { label: 'Team Lead', accent: '#e5484d' },
  member1: { label: 'Member 1', accent: '#4c8dff' },
  member2: { label: 'Member 2', accent: '#f2b705' },
  member3: { label: 'Member 3', accent: '#55c038' },
  member4: { label: 'Member 4', accent: '#b074ff' },
  abstract: { label: 'Abstract', accent: '#55ffff' },
  payment: { label: 'Payment', accent: '#ff6fae' },
};

const NAME_RE = /^[A-Za-z][A-Za-z .'-]*$/;
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const PHONE_RE = /^[6-9]\d{9}$/;
const CITY_RE = /^[A-Za-z][A-Za-z .'-]*$/;
const TEAM_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9 ._'-]*$/;

interface RegFormData {
  teamSize: 2 | 3 | 4 | 5;
  eventName: string;
  teamName: string;
  city: string;
  college: string;
  state: string;
  leadEmail: string;
  leadGender: string;
  leadMobile: string;
  leadName: string;
  m1Email: string;
  m1Gender: string;
  m1Mobile: string;
  m1Name: string;
  m2Email: string;
  m2Gender: string;
  m2Mobile: string;
  m2Name: string;
  m3Email: string;
  m3Gender: string;
  m3Mobile: string;
  m3Name: string;
  m4Email: string;
  m4Gender: string;
  m4Mobile: string;
  m4Name: string;
  password: string;
  confirmPassword: string;
  abstractFile: File | null;
  abstractUrl: string;
  paymentScreenshot: File | null;
  receiptUrl: string;
  transactionId: string;
}

const validatePersonName = (val: string): string | null => {
  const t = val.trim();
  if (!t) return 'Full name is required';
  if (t.length < 3) return 'Name must be at least 3 characters';
  return NAME_RE.test(t) ? null : "Use letters only (spaces, . ' - allowed)";
};

const validateEmail = (val: string): string | null => {
  const t = val.trim();
  if (!t) return 'Email is required';
  return EMAIL_RE.test(t) ? null : 'Enter a valid email like name@example.com';
};

const validateMobile = (val: string): string | null => {
  const t = val.trim();
  if (!t) return 'Mobile number is required';
  if (t.length !== 10) return 'Mobile number must be 10 digits';
  return PHONE_RE.test(t) ? null : 'Enter a valid Indian number (starts with 6-9)';
};

const validatePassword = (val: string): string | null => {
  if (!val.trim()) return 'Password is required';
  if (val.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Za-z]/.test(val) || !/\d/.test(val)) {
    return 'Password must contain a letter and a number';
  }
  return null;
};

const validateCollege = (val: string): string | null => {
  const t = val.trim();
  if (!t) return 'College name is required';
  if (t.length < 3) return 'Enter the full college name';
  return /[A-Za-z]{3}/.test(t) ? null : 'Enter a valid college name';
};

const validateCityOrState = (val: string): string | null => {
  const t = val.trim();
  if (!t) return 'City is required';
  if (t.length < 2) return 'Enter a valid city';
  return CITY_RE.test(t) ? null : 'Use letters only';
};

const validateTeamName = (val: string): string | null => {
  const t = val.trim();
  if (!t) return 'Team name is required';
  if (t.length < MIN_TEAM_LEN) return `Team name must be at least ${MIN_TEAM_LEN} characters`;
  if (t.length > MAX_TEAM_LEN) return `Team name can be at most ${MAX_TEAM_LEN} characters`;
  return TEAM_NAME_RE.test(t) ? null : "Use letters, numbers, spaces, . _ ' - only";
};

function sanitizeInput(name: string, val: string): string {
  if (/Mobile$/.test(name)) {
    let digits = val.replace(/\D/g, '');
    if (digits.length > 10 && digits.startsWith('91')) digits = digits.slice(2);
    if (digits.length > 10 && digits.startsWith('0')) digits = digits.slice(1);
    return digits.slice(0, 10);
  }
  if (/Email$/.test(name)) return val.replace(/\s/g, '').slice(0, 100);
  if (/^(lead|m[1234])Name$/.test(name)) {
    return val.replace(/[^A-Za-z .'-]/g, '').replace(/^\s+/, '').replace(/\s{2,}/g, ' ').slice(0, 60);
  }
  if (name === 'teamName') {
    return val
      .replace(/[^A-Za-z0-9 ._'-]/g, '')
      .replace(/^\s+/, '')
      .replace(/\s{2,}/g, ' ')
      .slice(0, MAX_TEAM_LEN);
  }
  if (name === 'city' || name === 'state') {
    return val.replace(/[^A-Za-z .'-]/g, '').replace(/^\s+/, '').replace(/\s{2,}/g, ' ').slice(0, 50);
  }
  if (name === 'college') return val.replace(/^\s+/, '').replace(/\s{2,}/g, ' ').slice(0, 100);
  if (name === 'receiptUrl') return val.trimStart();
  if (name === 'password' || name === 'confirmPassword') return val.replace(/\s/g, '').slice(0, 64);
  return val;
}

type PrefixKey = 'lead' | 'm1' | 'm2' | 'm3' | 'm4';

const getMemberPrefixes = (size: number): PrefixKey[] =>
  size === 5
    ? ['lead', 'm1', 'm2', 'm3', 'm4']
    : size === 4
      ? ['lead', 'm1', 'm2', 'm3']
      : size === 3
        ? ['lead', 'm1', 'm2']
        : ['lead', 'm1'];

function validateStep(
  stepId: StepId,
  data: RegFormData,
  teamSize: number,
  requiresAbstract: boolean
): Record<string, string> {
  const errs: Record<string, string> = {};
  const setErr = (k: string, msg: string | null) => {
    if (msg) errs[k] = msg;
  };

  const validatePerson = (prefix: PrefixKey) => {
    const all = getMemberPrefixes(teamSize);
    const earlier = all.slice(0, all.indexOf(prefix));
    const nameKey = `${prefix}Name` as keyof RegFormData;
    const emailKey = `${prefix}Email` as keyof RegFormData;
    const mobileKey = `${prefix}Mobile` as keyof RegFormData;

    setErr(nameKey, validatePersonName(String(data[nameKey])));

    let emailErr = validateEmail(String(data[emailKey]));
    if (
      !emailErr &&
      earlier.some(
        (p) =>
          String(data[`${p}Email` as keyof RegFormData]).trim().toLowerCase() ===
          String(data[emailKey]).trim().toLowerCase()
      )
    ) {
      emailErr = 'This email is already used by another team member';
    }
    setErr(emailKey, emailErr);

    let mobileErr = validateMobile(String(data[mobileKey]));
    if (
      !mobileErr &&
      earlier.some(
        (p) =>
          String(data[`${p}Mobile` as keyof RegFormData]).trim() ===
          String(data[mobileKey]).trim()
      )
    ) {
      mobileErr = 'This number is already used by another team member';
    }
    setErr(mobileKey, mobileErr);
  };

  switch (stepId) {
    case 'teamInfo':
      if (!data.eventName.trim()) setErr('eventName', 'Please select an event');
      setErr('teamName', validateTeamName(data.teamName));
      setErr('college', validateCollege(data.college));
      setErr('city', validateCityOrState(data.city));
      if (data.state) setErr('state', validateCityOrState(data.state));
      break;
    case 'lead':
      validatePerson('lead');
      setErr('password', validatePassword(data.password));
      if (!data.confirmPassword.trim()) {
        setErr('confirmPassword', 'Please confirm your password');
      } else if (data.password !== data.confirmPassword) {
        setErr('confirmPassword', 'Passwords do not match');
      }
      break;
    case 'member1':
      validatePerson('m1');
      break;
    case 'member2':
      if (teamSize >= 3) validatePerson('m2');
      break;
    case 'member3':
      if (teamSize >= 4) validatePerson('m3');
      break;
    case 'member4':
      if (teamSize === 5) validatePerson('m4');
      break;
    case 'abstract':
      if (requiresAbstract && !data.abstractFile && !data.abstractUrl) {
        errs.abstractFile = 'Abstract upload is required for The Innovation Challenge';
      }
      break;
    case 'payment':
      if (!data.paymentScreenshot && !data.receiptUrl) {
        errs.paymentScreenshot = 'Payment screenshot image is required';
      }
      if (!data.transactionId.trim()) {
        errs.transactionId = 'Transaction ID is required';
      }
      break;
  }

  return errs;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const TAB_VARIANTS = {
  tabIn: (dir: number) => ({ opacity: 0, x: dir * 28 }),
  tabShow: { opacity: 1, x: 0, transition: { duration: 0.28, ease: EASE } },
  tabOut: (dir: number) => ({ opacity: 0, x: dir * -28, transition: { duration: 0.15 } }),
};

const BTN_MOTION = {
  rest: { y: 0 },
  hover: { y: -2 },
  tap: { y: 3 },
};

const SHAKE_ANIM = { x: [0, -6, 6, -4, 4, 0] };

const REGISTER_CSS = `
.hf4 { --accent:#d98a1c; font-family:'VT323', ui-monospace, monospace; font-size:22px; color:#f3e6d3; }
.hf4 .px { font-family:'Press Start 2P', ui-monospace, monospace; letter-spacing:0; }
.hf4 *, .hf4 *::before, .hf4 *::after { box-sizing:border-box; }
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
.hf4 .mc-aside {
  position:relative; border-bottom:4px solid #000;
  background:linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.5)), repeating-conic-gradient(#6b4a2b 0 25%, #5f4125 0 50%) 0 0 / 32px 32px;
}
@media (min-width:1024px) { .hf4 .mc-aside { border-bottom:0; border-right:4px solid #000; } }
.hf4 .mc-step {
  position:relative; flex:0 0 auto; display:flex; align-items:center; gap:10px; cursor:pointer; text-align:left;
  color:#e6d3bd; padding:11px 12px; background:#3d291b; border:3px solid #000;
  box-shadow: inset 3px 3px 0 #6e4e36, inset -3px -3px 0 #21140b;
  transition:transform .12s ease, background-color .1s, color .1s;
}
.hf4 .mc-step .label { font-family:'Press Start 2P', monospace; font-size:10px; line-height:1.3; white-space:nowrap; }
.hf4 .mc-step .swatch {
  width:18px; height:18px; flex:0 0 18px; background:var(--slot); border:2px solid #000;
  box-shadow: inset 3px 3px 0 rgba(255,255,255,.45), inset -3px -3px 0 rgba(0,0,0,.35);
}
.hf4 .mc-step:hover { background:#523724; color:#fff8eb; transform:translateX(3px); }
.hf4 .mc-step.on {
  background:var(--slot); color:#fff; text-shadow:2px 2px 0 rgba(0,0,0,.6);
  box-shadow: inset 3px 3px 0 rgba(255,255,255,.4), inset -3px -3px 0 rgba(0,0,0,.35), 0 0 0 3px #fff; transform:none;
}
.hf4 .mc-step.on .swatch { background:#fff; }
.hf4 .mc-step:focus-visible { outline:3px solid #fff; outline-offset:3px; }
.hf4 .mc-check { margin-left:auto; color:#f6bd58; filter:drop-shadow(2px 2px 0 #000); }
@media (max-width:1023px) {
  .hf4 .mc-step:hover { transform:translateY(-2px); }
  .hf4 .mc-step { padding:10px 10px; }
  .hf4 .mc-step .label { font-size:9px; }
}
.hf4 .mc-xp {
  position:relative; height:18px; background:#160e08; border:3px solid #000;
  box-shadow: inset 2px 2px 0 #0a0502, inset -2px -2px 0 #523622; overflow:hidden;
}
.hf4 .mc-xp-fill {
  position:relative; height:100%; background:#d99326;
  box-shadow: inset 0 3px 0 rgba(255,255,255,.45), inset 0 -3px 0 rgba(0,0,0,.3); overflow:hidden;
}
.hf4 .mc-xp-fill::after {
  content:""; position:absolute; top:0; bottom:0; width:40px; left:-40px;
  background:linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent);
  animation:mc-sheen 2.6s linear infinite;
}
@keyframes mc-sheen { to { left:110%; } }
.hf4 .mc-xp-ticks {
  position:absolute; inset:0;
  background:repeating-linear-gradient(90deg, transparent 0, transparent calc(var(--seg) - 3px), #000 calc(var(--seg) - 3px), #000 var(--seg));
  pointer-events:none;
}
.hf4 .mc-label { display:block; margin-bottom:6px; color:#f5e9d6; font-size:22px; line-height:1.1; }
.hf4 .mc-input {
  display:block; width:100%; min-height:48px; border-radius:0; outline:none;
  background:#160e08; color:#fff7e6; font:inherit; font-size:23px; line-height:1.15; padding:9px 12px;
  border:3px solid #000; box-shadow: inset 3px 3px 0 #0a0502, inset -3px -3px 0 #523622;
  caret-color:var(--accent); transition:box-shadow .12s;
}
.hf4 .mc-input::placeholder { color:#8f7763; }
.hf4 .mc-input:focus {
  outline:3px solid var(--accent); outline-offset:2px;
  box-shadow: inset 3px 3px 0 #0a0502, inset -3px -3px 0 #523622, 0 0 18px -2px var(--accent);
}
.hf4 .mc-input.err { border-color:#d23232; }
.hf4 select.mc-input {
  appearance:none; -webkit-appearance:none; padding-right:42px; cursor:pointer;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'><path fill='%23ffffff' d='M1 2h6v1H6v1H5v1H4v1H3V5H2V4H1z'/></svg>");
  background-repeat:no-repeat; background-position:right 12px center; background-size:18px 18px;
}
.hf4 select.mc-input option { background:#21150d; color:#fff7e6; }
.hf4 textarea.mc-input { resize:vertical; min-height:200px; }
.hf4 input[type=file].mc-input { padding:8px; cursor:pointer; font-size:20px; }
.hf4 input[type=file].mc-input::file-selector-button {
  font-family:'Press Start 2P', monospace; font-size:10px; margin-right:12px; padding:10px 12px; cursor:pointer;
  background:var(--accent); color:#fff; border:3px solid #000; text-shadow:2px 2px 0 rgba(0,0,0,.5);
  box-shadow: inset 3px 3px 0 rgba(255,255,255,.4), inset -3px -3px 0 rgba(0,0,0,.35);
}
.hf4 .mc-error { color:#ff7b7b; margin-top:6px; font-size:21px; line-height:1.1; }
.hf4 .mc-error::before { content:"! "; }
.hf4 .mc-hint { color:#b5997e; margin-top:6px; font-size:20px; line-height:1.1; }
.hf4 .mc-ok { color:#f6bd58; margin-top:6px; font-size:20px; word-break:break-all; }
.hf4 .mc-btn {
  display:inline-flex; align-items:center; justify-content:center; gap:10px; cursor:pointer;
  font-family:'Press Start 2P', monospace; font-size:11px; line-height:1.4; color:#fff7e6; text-align:center;
  padding:16px 22px; min-height:52px; background:#8c5628; border:3px solid #000; border-radius:0;
  text-shadow:2px 2px 0 #381d08;
  box-shadow: inset 3px 3px 0 #c78b52, inset -3px -3px 0 #522e12;
  transition:background-color .1s;
}
.hf4 .mc-btn:hover:not(:disabled) {
  background:#a66933; box-shadow: inset 3px 3px 0 #dfa368, inset -3px -3px 0 #5c3414;
}
.hf4 .mc-btn:focus-visible { outline:3px solid #fff; outline-offset:3px; }
.hf4 .mc-btn:disabled {
  cursor:not-allowed; color:#9e8d7f; text-shadow:none; background:#47392e;
  box-shadow: inset 3px 3px 0 #615043, inset -3px -3px 0 #2b211a;
}
.hf4 .mc-btn.green {
  background:#c97a16; box-shadow: inset 3px 3px 0 #f6bd58, inset -3px -3px 0 #7a4408; text-shadow:2px 2px 0 #4a2604;
}
.hf4 .mc-btn.green:hover:not(:disabled) {
  background:#de8c22; box-shadow: inset 3px 3px 0 #ffd278, inset -3px -3px 0 #7a4408;
}
.hf4 .mc-btn.on {
  background:#c97a16; box-shadow: inset 3px 3px 0 #f6bd58, inset -3px -3px 0 #7a4408, 0 0 0 3px #fff; text-shadow:2px 2px 0 #4a2604;
}
.hf4 .mc-note {
  background:#2b2307; border:3px solid #f0b90b; color:#ffe27a; padding:10px 14px;
  font-size:22px; line-height:1.15; box-shadow: inset 3px 3px 0 rgba(255,255,255,.08);
}
.hf4 .mc-note a { color:#ffe27a; text-decoration:underline; text-underline-offset:3px; }
.hf4 .mc-note a:hover { color:#fff; }
.hf4 .mc-panel {
  background:#1e130c; border:3px solid #000;
  box-shadow: inset 3px 3px 0 #0f0804, inset -3px -3px 0 #4c321f;
}
.hf4 .mc-title { text-shadow:3px 3px 0 #000; }
.hf4 .no-scrollbar { scrollbar-width:none; -ms-overflow-style:none; }
.hf4 .no-scrollbar::-webkit-scrollbar { display:none; }
@media (max-width:640px) {
  .hf4 { font-size:21px; }
  .hf4 .mc-btn { padding:14px 14px; font-size:10px; }
}
@media (prefers-reduced-motion: reduce) {
  .hf4 *, .hf4 *::before, .hf4 *::after { transition:none !important; animation:none !important; }
}
`;

function McBtn({
  className = '',
  disabled,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { className?: string }) {
  return (
    <motion.button
      variants={BTN_MOTION}
      initial={false}
      whileHover={disabled ? undefined : 'hover'}
      whileTap={disabled ? undefined : 'tap'}
      disabled={disabled}
      className={`mc-btn ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}

function StepArrow({ dir = 1 }: { dir?: number }) {
  return (
    <motion.span
      className="inline-flex"
      variants={{ rest: { x: 0 }, hover: { x: dir * 4 } }}
      transition={{ duration: 0.15 }}
    >
      <PixelSvg d={PIXEL_ICONS.arrowRight} size={14} flip={dir < 0} />
    </motion.span>
  );
}

function PartySlot({ joined, hair, skin }: { joined: boolean; hair: string; skin: string }) {
  return (
    <motion.div
      initial={false}
      animate={
        joined
          ? { y: [0, -10, 0], filter: 'grayscale(0) brightness(1)' }
          : { y: 0, filter: 'grayscale(1) brightness(0.55)' }
      }
      transition={{ duration: 0.45 }}
    >
      <PixelAvatar hair={hair} skin={skin} size={44} />
    </motion.div>
  );
}

function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <motion.p
      className="mc-error"
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.p>
  );
}

interface TextFieldProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
  hint?: string;
  className?: string;
  labelAction?: React.ReactNode;
  maxLength?: number;
  autoComplete?: string;
  placeholder?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
}

function TextField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  required = true,
  hint,
  className = '',
  labelAction,
  ...rest
}: TextFieldProps) {
  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={name} className="mc-label">
          {label}
          {required && <span className="text-red-400"> *</span>}
        </label>
        {labelAction}
      </div>
      <motion.input
        id={name}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        required={required}
        className={`mc-input ${error ? 'err' : ''}`}
        animate={error ? SHAKE_ANIM : { x: 0 }}
        transition={{ duration: 0.35 }}
        {...rest}
      />
      {error && <FieldError>{error}</FieldError>}
      {hint && !error && <p className="mc-hint">{hint}</p>}
    </div>
  );
}

function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  error,
  required = false,
  className = '',
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: Array<{ value: string; text: string }>;
  error?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mc-label">
        {label}
        {required && <span className="text-red-400"> *</span>}
      </label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className={`mc-input ${error ? 'err' : ''}`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.text}
          </option>
        ))}
      </select>
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
}

function FileField({
  label,
  name,
  onChange,
  file,
  error,
  fileError,
  accept = ALLOWED_MIME_TYPES.join(','),
  hint = 'PNG, JPG, JPEG or WEBP. Maximum file size: 10MB',
  className = '',
}: {
  label: string;
  name: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  file: File | null;
  error?: string;
  fileError?: string | null;
  accept?: string;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mc-label">
        {label}
      </label>
      <motion.input
        id={name}
        type="file"
        name={name}
        onChange={onChange}
        accept={accept}
        className={`mc-input ${error || fileError ? 'err' : ''}`}
        animate={error || fileError ? SHAKE_ANIM : { x: 0 }}
        transition={{ duration: 0.35 }}
      />
      {fileError && <FieldError>{fileError}</FieldError>}
      {error && !fileError && <FieldError>{error}</FieldError>}
      {file && <p className="mc-ok">Selected: {file.name}</p>}
      <p className="mc-hint">{hint}</p>
    </div>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2
      className="px mc-title mb-5 text-sm leading-relaxed sm:text-lg"
      style={{ color: 'var(--accent)' }}
    >
      {children}
    </h2>
  );
}

function MemberFields({
  prefix,
  title,
  formData,
  errors,
  onChange,
  onBlur,
  swapEmailMobile = false,
  children,
}: {
  prefix: PrefixKey;
  title: string;
  formData: RegFormData;
  errors: Record<string, string>;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  swapEmailMobile?: boolean;
  children?: React.ReactNode;
}) {
  const nameInput = (
    <TextField
      key="name"
      label="Full Name"
      name={`${prefix}Name`}
      value={String(formData[`${prefix}Name` as keyof RegFormData])}
      onChange={onChange}
      onBlur={onBlur}
      error={errors[`${prefix}Name`]}
      autoComplete="off"
      maxLength={60}
      placeholder="Full name"
    />
  );

  const emailInput = (
    <TextField
      key="email"
      label="Email"
      type="email"
      name={`${prefix}Email`}
      value={String(formData[`${prefix}Email` as keyof RegFormData])}
      onChange={onChange}
      onBlur={onBlur}
      error={errors[`${prefix}Email`]}
      autoComplete="off"
      maxLength={100}
      placeholder="name@example.com"
    />
  );

  const mobileInput = (
    <TextField
      key="mobile"
      label="Mobile"
      type="tel"
      inputMode="numeric"
      name={`${prefix}Mobile`}
      value={String(formData[`${prefix}Mobile` as keyof RegFormData])}
      onChange={onChange}
      onBlur={onBlur}
      error={errors[`${prefix}Mobile`]}
      autoComplete="off"
      maxLength={10}
      placeholder="10-digit number"
    />
  );

  const genderSelect = (
    <SelectField
      label="Gender"
      name={`${prefix}Gender`}
      value={String(formData[`${prefix}Gender` as keyof RegFormData])}
      onChange={onChange}
      options={[
        { value: 'M', text: 'Male' },
        { value: 'F', text: 'Female' },
        { value: 'O', text: 'Other' },
      ]}
    />
  );

  return (
    <div>
      <SectionHeading>{title}</SectionHeading>
      <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
        {nameInput}
        {swapEmailMobile ? (
          <>
            {mobileInput}
            {emailInput}
            {genderSelect}
            {children}
          </>
        ) : (
          <>
            {emailInput}
            {mobileInput}
            {children}
            {genderSelect}
          </>
        )}
      </div>
    </div>
  );
}

export default function Register() {
  const { eventSlug } = useParams<{ eventSlug?: string }>();
  const activeEvent = getEventBySlug(eventSlug);
  const requiresAbstract = Boolean(activeEvent?.requiresAbstract);

  const [teamSize, setTeamSize] = useState<2 | 3 | 4 | 5>(4);
  const [currentTab, setCurrentTab] = useState<StepId>('teamInfo');
  const [formData, setFormData] = useState<RegFormData>({
    teamSize: 4,
    eventName: activeEvent?.officialName || '',
    teamName: '',
    city: '',
    college: '',
    state: 'Odisha',
    leadEmail: '',
    leadGender: 'M',
    leadMobile: '',
    leadName: '',
    m1Email: '',
    m1Gender: 'M',
    m1Mobile: '',
    m1Name: '',
    m2Email: '',
    m2Gender: 'M',
    m2Mobile: '',
    m2Name: '',
    m3Email: '',
    m3Gender: 'M',
    m3Mobile: '',
    m3Name: '',
    m4Email: '',
    m4Gender: 'M',
    m4Mobile: '',
    m4Name: '',
    password: '',
    confirmPassword: '',
    abstractFile: null,
    abstractUrl: '',
    paymentScreenshot: null,
    receiptUrl: '',
    transactionId: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [fileErrors, setFileErrors] = useState<Record<string, string | null>>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const nextEventName = activeEvent?.officialName || '';
    setFormData((prev) => ({
      ...prev,
      eventName: nextEventName,
      ...(activeEvent?.requiresAbstract ? {} : { abstractFile: null, abstractUrl: '' }),
    }));
    setErrors({});
    setFileErrors({});
    setCurrentTab('teamInfo');
  }, [activeEvent?.slug, activeEvent?.officialName, activeEvent?.requiresAbstract]);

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

  const shellRef = useRef<HTMLDivElement | null>(null);
  const tabListRef = useRef<HTMLDivElement | null>(null);
  const prevStepIndexRef = useRef(0);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    let active = true;
    const markReady = () => active && setFontsReady(true);
    const fontApi = typeof document !== 'undefined' ? document.fonts : null;
    const loadFonts = fontApi
      ? Promise.all([fontApi.load("1em 'Press Start 2P'"), fontApi.load('1em VT323')])
      : Promise.resolve();
    const fallback = new Promise<void>((res) => setTimeout(res, 1200));
    Promise.race([loadFonts, fallback]).then(() => setTimeout(markReady, 80));
    return () => {
      active = false;
    };
  }, []);

  const scrollToShell = () => {
    shellRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFieldChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name } = e.target;
    if (e.target instanceof HTMLInputElement && e.target.files) {
      const file = e.target.files[0];
      if (!file) return;

      if (name === 'abstractFile') {
        const lowerName = file.name.toLowerCase();
        const hasAllowedExt = ALLOWED_ABSTRACT_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
        if (!hasAllowedExt) {
          const msg = 'Upload a PDF, DOC, DOCX, PPT, PPTX, PNG, JPG, or WEBP abstract file';
          setFileErrors((prev) => ({ ...prev, [name]: msg }));
          toast.error(msg, 'INVALID ABSTRACT FILE');
          e.target.value = '';
          return;
        }
        if (file.size > MAX_FILE_BYTES) {
          const msg = `Abstract file must be less than 10MB. Current size: ${(file.size / 1048576).toFixed(2)}MB`;
          setFileErrors((prev) => ({ ...prev, [name]: msg }));
          toast.error(msg, 'FILE TOO LARGE');
          e.target.value = '';
          return;
        }
        setFileErrors((prev) => ({ ...prev, [name]: null }));
        setFormData((prev) => ({
          ...prev,
          abstractFile: file,
          abstractUrl: '',
        }));
      } else {
        if (!ALLOWED_MIME_TYPES.includes(file.type)) {
          const msg = 'Only JPG, PNG or WEBP images are allowed';
          setFileErrors((prev) => ({ ...prev, [name]: msg }));
          toast.error(msg, 'INVALID FILE TYPE');
          e.target.value = '';
          return;
        }
        if (file.size > MAX_FILE_BYTES) {
          const msg = `File size must be less than 10MB. Current size: ${(file.size / 1048576).toFixed(2)}MB`;
          setFileErrors((prev) => ({
            ...prev,
            [name]: msg,
          }));
          toast.error(msg, 'FILE TOO LARGE');
          e.target.value = '';
          return;
        }
        setFileErrors((prev) => ({ ...prev, [name]: null }));
        setFormData((prev) => ({
          ...prev,
          [name]: file,
          ...(name === 'paymentScreenshot' ? { receiptUrl: '' } : {}),
        }));
      }
    } else {
      const value = e.target.value;
      setFormData((prev) => ({ ...prev, [name]: sanitizeInput(name, value) }));
    }
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'file' || !value) return;
    const stepErrs = validateStep(currentTab, formData, teamSize, requiresAbstract);
    if (stepErrs[name]) {
      setErrors((prev) => ({ ...prev, [name]: stepErrs[name] }));
    }
  };

  const handleTeamSizeSelect = (size: 2 | 3 | 4 | 5) => {
    setTeamSize(size);
    setFormData((prev) => ({ ...prev, teamSize: size }));
    if (size < 3 && currentTab === 'member2') setCurrentTab('member1');
    else if (size < 4 && currentTab === 'member3') setCurrentTab('member2');
    else if (size < 5 && currentTab === 'member4') setCurrentTab('member3');
  };

  const steps: StepDef[] = [
    { id: 'teamInfo', ...STEP_CONFIG.teamInfo },
    { id: 'lead', ...STEP_CONFIG.lead },
    { id: 'member1', ...STEP_CONFIG.member1 },
    ...(teamSize >= 3 ? [{ id: 'member2' as StepId, ...STEP_CONFIG.member2 }] : []),
    ...(teamSize >= 4 ? [{ id: 'member3' as StepId, ...STEP_CONFIG.member3 }] : []),
    ...(teamSize === 5 ? [{ id: 'member4' as StepId, ...STEP_CONFIG.member4 }] : []),
    ...(requiresAbstract ? [{ id: 'abstract' as StepId, ...STEP_CONFIG.abstract }] : []),
    { id: 'payment', ...STEP_CONFIG.payment },
  ];

  const validateAllSteps = () => {
    const allErrors: Record<string, string> = {};
    let firstErrorTab: StepId | null = null;
    steps.forEach((step) => {
      const stepErrs = validateStep(step.id, formData, teamSize, requiresAbstract);
      if (!firstErrorTab && Object.keys(stepErrs).length > 0) {
        firstErrorTab = step.id;
      }
      Object.assign(allErrors, stepErrs);
    });
    setErrors(allErrors);
    return { isValid: Object.keys(allErrors).length === 0, firstErrorTab };
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateAllSteps();
    if (!check.isValid && check.firstErrorTab) {
      setCurrentTab(check.firstErrorTab);
      scrollToShell();
      toast.error('Please fix the highlighted fields before submitting.', 'INCOMPLETE FORM');
    } else {
      setAgreed(false);
      setConfirmOpen(true);
    }
  };

  const handleConfirmSubmit = async () => {
    if (!agreed || !activeEvent) return;
    setSubmitting(true);
    try {
      let abstractUrl = formData.abstractUrl ? formData.abstractUrl.trim() : '';
      if (requiresAbstract && formData.abstractFile && !abstractUrl) {
        try {
          const uploadedAbstract = await uploadDocumentToDrive(
            formData.abstractFile,
            `abstract_${formData.teamName.trim().replace(/\s+/g, '_')}_${Date.now()}_${formData.abstractFile.name}`,
            'abstracts'
          );
          abstractUrl = uploadedAbstract.driveUrl || uploadedAbstract.imageUrl;
          setFormData((prev) => ({ ...prev, abstractUrl }));
        } catch (err) {
          const msg = formatApiError(err, 'Unknown error');
          setConfirmOpen(false);
          toast.error(`Failed to upload abstract: ${msg}`, 'ABSTRACT UPLOAD FAILED');
          showAlert(
            `Failed to upload abstract file: ${msg}`,
            'ABSTRACT UPLOAD FAILED',
            'error'
          );
          setSubmitting(false);
          return;
        }
      }

      if (requiresAbstract && !abstractUrl) {
        setConfirmOpen(false);
        toast.warning('Abstract upload is required for The Innovation Challenge.', 'ABSTRACT REQUIRED');
        showAlert(
          'Please upload your Abstract file for The Innovation Challenge before submitting.',
          'ABSTRACT REQUIRED',
          'warning'
        );
        setSubmitting(false);
        return;
      }

      let receiptUrl = formData.receiptUrl ? formData.receiptUrl.trim() : '';
      let receiptFileId = '';
      if (formData.paymentScreenshot && !receiptUrl) {
        try {
          const uploaded = await uploadImageToDrive(
            formData.paymentScreenshot,
            `receipt_${Date.now()}.webp`,
            'receipts'
          );
          receiptUrl = uploaded.imageUrl || uploaded.driveUrl;
          receiptFileId = uploaded.fileId || '';
          setFormData((prev) => ({ ...prev, receiptUrl }));
        } catch (err) {
          const msg = formatApiError(err, 'Unknown error');
          setConfirmOpen(false);
          toast.error(`Failed to upload payment screenshot: ${msg}`, 'UPLOAD FAILED');
          showAlert(
            `Failed to upload payment screenshot: ${msg}`,
            'UPLOAD FAILED',
            'error'
          );
          setSubmitting(false);
          return;
        }
      }

      if (!receiptUrl) {
        setConfirmOpen(false);
        toast.warning('Payment screenshot is required before submitting.', 'SCREENSHOT REQUIRED');
        showAlert(
          'Payment screenshot is required. Please upload your payment screenshot before submitting.',
          'SCREENSHOT REQUIRED',
          'warning'
        );
        setSubmitting(false);
        return;
      }

      const players = [
        {
          name: formData.leadName.trim(),
          email: formData.leadEmail.trim(),
          phone: formData.leadMobile.trim(),
          gender: formData.leadGender,
          is_leader: true,
        },
        {
          name: formData.m1Name.trim(),
          email: formData.m1Email.trim(),
          phone: formData.m1Mobile.trim(),
          gender: formData.m1Gender,
          is_leader: false,
        },
      ];

      if (formData.teamSize >= 3) {
        players.push({
          name: formData.m2Name.trim(),
          email: formData.m2Email.trim(),
          phone: formData.m2Mobile.trim(),
          gender: formData.m2Gender,
          is_leader: false,
        });
      }

      if (formData.teamSize >= 4) {
        players.push({
          name: formData.m3Name.trim(),
          email: formData.m3Email.trim(),
          phone: formData.m3Mobile.trim(),
          gender: formData.m3Gender,
          is_leader: false,
        });
      }

      if (formData.teamSize === 5) {
        players.push({
          name: formData.m4Name.trim(),
          email: formData.m4Email.trim(),
          phone: formData.m4Mobile.trim(),
          gender: formData.m4Gender,
          is_leader: false,
        });
      }

      // Send a guaranteed non-null abstract value so legacy or updated GAS backends never raise an abstract null error
      const safeAbstractField = requiresAbstract
        ? abstractUrl
        : `Not applicable for ${activeEvent.officialName} — Abstract submission is exclusively required for The Innovation Challenge event at ROBOMANIA 2K27.`;

      const payload = {
        team_name: formData.teamName.trim(),
        theme: activeEvent.officialName,
        city: formData.city.trim(),
        college: formData.college.trim(),
        state: formData.state ? formData.state.trim() : 'Odisha',
        shared_password: formData.password,
        payment_transaction_id: formData.transactionId.trim(),
        receipt_url: receiptUrl,
        receipt_file_id: receiptFileId,
        ppt_link: requiresAbstract ? abstractUrl : '',
        abstract_url: requiresAbstract ? abstractUrl : '',
        abstract: safeAbstractField,
        video_link: '',
        players,
      };

      const resJson = await callGasApi<{
        team_id?: string;
        team_name?: string;
        message?: string;
      }>('registerTeam', payload);

      const successMsg =
        resJson.message ||
        `Registration successful for ${activeEvent.officialName}! Team: ${resJson.team_name || formData.teamName} (ID: ${resJson.team_id})`;

      triggerPixelConfetti('celebration');
      toast.success(successMsg, 'SQUAD REGISTERED!');
      showAlert(
        successMsg,
        'REGISTRATION SUCCESSFUL!',
        'success',
        () => navigate('/events'),
        'EXPLORE EVENTS'
      );
    } catch (err) {
      const errMsg = formatApiError(
        err,
        'Registration failed. Please check your submission and try again.'
      );
      toast.error(errMsg, 'REGISTRATION FAILED');
      showAlert(errMsg, 'REGISTRATION FAILED', 'error');
    } finally {
      setSubmitting(false);
      setConfirmOpen(false);
    }
  };

  const navigateStep = (dir: 'next' | 'prev') => {
    if (dir === 'next') {
      const stepErrs = validateStep(currentTab, formData, teamSize, requiresAbstract);
      if (Object.keys(stepErrs).length > 0) {
        setErrors(stepErrs);
        const firstErr = Object.values(stepErrs)[0];
        toast.error(firstErr || 'Please fill in all required fields.', 'CHECK DETAILS');
        return;
      }
      setErrors({});
    }
    const idx = steps.findIndex((s) => s.id === currentTab);
    if (dir === 'next' && idx < steps.length - 1) {
      setCurrentTab(steps[idx + 1].id);
      scrollToShell();
    } else if (dir === 'prev' && idx > 0) {
      setCurrentTab(steps[idx - 1].id);
      scrollToShell();
    }
  };

  const currentIdx = Math.max(0, steps.findIndex((s) => s.id === currentTab));
  const currentStep = steps[currentIdx] || steps[0];
  const isLastStep = currentTab === steps[steps.length - 1].id;
  const progressPct = ((currentIdx + 1) / steps.length) * 100;
  const transitionDir = currentIdx >= prevStepIndexRef.current ? 1 : -1;

  useEffect(() => {
    prevStepIndexRef.current = currentIdx;
  }, [currentIdx]);

  const isStepDone = (id: StepId) =>
    Object.keys(validateStep(id, formData, teamSize, requiresAbstract)).length === 0;

  const partyStatus = getMemberPrefixes(teamSize).map((p) => ({
    id: p,
    joined: !validatePersonName(String(formData[`${p}Name` as keyof RegFormData])),
  }));
  const joinedCount = partyStatus.filter((m) => m.joined).length;

  useEffect(() => {
    const el = tabListRef.current;
    const activeBtn = el?.querySelector<HTMLElement>('[data-active="true"]');
    if (el && activeBtn && el.scrollWidth > el.clientWidth) {
      el.scrollTo({
        left: activeBtn.offsetLeft - el.clientWidth / 2 + activeBtn.clientWidth / 2,
        behavior: 'smooth',
      });
    }
  }, [currentTab]);

  const handleFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    const target = e.target as HTMLElement;
    if (e.key === 'Enter' && target.tagName !== 'TEXTAREA' && target.tagName !== 'BUTTON' && !isLastStep) {
      e.preventDefault();
      navigateStep('next');
    }
  };

  // Event-Wise Registration Hub when visiting /register without a specific event slug
  if (!activeEvent) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="hf4 relative isolate min-h-screen w-full overflow-x-hidden">
          <Navbar />
          <img
            src={ASSETS.regBg}
            alt=""
            aria-hidden="true"
            className="fixed top-0 left-0 z-0 h-screen w-screen object-cover pointer-events-none select-none"
          />
          <style>{REGISTER_CSS}</style>

          <main className="relative z-10 mx-auto w-full max-w-6xl px-3 pb-16 pt-24 sm:px-6 sm:pt-28">
            <header className="mb-8 flex items-center justify-center gap-6 sm:mb-10 md:gap-14">
              <div className="hidden md:block">
                <McCube variant="grass" size={58} />
              </div>
              <div className="text-center">
                <h1 className="sr-only">{EVENT_NAME} Event-Wise Registration</h1>
                <motion.p
                  className="px mc-title mt-0 lg:mt-8 text-white text-lg md:text-3xl"
                  initial={{ opacity: 0, y: -20 }}
                  animate={fontsReady ? { opacity: 1, y: 0 } : undefined}
                  transition={{ duration: 0.6, ease: EASE }}
                >
                  Choose Your Event
                </motion.p>
                <p className="mt-3 text-2xl text-[#f3e6d3] [text-shadow:2px_2px_0_#000]">
                  Each ROBOMANIA 2K27 event has its own dedicated registration form. Pick an arena below.
                </p>
              </div>
              <div className="hidden md:block">
                <McCube variant="ore" size={58} reverse />
              </div>
            </header>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {ROBOMANIA_EVENTS.map((ev) => {
                const imgBroken = Boolean(failedImages[ev.slug]);
                return (
                  <article
                    key={ev.slug}
                    className="mc-shell flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className="h-2.5 border-b-2 border-black" style={{ background: ev.accent }} />
                      <div className="p-4 sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                          <div className="h-28 w-28 shrink-0 overflow-hidden border-3 border-black bg-[#160e08]">
                            {!imgBroken ? (
                              <img
                                src={ev.thumbnail}
                                alt={ev.title}
                                loading="eager"
                                referrerPolicy="no-referrer"
                                onError={(e) =>
                                  handleImgErrorRetry(e, 2, () =>
                                    setFailedImages((prev) => ({ ...prev, [ev.slug]: true }))
                                  )
                                }
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center p-2 text-center font-['Press_Start_2P',monospace] text-[9px] text-white">
                                {ev.title}
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <span
                              className="px text-[9px] uppercase"
                              style={{ color: ev.accent }}
                            >
                              {ev.number} · {ev.category}
                            </span>
                            <h2 className="px mc-title mt-1.5 text-sm leading-relaxed text-white sm:text-base">
                              {ev.title}
                            </h2>
                            <p className="mt-1 text-xl text-[#d6c2a8]">{ev.subtitle}</p>
                            <div className="mt-2 flex flex-wrap gap-3 text-lg text-[#f6bd58]">
                              <span className="inline-flex items-center gap-1.5">
                                <Users className="h-4 w-4" />
                                {ev.teamSizeLabel}
                              </span>
                              <span>· ₹{ev.feeInr} / Team</span>
                              {ev.requiresAbstract && (
                                <span className="inline-flex items-center gap-1 text-[#55ffff]">
                                  · <FileText className="h-4 w-4" /> Abstract Upload Required
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="mc-panel mt-4 space-y-2.5 p-3.5 text-lg">
                          <div className="flex items-start gap-2">
                            <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#f6bd58]" />
                            <span className="text-[#f3e6d3]">{ev.venue}</span>
                          </div>
                          <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-white/10 pt-2 text-base text-[#e6d9c8]">
                            {ev.coordinators.map((coord) => (
                              <span key={coord.phone} className="inline-flex items-center gap-1.5">
                                <Phone className="h-3.5 w-3.5 text-[#55ff55]" />
                                <span>
                                  {coord.name}: <strong className="text-[#f6bd58]">{coord.displayPhone}</strong>
                                </span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t-4 border-black/70 bg-[#1e130c] p-4 sm:px-6">
                      <Link
                        to={`/register/${ev.slug}`}
                        className="mc-btn green flex-1"
                      >
                        <span>Register for {ev.officialName}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        to={`/events/${ev.slug}`}
                        className="mc-btn"
                      >
                        <span>Details</span>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </main>

          <Footer />
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="hf4 relative isolate min-h-screen w-full overflow-x-hidden">
        <Navbar />
        <img
          src={ASSETS.regBg}
          alt=""
          aria-hidden="true"
          className="fixed top-0 left-0 z-0 h-screen w-screen object-cover pointer-events-none select-none"
        />
        <style>{REGISTER_CSS}</style>

        <main className="relative z-10 mx-auto w-full max-w-6xl px-3 pb-14 pt-24 sm:px-6 sm:pt-28">
          <header className="mb-6 flex items-center justify-center gap-6 sm:mb-8 md:gap-14">
            <div className="hidden md:block">
              <McCube variant="grass" size={58} />
            </div>
            <div className="text-center">
              <h1 className="sr-only">{activeEvent.officialName} Registration — {EVENT_NAME}</h1>
              <span
                className="px block text-[10px] uppercase tracking-wider"
                style={{ color: activeEvent.accent }}
              >
                {activeEvent.number} · {activeEvent.category}
              </span>
              <motion.p
                className="px mc-title mt-2 text-white text-base md:text-3xl"
                initial={{ opacity: 0, y: -20 }}
                animate={fontsReady ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.6, ease: EASE }}
              >
                {activeEvent.title} Registration
              </motion.p>
            </div>
            <div className="hidden md:block">
              <McCube variant="ore" size={58} reverse />
            </div>
          </header>

          {/* Dedicated Event Info Banner */}
          <div className="mc-shell mb-6 p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-lg text-[#f6bd58]">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span className="text-white">{activeEvent.venue}</span>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-lg text-[#e6d9c8]">
                  {activeEvent.coordinators.map((coord) => (
                    <span key={coord.phone} className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-[#55ff55]" />
                      <span>
                        {coord.name}:{' '}
                        <a href={`tel:+91${coord.phone}`} className="text-[#f6bd58] hover:underline">
                          {coord.displayPhone}
                        </a>
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/events/${activeEvent.slug}`}
                  className="mc-btn !min-h-[42px] !px-3.5 !py-2 !text-[9px]"
                >
                  <span>Event Rules</span>
                </Link>
                <Link
                  to="/register"
                  className="mc-btn !min-h-[42px] !px-3.5 !py-2 !text-[9px]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Switch Event</span>
                </Link>
              </div>
            </div>
          </div>

          <motion.div
            ref={shellRef}
            className="mc-shell scroll-mt-20"
            style={{ '--accent': currentStep.accent } as React.CSSProperties}
            initial={{ opacity: 0, y: 28 }}
            animate={fontsReady ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}
          >
            <div className="mc-grass" />
            <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)]">
              <aside className="mc-aside p-3 lg:p-4">
                <div
                  ref={tabListRef}
                  role="tablist"
                  aria-label="Registration steps"
                  className="no-scrollbar relative flex gap-2 overflow-x-auto p-1 lg:flex-col lg:overflow-visible"
                >
                  {steps.map((step) => {
                    const isActive = currentTab === step.id;
                    const done = isStepDone(step.id);
                    return (
                      <button
                        key={step.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        data-active={isActive}
                        onClick={() => setCurrentTab(step.id)}
                        className={`mc-step ${isActive ? 'on' : ''}`}
                        style={{ '--slot': step.accent } as React.CSSProperties}
                      >
                        <span className="swatch" />
                        <span className="label">{step.label}</span>
                        {done && !isActive && (
                          <motion.span
                            className="mc-check inline-flex"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                          >
                            <PixelSvg d={PIXEL_ICONS.check} size={16} />
                          </motion.span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mc-panel mt-4 hidden p-3 lg:block">
                  <p className="px mb-3 text-[9px] text-gray-300">
                    Party {joinedCount}/{partyStatus.length}
                  </p>
                  <div className="flex gap-1">
                    {partyStatus.map((member, idx) => (
                      <PartySlot
                        key={member.id}
                        joined={member.joined}
                        hair={TEAM_SKINS[idx][0]}
                        skin={TEAM_SKINS[idx][1]}
                      />
                    ))}
                  </div>
                </div>
              </aside>

              <section className="min-w-0 p-4 sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="px shrink-0 text-[9px] text-gray-300 sm:text-[10px]">
                    {currentIdx + 1}/{steps.length}
                  </span>
                  <div
                    className="mc-xp w-full"
                    style={{ '--seg': `${100 / steps.length}%` } as React.CSSProperties}
                    role="progressbar"
                    aria-valuemin={1}
                    aria-valuemax={steps.length}
                    aria-valuenow={currentIdx + 1}
                  >
                    <motion.div
                      className="mc-xp-fill"
                      initial={false}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.45, ease: EASE }}
                    />
                    <div className="mc-xp-ticks" />
                  </div>
                </div>

                <form onSubmit={handleFormSubmit} onKeyDown={handleFormKeyDown}>
                  <AnimatePresence mode="wait" custom={transitionDir} initial={false}>
                    <motion.div
                      key={currentTab}
                      custom={transitionDir}
                      variants={TAB_VARIANTS}
                      initial="tabIn"
                      animate="tabShow"
                      exit="tabOut"
                    >
                      {currentTab === 'teamInfo' && (
                        <div className="text-center">
                          <SectionHeading>Team Information &amp; Size</SectionHeading>
                          <div className="mx-auto grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                            {([2, 3, 4, 5] as const).map((sz) => (
                              <McBtn
                                key={sz}
                                type="button"
                                aria-pressed={teamSize === sz}
                                onClick={() => handleTeamSizeSelect(sz)}
                                className={`flex-col !gap-3 !px-2 !py-5 ${
                                  teamSize === sz ? 'on' : ''
                                }`}
                              >
                                <span className="flex justify-center gap-1">
                                  {TEAM_SKINS.slice(0, sz).map(([hair, skin], i) => (
                                    <motion.span
                                      key={i}
                                      className="inline-flex"
                                      variants={{
                                        rest: { y: 0 },
                                        hover: {
                                          y: [0, -10, 0],
                                          transition: { duration: 0.45, delay: i * 0.07 },
                                        },
                                      }}
                                    >
                                      <PixelAvatar
                                        hair={hair}
                                        skin={skin}
                                        size={sz === 5 ? 24 : sz === 4 ? 28 : sz === 3 ? 32 : 36}
                                      />
                                    </motion.span>
                                  ))}
                                </span>
                                <span className="text-xs sm:text-sm">{sz} Members</span>
                                <span
                                  className="text-[19px] leading-none"
                                  style={{
                                    fontFamily: "'VT323', monospace",
                                    textShadow: 'none',
                                  }}
                                >
                                  Lead + {sz - 1} {sz - 1 === 1 ? 'Member' : 'Members'}
                                </span>
                              </McBtn>
                            ))}
                          </div>

                          <div className="mx-auto mt-7 grid max-w-2xl grid-cols-1 gap-x-5 gap-y-5 text-left md:grid-cols-2">
                            <div className="md:col-span-2 mc-panel p-3.5">
                              <span className="px block text-[9px] uppercase text-[#f6bd58]">
                                Registering For Event
                              </span>
                              <p className="mt-1 text-2xl text-white">
                                {activeEvent.officialName}
                              </p>
                            </div>
                            <TextField
                              className="md:col-span-2"
                              label="Team Name"
                              name="teamName"
                              value={formData.teamName}
                              onChange={handleFieldChange}
                              onBlur={handleBlur}
                              error={errors.teamName}
                              maxLength={MAX_TEAM_LEN}
                              autoComplete="off"
                              placeholder="Your team's name"
                              hint={`${MIN_TEAM_LEN}-${MAX_TEAM_LEN} characters. Letters, numbers, spaces, . _ ' -`}
                            />
                            <TextField
                              className="md:col-span-2"
                              label="College"
                              name="college"
                              value={formData.college}
                              onChange={handleFieldChange}
                              onBlur={handleBlur}
                              error={errors.college}
                              maxLength={100}
                              placeholder="Full college name"
                            />
                            <TextField
                              label="City"
                              name="city"
                              value={formData.city}
                              onChange={handleFieldChange}
                              onBlur={handleBlur}
                              error={errors.city}
                              maxLength={50}
                              placeholder="City"
                            />
                            <TextField
                              label="State"
                              name="state"
                              value={formData.state}
                              onChange={handleFieldChange}
                              onBlur={handleBlur}
                              error={errors.state}
                              maxLength={50}
                              placeholder="State"
                            />
                          </div>

                          <p className="mc-hint mt-6 !text-[22px]">
                            Select team size &amp; enter your team details for {activeEvent.officialName}, then press Next
                          </p>
                        </div>
                      )}

                      {currentTab === 'lead' && (
                        <MemberFields
                          prefix="lead"
                          title="Team Lead Information"
                          formData={formData}
                          errors={errors}
                          onChange={handleFieldChange}
                          onBlur={handleBlur}
                          swapEmailMobile
                        >
                          <TextField
                            label="Password"
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleFieldChange}
                            onBlur={handleBlur}
                            error={errors.password}
                            hint="At least 8 characters, with a letter and a number"
                            maxLength={64}
                            autoComplete="new-password"
                          />
                          <TextField
                            label="Confirm Password"
                            type="password"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleFieldChange}
                            onBlur={handleBlur}
                            error={errors.confirmPassword}
                            maxLength={64}
                            autoComplete="new-password"
                          />
                        </MemberFields>
                      )}

                      {currentTab === 'member1' && (
                        <MemberFields
                          prefix="m1"
                          title="Member 1 Information"
                          formData={formData}
                          errors={errors}
                          onChange={handleFieldChange}
                          onBlur={handleBlur}
                        />
                      )}

                      {currentTab === 'member2' && teamSize >= 3 && (
                        <MemberFields
                          prefix="m2"
                          title="Member 2 Information"
                          formData={formData}
                          errors={errors}
                          onChange={handleFieldChange}
                          onBlur={handleBlur}
                        />
                      )}

                      {currentTab === 'member3' && teamSize >= 4 && (
                        <MemberFields
                          prefix="m3"
                          title="Member 3 Information"
                          formData={formData}
                          errors={errors}
                          onChange={handleFieldChange}
                          onBlur={handleBlur}
                        />
                      )}

                      {currentTab === 'member4' && teamSize === 5 && (
                        <MemberFields
                          prefix="m4"
                          title="Member 4 Information"
                          formData={formData}
                          errors={errors}
                          onChange={handleFieldChange}
                          onBlur={handleBlur}
                        />
                      )}

                      {currentTab === 'abstract' && requiresAbstract && (
                        <div>
                          <SectionHeading>Abstract Submission</SectionHeading>
                          <div className="mc-panel p-4 sm:p-6">
                            <FileField
                              label="Upload Project Abstract *"
                              name="abstractFile"
                              onChange={handleFieldChange}
                              file={formData.abstractFile}
                              error={errors.abstractFile}
                              fileError={fileErrors.abstractFile}
                              accept={ALLOWED_ABSTRACT_ACCEPT}
                              hint="Accepted: PDF, DOC, DOCX, PPT, PPTX, PNG, JPG, WEBP. Maximum file size: 10MB"
                            />
                            {formData.abstractFile && (
                              <div className="mt-3 flex items-center gap-2 border-2 border-[#55c038] bg-[#1b2a1a] p-2.5 text-[20px] text-[#7dea2b]">
                                <span>✔</span>
                                <span>
                                  Ready to upload: {formData.abstractFile.name} (
                                  {(formData.abstractFile.size / 1024).toFixed(1)} KB)
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {currentTab === 'payment' && (
                        <div>
                          <SectionHeading>Payment Information</SectionHeading>
                          <div className="mc-panel p-4 sm:p-6">
                            <h3 className="px mc-title mb-4 text-xs text-yellow-300 sm:text-sm">
                              Payment Instructions
                            </h3>
                            <ol className="space-y-1 text-[22px] leading-tight text-gray-200">
                              <li>1. Scan the QR code below using your UPI payment app</li>
                              <li>2. Pay the registration fee of ₹{FEE_INR} per team</li>
                              <li>3. Take a screenshot of the successful payment</li>
                              <li>4. Upload the screenshot (PNG, JPG, JPEG, WEBP) below</li>
                            </ol>

                            <div className="mt-6 flex flex-col items-center gap-6 md:flex-row md:items-start">
                              <div
                                className="shrink-0 border-4 border-black bg-white p-3"
                                style={{ boxShadow: 'inset 0 0 0 3px #bdbdbd' }}
                              >
                                <div className="flex h-52 w-52 items-center justify-center bg-gray-200 sm:h-56 sm:w-56">
                                  <img
                                    src={ASSETS.qrImage}
                                    alt="UPI QR Code"
                                    className="h-full w-full object-contain"
                                  />
                                </div>
                                <p className="mt-2 text-center text-[22px] text-black">
                                  Registration Fee: ₹{FEE_INR}
                                </p>
                              </div>

                              <div className="w-full flex-1">
                                <FileField
                                  label="Payment Screenshot (PNG, JPG, JPEG, WEBP) *"
                                  name="paymentScreenshot"
                                  onChange={handleFieldChange}
                                  file={formData.paymentScreenshot}
                                  error={errors.paymentScreenshot}
                                  fileError={fileErrors.paymentScreenshot}
                                  hint="Accepted: PNG, JPG, JPEG, WEBP. Automatically compressed to lossless WebP and hosted."
                                />
                                {formData.paymentScreenshot && (
                                  <div className="mt-2.5 p-2.5 bg-[#1b2a1a] border-2 border-[#55c038] text-[20px] text-[#7dea2b] flex items-center gap-2">
                                    <span>✔</span>
                                    <span>
                                      Selected: {formData.paymentScreenshot.name} (
                                      {(formData.paymentScreenshot.size / 1024).toFixed(1)} KB) —
                                      ready for WebP compression &amp; upload
                                    </span>
                                  </div>
                                )}
                                <TextField
                                  className="mt-5"
                                  label="Transaction ID / UTR *"
                                  name="transactionId"
                                  value={formData.transactionId}
                                  onChange={handleFieldChange}
                                  onBlur={handleBlur}
                                  error={errors.transactionId}
                                  placeholder="Enter your payment transaction ID or UTR"
                                  autoComplete="off"
                                />
                                <div className="mc-note mt-5">
                                  Note: Registration covers ROBOMANIA 2K27 campus access at PMEC Berhampur, meals, and
                                  refreshments. Team participation is confirmed after payment
                                  verification.
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  <div className="mt-8 flex items-center justify-between gap-3">
                    <McBtn
                      type="button"
                      onClick={() => navigateStep('prev')}
                      disabled={currentTab === 'teamInfo'}
                    >
                      <StepArrow dir={-1} />
                      Previous
                    </McBtn>
                    {isLastStep ? (
                      <McBtn type="submit" disabled={submitting} className="green">
                        {submitting ? 'Processing...' : 'Submit Registration'}
                      </McBtn>
                    ) : (
                      <McBtn
                        type="button"
                        onClick={() => navigateStep('next')}
                        className="green"
                      >
                        Next
                        <StepArrow dir={1} />
                      </McBtn>
                    )}
                  </div>
                </form>

                <AnimatePresence>
                  {confirmOpen && (
                    <motion.div
                      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      role="presentation"
                    >
                      <motion.div
                        className="mc-panel w-full max-w-xl p-5 sm:p-7"
                        initial={{ opacity: 0, y: 18, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 12, scale: 0.98 }}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="submission-notice-title"
                      >
                        <h2
                          id="submission-notice-title"
                          className="px mc-title mb-4 text-sm text-yellow-300 sm:text-lg"
                        >
                          Please review before submitting
                        </h2>
                        <p className="mb-5 text-lg leading-relaxed text-gray-100">
                          Please confirm that all information you provided is accurate. You are
                          responsible for any mistakes in your submission; PMEC Robotics Club and
                          ROBOMANIA 2K27 organizers cannot be held responsible for incorrect information.
                        </p>
                        <label className="mb-6 flex cursor-pointer items-start gap-3 text-lg leading-relaxed text-gray-100">
                          <input
                            type="checkbox"
                            checked={agreed}
                            onChange={(e) => setAgreed(e.target.checked)}
                            className="mt-1 h-5 w-5 shrink-0 accent-green-500"
                          />
                          <span>I have read and understood the notice above.</span>
                        </label>
                        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                          <McBtn
                            type="button"
                            disabled={submitting}
                            onClick={() => {
                              setConfirmOpen(false);
                              setAgreed(false);
                            }}
                          >
                            Review Again
                          </McBtn>
                          <McBtn
                            type="button"
                            className="green"
                            disabled={!agreed || submitting}
                            onClick={handleConfirmSubmit}
                          >
                            {submitting ? 'Processing...' : 'Submit'}
                          </McBtn>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            </div>
          </motion.div>
        </main>

        <Footer />

        <MinecraftAlertModal
          isOpen={alertModal.isOpen}
          title={alertModal.title}
          message={alertModal.message}
          type={alertModal.type}
          confirmText={alertModal.confirmText}
          onConfirm={alertModal.onConfirm}
          onClose={closeAlert}
        />
      </div>
    </MotionConfig>
  );
}
