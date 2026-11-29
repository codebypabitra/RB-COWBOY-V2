import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  RefreshCw,
  Search,
  Trash2,
  Video,
  X,
  ZoomIn,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MinecraftAlertModal from '../components/MinecraftAlertModal';
import { McCube, PIXEL_ICONS, PixelAvatar, PixelSvg } from '../components/MinecraftScene';
import {
  AdminOverviewResponse,
  AdminOverviewStats,
  AdminTeamRecord,
  BackendMember,
  callGasApi,
  formatApiError,
  resolveImageUrl,
} from '../lib/api';
import { ASSETS } from '../lib/assets';
import {
  getEventBySlug,
  matchEventOfficialName,
  OfficialEventName,
  ROBOMANIA_EVENTS,
} from '../lib/eventsData';

const ADMIN_TOKEN_KEY = 'hf4_admin_token';

const EASE = [0.22, 1, 0.36, 1] as const;

const FORM_STAGGER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.35 } },
};

const FIELD_ITEM = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

const BTN_VARIANTS = {
  rest: { y: 0 },
  hover: { y: -2 },
  tap: { y: 3 },
};

type PaymentFilter = 'ALL' | 'PENDING' | 'VERIFIED' | 'REJECTED';
type EventFilter = 'ALL' | OfficialEventName;
type SortKey = 'newest' | 'oldest' | 'name' | 'id';
type SyncIntervalSec = 0 | 15 | 30 | 60;

const ACCENT_COLORS = {
  team: '#b074ff',
  payment: '#f2b705',
  submission: '#ff8a1f',
  roster: '#55c038',
  lead: '#e5484d',
  member: '#4c8dff',
};

const EMPTY_STATS: AdminOverviewStats = {
  total_teams: 0,
  total_participants: 0,
  verified_count: 0,
  pending_count: 0,
  rejected_count: 0,
  with_ppt_count: 0,
  with_video_count: 0,
  with_receipt_count: 0,
  colleges_count: 0,
  states_count: 0,
};

const ADMIN_CSS = `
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
.hf4 .mc-label { display:block; margin-bottom:6px; color:#f5e9d6; font-size:22px; line-height:1.1; }
.hf4 .mc-input {
  display:block; width:100%; min-height:50px; border-radius:0; outline:none;
  background:#160e08; color:#fff7e6; font:inherit; font-size:23px; line-height:1.15; padding:9px 12px;
  border:3px solid #000; box-shadow: inset 3px 3px 0 #0a0502, inset -3px -3px 0 #523622;
  caret-color:var(--accent); transition:box-shadow .12s;
}
.hf4 .mc-input.icon-l { padding-left:46px; }
.hf4 .mc-input.icon-r { padding-right:92px; }
.hf4 .mc-input::placeholder { color:#8f7763; }
.hf4 .mc-input:focus {
  outline:3px solid var(--accent); outline-offset:2px;
  box-shadow: inset 3px 3px 0 #0a0502, inset -3px -3px 0 #523622, 0 0 18px -2px var(--accent);
}
.hf4 select.mc-input {
  appearance:none; -webkit-appearance:none; padding-right:42px; cursor:pointer;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'><path fill='%23ffffff' d='M1 2h6v1H6v1H5v1H4v1H3V5H2V4H1z'/></svg>");
  background-repeat:no-repeat; background-position:right 12px center; background-size:18px 18px;
}
.hf4 select.mc-input option { background:#21150d; color:#fff7e6; }
.hf4 .mc-value {
  background:#160e08; border:3px solid #000;
  box-shadow: inset 3px 3px 0 #0a0502, inset -3px -3px 0 #523622;
  padding:9px 12px; min-height:46px; color:#fff7e6; font-size:23px; line-height:1.15; overflow-wrap:anywhere;
}
.hf4 .mc-field-icon { position:absolute; left:14px; top:50%; transform:translateY(-50%); color:#b5997e; pointer-events:none; transition:color .12s; }
.hf4 .mc-field:focus-within .mc-field-icon { color:var(--accent); }
.hf4 .mc-mini {
  position:absolute; right:8px; top:50%; transform:translateY(-50%); cursor:pointer;
  font-family:'Press Start 2P', monospace; font-size:9px;
  color:#fff7e6; padding:7px 9px; border-radius:0;
  background:#694223; border:2px solid #000;
  text-shadow:1px 1px 0 #000;
  box-shadow: inset 2px 2px 0 #9e6b3e, inset -2px -2px 0 #3b220f;
  transition:background-color .1s;
}
.hf4 .mc-mini:hover { background:#c97a16; box-shadow: inset 2px 2px 0 #f6bd58, inset -2px -2px 0 #7a4408; }
.hf4 .mc-btn {
  display:inline-flex; align-items:center; justify-content:center; gap:8px; cursor:pointer;
  font-family:'Press Start 2P', monospace; font-size:10px; line-height:1.4;
  color:#fff7e6; text-align:center; padding:13px 16px; min-height:48px;
  border:3px solid #000; border-radius:0; background:#8c5628;
  text-shadow:2px 2px 0 #381d08;
  box-shadow: inset 3px 3px 0 #c78b52, inset -3px -3px 0 #522e12;
  transition:background-color .1s; white-space:nowrap;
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
.hf4 .mc-btn.gold {
  background:#d48f12; color:#fffaf0; text-shadow:2px 2px 0 #4a2e00;
  box-shadow: inset 3px 3px 0 #ffe07d, inset -3px -3px 0 #825204;
}
.hf4 .mc-btn.gold:hover:not(:disabled) {
  background:#e6a01e;
  box-shadow: inset 3px 3px 0 #ffeb9e, inset -3px -3px 0 #825204;
}
.hf4 .mc-btn.purple {
  background:#99482d; color:#fff6ee; text-shadow:2px 2px 0 #381409;
  box-shadow: inset 3px 3px 0 #d47d5e, inset -3px -3px 0 #592413;
}
.hf4 .mc-btn.purple:hover:not(:disabled) {
  background:#b05537;
  box-shadow: inset 3px 3px 0 #e69375, inset -3px -3px 0 #592413;
}
.hf4 .mc-btn.sm { padding:9px 12px; min-height:40px; font-size:9px; border-radius:0; }
.hf4 .mc-btn.xs { padding:6px 10px; min-height:34px; font-size:8px; border-radius:0; }
.hf4 .mc-btn.lg { padding:16px 22px; min-height:56px; font-size:12px; gap:12px; }
.hf4 .mc-btn.block { width:100%; }
.hf4 .mc-link { color:#f2c14e; text-decoration:underline; text-underline-offset:3px; background:none; border:0; cursor:pointer; font:inherit; padding:0; }
.hf4 .mc-link:hover { color:#fff; }
.hf4 .mc-link:focus-visible { outline:3px solid #fff; outline-offset:3px; }
.hf4 .mc-x {
  display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; flex:0 0 36px;
  cursor:pointer; color:#fff7e6; border-radius:0;
  background:#8c5628; border:3px solid #000;
  box-shadow: inset 2px 2px 0 #c78b52, inset -2px -2px 0 #522e12;
  transition:background-color .1s;
}
.hf4 .mc-x:hover { background:#a83224; box-shadow: inset 2px 2px 0 #de6a58, inset -2px -2px 0 #631810; }
.hf4 .mc-badge {
  display:inline-block; font-family:'Press Start 2P', monospace; font-size:9px; line-height:1.3;
  color:#fff; padding:8px 10px; border:3px solid #000;
  text-shadow:2px 2px 0 rgba(0,0,0,.55);
  box-shadow: inset 3px 3px 0 rgba(255,255,255,.35), inset -3px -3px 0 rgba(0,0,0,.3);
}
.hf4 .mc-badge.green { background:#c97a16; }
.hf4 .mc-badge.gold { background:#d48f12; }
.hf4 .mc-badge.red { background:#a83224; }
.hf4 .mc-badge.purple { background:#99482d; }
.hf4 .mc-badge.blue { background:#3e5c76; }
.hf4 .mc-badge.dark { background:#4a3525; }
.hf4 .mc-avatar {
  position:relative; width:76px; height:76px; overflow:hidden; background:#160e08;
  border:4px solid var(--accent); box-shadow: 0 0 0 3px #000, 0 4px 0 3px rgba(0,0,0,.4);
}
.hf4 .mc-avatar img { width:100%; height:100%; object-fit:cover; display:block; }
.hf4 .mc-avatar-letter {
  width:100%; height:100%; display:flex; align-items:center; justify-content:center;
  font-size:20px; text-shadow:3px 3px 0 #000;
}
.hf4 .mc-alert { background:#2d0d0d; border:3px solid #d23232; color:#ff9a9a; padding:10px 14px; font-size:22px; line-height:1.15; }
.hf4 .mc-note { background:#2b2307; border:3px solid #f0b90b; color:#ffe27a; padding:10px 14px; font-size:21px; line-height:1.15; }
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
.hf4 .mc-pop { animation:mc-pop .22s ease-out both; }
@keyframes mc-pop { from{opacity:0; transform:scale(.96)} to{opacity:1; transform:scale(1)} }
.hf4 .mc-shell-in { opacity:0; transform:translateY(18px); transition:opacity .45s ease, transform .45s ease; }
.hf4.go .mc-shell-in { opacity:1; transform:none; }
.hf4 .mc-card-in { opacity:0; transform:translateY(14px); transition:opacity .4s ease var(--d,0s), transform .4s ease var(--d,0s); }
.hf4.go .mc-card-in { opacity:1; transform:none; }
@media (max-width:640px) { .hf4 { font-size:21px; } }
@media (prefers-reduced-motion: reduce) {
  .hf4 *, .hf4 *::before, .hf4 *::after { transition:none !important; animation:none !important; }
}
`;

function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatGender(g?: string): string {
  const s = String(g || '').toUpperCase();
  if (s === 'F' || s === 'FEMALE') return 'Female';
  if (s === 'O' || s === 'OTHER') return 'Other';
  return 'Male';
}

function formatRoleLabel(role?: string, isLeader?: boolean): string {
  if (isLeader || role === 'lead') return 'Team Leader';
  if (role === 'm1') return 'Member 1';
  if (role === 'm2') return 'Member 2';
  if (role === 'm3') return 'Member 3';
  if (role === 'm4') return 'Member 4';
  return 'Member';
}

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function getStatusBadgeClass(status?: string): string {
  const s = String(status || 'PENDING').toUpperCase();
  if (s === 'VERIFIED' || s === 'APPROVED') return 'green';
  if (s === 'REJECTED') return 'red';
  return 'gold';
}

function getStatusAccent(status?: string): string {
  const s = String(status || 'PENDING').toUpperCase();
  if (s === 'VERIFIED' || s === 'APPROVED') return '#55c038';
  if (s === 'REJECTED') return '#e5484d';
  return '#f2b705';
}

function McCard({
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
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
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

function DriveImagePreview({
  src,
  alt,
  className = '',
  fallbackLabel = 'Image unavailable',
  onZoom,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  onZoom?: () => void;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 border-4 border-black bg-[#111] p-4 text-center text-[21px] text-gray-400 ${className}`}
      >
        <ImageIcon className="h-7 w-7 text-gray-500" />
        <span>{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden border-4 border-black bg-[#0d0d0d] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
      {onZoom && (
        <button
          type="button"
          onClick={onZoom}
          className="mc-btn xs blue absolute bottom-2 right-2"
        >
          <ZoomIn size={14} />
          <span>Zoom</span>
        </button>
      )}
    </div>
  );
}

export default function Admin() {
  const navigate = useNavigate();
  const [adminToken, setAdminToken] = useState<string>(
    () => localStorage.getItem(ADMIN_TOKEN_KEY) || ''
  );
  const [passkeyInput, setPasskeyInput] = useState('');
  const [showPasskey, setShowPasskey] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [teams, setTeams] = useState<AdminTeamRecord[]>([]);
  const [stats, setStats] = useState<AdminOverviewStats>(EMPTY_STATS);
  const [syncedAt, setSyncedAt] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState<EventFilter>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('ALL');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [autoSyncSec, setAutoSyncSec] = useState<SyncIntervalSec>(15);

  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [labDraft, setLabDraft] = useState('');
  const [savingTeamId, setSavingTeamId] = useState<string | null>(null);
  const [deletingTeamId, setDeletingTeamId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; title: string } | null>(null);

  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);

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

  useEffect(() => {
    let active = true;
    const markReady = () => active && setFontsLoaded(true);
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

  useEffect(() => {
    if (!loading && fontsLoaded) {
      const id = requestAnimationFrame(() => setAnimateIn(true));
      return () => cancelAnimationFrame(id);
    }
  }, [loading, fontsLoaded]);

  const selectedTeam = useMemo(
    () => teams.find((t) => t.id === selectedTeamId) || null,
    [teams, selectedTeamId]
  );

  useEffect(() => {
    if (selectedTeam) {
      setLabDraft(selectedTeam.allotted_lab || '');
      setConfirmDeleteId(null);
    }
  }, [selectedTeam?.id, selectedTeam?.allotted_lab]);

  const loadData = useCallback(
    async (silent = false) => {
      if (!adminToken) return;
      if (silent) setRefreshing(true);
      else setLoading(true);
      setFetchError('');
      try {
        const res = await callGasApi<AdminOverviewResponse>('adminGetAllData', {}, adminToken);
        setTeams(Array.isArray(res.teams) ? res.teams : []);
        setStats(res.stats || EMPTY_STATS);
        setSyncedAt(res.synced_at || new Date().toISOString());
      } catch (err) {
        const msg = formatApiError(err, 'Failed to fetch live registration data.');
        if (/session expired|authentication required/i.test(msg)) {
          localStorage.removeItem(ADMIN_TOKEN_KEY);
          setAdminToken('');
          setAuthError('Your admin session expired. Please sign in again.');
        } else {
          setFetchError(msg);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [adminToken]
  );

  useEffect(() => {
    if (adminToken) {
      loadData(false);
    }
  }, [adminToken, loadData]);

  useEffect(() => {
    if (!adminToken || autoSyncSec === 0) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadData(true);
      }
    }, autoSyncSec * 1000);
    return () => window.clearInterval(timer);
  }, [adminToken, autoSyncSec, loadData]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxImage) setLightboxImage(null);
        else if (selectedTeamId) setSelectedTeamId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxImage, selectedTeamId]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = passkeyInput.trim();
    if (!clean) {
      setAuthError('Please enter your admin passkey.');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await callGasApi<{ admin_token: string }>('adminLogin', { passkey: clean });
      if (!res.admin_token) throw new Error('Invalid response from server.');
      localStorage.setItem(ADMIN_TOKEN_KEY, res.admin_token);
      setAdminToken(res.admin_token);
      setPasskeyInput('');
    } catch (err) {
      const msg = formatApiError(err, 'Unable to verify passkey.');
      if (/Unknown action/i.test(msg)) {
        setAuthError('Admin service endpoints are not available yet. Please verify your server deployment.');
      } else {
        setAuthError(msg);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    const tok = adminToken;
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdminToken('');
    setTeams([]);
    setSelectedTeamId(null);
    if (tok) {
      callGasApi('adminLogout', {}, tok).catch(() => {});
    }
  };

  const handleCopy = async (text: string, key: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
    } catch {
      // Clipboard blocked
    }
  };

  const handleUpdateTeam = async (
    teamId: string,
    patch: { verification_status?: string; allotted_lab?: string }
  ) => {
    setSavingTeamId(teamId);
    try {
      const res = await callGasApi<{ team: AdminTeamRecord; message?: string }>(
        'adminUpdateTeam',
        { team_id: teamId, ...patch },
        adminToken
      );
      setTeams((prev) =>
        prev.map((t) =>
          t.id === teamId
            ? {
                ...t,
                ...res.team,
                players: t.players,
              }
            : t
        )
      );
      showAlert('Team status updated successfully!', 'SAVED', 'success');
      loadData(true);
    } catch (err) {
      showAlert(
        formatApiError(err, 'Failed to update team status.'),
        'UPDATE FAILED',
        'error'
      );
    } finally {
      setSavingTeamId(null);
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    setDeletingTeamId(teamId);
    try {
      await callGasApi('adminDeleteTeam', { team_id: teamId }, adminToken);
      setTeams((prev) => prev.filter((t) => t.id !== teamId));
      setSelectedTeamId(null);
      setConfirmDeleteId(null);
      showAlert(`Team ${teamId} has been deleted.`, 'DELETED', 'success');
      loadData(true);
    } catch (err) {
      showAlert(formatApiError(err, 'Failed to delete team.'), 'DELETE FAILED', 'error');
    } finally {
      setDeletingTeamId(null);
    }
  };

  const eventBreakdown = useMemo(() => {
    return ROBOMANIA_EVENTS.map((ev) => {
      const evTeams = teams.filter(
        (t) => matchEventOfficialName(t.theme) === ev.officialName
      );
      let participants = 0;
      let verified = 0;
      let pending = 0;
      let rejected = 0;
      let abstracts = 0;

      for (const t of evTeams) {
        participants += t.players?.length || Number(t.size) || 0;
        const st = String(t.verification_status || 'PENDING').toUpperCase();
        if (st === 'VERIFIED' || st === 'APPROVED') verified++;
        else if (st === 'REJECTED') rejected++;
        else pending++;
        if (t.abstract_url || t.ppt_link) abstracts++;
      }

      return {
        event: ev,
        totalTeams: evTeams.length,
        totalParticipants: participants,
        verified,
        pending,
        rejected,
        abstracts,
      };
    });
  }, [teams]);

  const eventScopedTeams = useMemo(() => {
    if (eventFilter === 'ALL') return teams;
    return teams.filter((t) => matchEventOfficialName(t.theme) === eventFilter);
  }, [teams, eventFilter]);

  const activeStats = useMemo<AdminOverviewStats>(() => {
    if (eventFilter === 'ALL') return stats;
    let totalParticipants = 0;
    let verifiedCount = 0;
    let pendingCount = 0;
    let rejectedCount = 0;
    let withPptCount = 0;
    let withVideoCount = 0;
    let withReceiptCount = 0;
    const colleges = new Set<string>();
    const states = new Set<string>();

    for (const t of eventScopedTeams) {
      totalParticipants += t.players?.length || Number(t.size) || 0;
      const st = String(t.verification_status || 'PENDING').toUpperCase();
      if (st === 'VERIFIED' || st === 'APPROVED') verifiedCount++;
      else if (st === 'REJECTED') rejectedCount++;
      else pendingCount++;
      if (t.abstract_url || t.ppt_link) withPptCount++;
      if (t.video_link) withVideoCount++;
      if (t.receipt_url) withReceiptCount++;
      if (t.college) colleges.add(String(t.college).trim().toLowerCase());
      if (t.state) states.add(String(t.state).trim().toLowerCase());
    }

    return {
      total_teams: eventScopedTeams.length,
      total_participants: totalParticipants,
      verified_count: verifiedCount,
      pending_count: pendingCount,
      rejected_count: rejectedCount,
      with_ppt_count: withPptCount,
      with_video_count: withVideoCount,
      with_receipt_count: withReceiptCount,
      colleges_count: colleges.size,
      states_count: states.size,
    };
  }, [eventFilter, eventScopedTeams, stats]);

  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = eventScopedTeams.filter((team) => {
      const status = String(team.verification_status || 'PENDING').toUpperCase();
      if (paymentFilter !== 'ALL' && status !== paymentFilter) return false;

      if (!q) return true;
      const teamMatch =
        String(team.id ?? '').toLowerCase().includes(q) ||
        String(team.name ?? '').toLowerCase().includes(q) ||
        String(team.theme ?? '').toLowerCase().includes(q) ||
        String(team.college ?? '').toLowerCase().includes(q) ||
        String(team.city ?? '').toLowerCase().includes(q) ||
        String(team.state ?? '').toLowerCase().includes(q) ||
        String(team.payment_transaction_id ?? '').toLowerCase().includes(q) ||
        String(team.allotted_lab ?? '').toLowerCase().includes(q);
      if (teamMatch) return true;

      return (team.players || []).some(
        (m) =>
          String(m.name ?? '').toLowerCase().includes(q) ||
          String(m.email ?? '').toLowerCase().includes(q) ||
          String(m.phone ?? '').toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'oldest')
        return String(a.created_at ?? '').localeCompare(String(b.created_at ?? ''));
      if (sortBy === 'name')
        return String(a.name ?? '').localeCompare(String(b.name ?? ''));
      if (sortBy === 'id')
        return String(a.id ?? '').localeCompare(String(b.id ?? ''));
      return String(b.created_at ?? '').localeCompare(String(a.created_at ?? ''));
    });
    return sorted;
  }, [eventScopedTeams, searchQuery, paymentFilter, sortBy]);

  const handleExportCsv = () => {
    const headers = [
      'Team ID',
      'Team Name',
      'Event',
      'Size',
      'Verification Status',
      'Allotted Lab',
      'Transaction ID',
      'Receipt URL',
      'Abstract / PPT URL',
      'College',
      'City',
      'State',
      'Video Link',
      'Lead Name',
      'Lead Email',
      'Lead Phone',
      'Member 1',
      'Member 2',
      'Member 3',
      'Member 4',
      'Registered At',
    ];
    const rows = filteredTeams.map((t) => {
      const players = t.players || [];
      const lead = players.find((p) => p.is_leader || p.role === 'lead') || players[0];
      const others = players.filter((p) => p !== lead);
      const fmtOther = (m?: BackendMember) =>
        m ? `${m.name} (${m.email} / ${m.phone})` : '';
      return [
        t.id,
        t.name,
        t.theme || '',
        t.size,
        t.verification_status,
        t.allotted_lab || '',
        t.payment_transaction_id,
        t.receipt_drive_url || t.receipt_url,
        t.abstract_url || t.ppt_link || '',
        t.college,
        t.city,
        t.state,
        t.video_link,
        lead?.name || '',
        lead?.email || '',
        lead?.phone || '',
        fmtOther(others[0]),
        fmtOther(others[1]),
        fmtOther(others[2]),
        fmtOther(others[3]),
        t.created_at || '',
      ]
        .map(escapeCsvCell)
        .join(',');
    });

    const scopeSlug =
      eventFilter === 'ALL'
        ? 'overall'
        : eventFilter.toLowerCase().replace(/\s+/g, '-');
    const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `robomania2k27_${scopeSlug}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const ready = fontsLoaded && animateIn;

  if (!adminToken) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="hf4 relative isolate min-h-screen w-full overflow-x-clip overflow-y-hidden">
          <img
            src={ASSETS.loginBg}
            alt=""
            aria-hidden="true"
            className="fixed top-0 left-0 z-0 h-screen w-screen object-cover pointer-events-none select-none"
          />
          <Navbar />
          <style>{ADMIN_CSS}</style>

          <main className="relative z-10 mx-auto flex min-h-screen -mt-10 w-full max-w-lg flex-col items-center justify-center px-3 pb-10 pt-24 sm:px-6">
            <header className="flex w-full items-center justify-center gap-5 sm:gap-8">
              <div className="hidden sm:block">
                <McCube variant="grass" size={46} />
              </div>
              <div className="text-center">
                <h1 className="sr-only">ROBOMANIA 2K27 Admin Login</h1>
                <motion.div
                  className="mx-auto w-full max-w-[250px] sm:max-w-[360px] -mb-15"
                  initial={{ opacity: 0, y: -30 }}
                  animate={fontsLoaded ? { opacity: 1, y: 0 } : undefined}
                  transition={{ duration: 0.7, ease: EASE }}
                >
                  <motion.img
                    src={ASSETS.logo}
                    alt="ROBOMANIA 2K27"
                    className="mc-logo block h-auto w-full lg:mt-5 mb-15 lg:mb-10"
                  />
                </motion.div>
              </div>
              <div className="hidden sm:block">
                <McCube variant="ore" size={46} reverse />
              </div>
            </header>

            <div className="w-full">
              <div className="mc-shell w-full">
                <div className="mc-grass" />
                <div className="p-5 sm:p-8">
                  <div className="mb-6 flex items-center justify-center gap-3">
                    <PixelAvatar hair="#c89512" skin="#e8c39e" size={34} />
                    <h2 className="px mc-title text-sm text-white sm:text-lg">Admin Login</h2>
                  </div>

                  <motion.form
                    onSubmit={handleAdminLogin}
                    className="space-y-5"
                    variants={FORM_STAGGER}
                    initial="hidden"
                    animate={fontsLoaded ? 'show' : 'hidden'}
                  >
                    <motion.div className="mc-field" variants={FIELD_ITEM}>
                      <label htmlFor="admin-passkey" className="mc-label">
                        Admin Passkey
                      </label>
                      <div className="relative">
                        <PixelSvg d={PIXEL_ICONS.lock} size={18} className="mc-field-icon" />
                        <input
                          id="admin-passkey"
                          type={showPasskey ? 'text' : 'password'}
                          value={passkeyInput}
                          onChange={(e) => {
                            setPasskeyInput(e.target.value);
                            if (authError) setAuthError('');
                          }}
                          placeholder="••••••••"
                          autoComplete="current-password"
                          required
                          className="mc-input icon-l icon-r"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasskey((v) => !v)}
                          className="mc-mini"
                          aria-label={showPasskey ? 'Hide passkey' : 'Show passkey'}
                          aria-pressed={showPasskey}
                        >
                          {showPasskey ? 'Hide' : 'Show'}
                        </button>
                      </div>
                    </motion.div>

                    <motion.div variants={FIELD_ITEM}>
                      <AnimatePresence>
                        {authError && (
                          <motion.p
                            key="admin-auth-error"
                            role="alert"
                            className="mc-alert mb-5 text-center"
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.3 }}
                          >
                            {authError}
                          </motion.p>
                        )}
                      </AnimatePresence>

                      <motion.button
                        type="submit"
                        variants={BTN_VARIANTS}
                        initial={false}
                        whileHover={authLoading ? undefined : 'hover'}
                        whileTap={authLoading ? undefined : 'tap'}
                        disabled={authLoading}
                        className="mc-btn green lg block"
                      >
                        {authLoading ? (
                          <span className="inline-flex items-center" aria-label="Unlocking admin console">
                            {[0, 1, 2].map((dot) => (
                              <motion.span
                                key={dot}
                                className="mx-0.5 inline-block h-2 w-2 bg-white"
                                animate={{ opacity: [1, 0.2, 1] }}
                                transition={{
                                  duration: 1,
                                  repeat: Infinity,
                                  delay: dot * 0.2,
                                }}
                              />
                            ))}
                          </span>
                        ) : (
                          <>
                            Login to Console
                            <motion.span
                              className="inline-flex"
                              variants={{ rest: { x: 0 }, hover: { x: 4 } }}
                              transition={{ duration: 0.15 }}
                            >
                              <PixelSvg d={PIXEL_ICONS.arrowRight} size={14} />
                            </motion.span>
                          </>
                        )}
                      </motion.button>
                    </motion.div>

                    <motion.p className="text-center text-[21px] text-gray-400" variants={FIELD_ITEM}>
                      Not an organizer?{' '}
                      <a
                        href="/"
                        className="mc-link"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/');
                        }}
                      >
                        Return to Home
                      </a>
                    </motion.p>
                  </motion.form>
                </div>
              </div>
            </div>
          </main>

          <Footer />
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className={`hf4 relative isolate min-h-screen w-full overflow-x-hidden ${ready ? 'go' : ''}`}>
        <style>{ADMIN_CSS}</style>
        <img
          src={ASSETS.loginBg}
          alt=""
          aria-hidden="true"
          className="fixed top-0 left-0 z-0 h-screen w-screen object-cover pointer-events-none select-none"
        />
        <div className="fixed inset-0 z-0 bg-black/25 pointer-events-none" aria-hidden="true" />
        <Navbar />

        {loading ? (
          <div className="relative z-10 flex min-h-screen items-center justify-center p-4 pt-24">
            <div className="mc-shell w-full max-w-md">
              <div className="mc-grass" />
              <div className="p-6 text-center sm:p-8">
                <div className="mb-4 flex items-center justify-center gap-4">
                  <McCube variant="grass" size={34} />
                  <img src={ASSETS.logo} alt="ROBOMANIA 2K27" className="mc-logo h-12 w-auto" />
                  <McCube variant="ore" size={34} reverse />
                </div>
                <p className="px mc-title text-xs text-yellow-400 sm:text-sm">Loading Admin Data...</p>
                <div className="mc-xp mt-5">
                  <div className="mc-xp-load" />
                </div>
                <p className="mt-3 text-[21px] text-gray-300">
                  Fetching real-time teams &amp; uploaded assets
                </p>
              </div>
            </div>
          </div>
        ) : (
          <main className="relative z-10 mx-auto w-full max-w-6xl px-3 pb-14 pt-24 sm:px-6 sm:pt-28">
            {/* Top Organizer Header Shell (Matches Login & Team Dashboard Assets) */}
            <header className="mc-shell mc-shell-in mb-6">
              <div className="mc-grass" />
              <div className="p-4 sm:p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <div
                      className="flex h-[72px] w-[72px] shrink-0 items-center justify-center border-4 border-[#f2b705] bg-[#1b1b1b]"
                      style={{ boxShadow: '0 0 0 3px #000, 0 4px 0 3px rgba(0,0,0,.4)' }}
                    >
                      <McCube variant="grass" size={38} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <img
                          src={ASSETS.logo}
                          alt="ROBOMANIA 2K27"
                          className="mc-logo h-8 w-auto sm:h-10"
                        />
                        <span className="mc-badge gold">Admin Console</span>
                      </div>
                      <h1 className="mt-2 break-words text-[28px] leading-none text-white sm:text-[34px]">
                        Command Center
                      </h1>
                      <p className="mt-1 text-[21px] text-gray-300">
                        Real-Time Registrations &amp; Submissions
                        {syncedAt ? ` • Last Synced: ${new Date(syncedAt).toLocaleTimeString()}` : ''}
                      </p>
                    </div>
                  </div>

                <div className="flex flex-col gap-3 lg:items-end">
                  <div className="flex flex-wrap gap-2">
                    <span className="mc-badge purple">Teams: {stats.total_teams}</span>
                    <span className="mc-badge blue">Players: {stats.total_participants}</span>
                    <span className="mc-badge green">Verified: {stats.verified_count}</span>
                    <span className="mc-badge gold">Pending: {stats.pending_count}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Auto refresh interval"
                      value={autoSyncSec}
                      onChange={(e) => setAutoSyncSec(Number(e.target.value) as SyncIntervalSec)}
                      className="mc-input !w-auto !min-h-[40px] !py-1.5 !text-[20px]"
                    >
                      <option value={15}>Auto-Sync: 15s</option>
                      <option value={30}>Auto-Sync: 30s</option>
                      <option value={60}>Auto-Sync: 60s</option>
                      <option value={0}>Auto-Sync: Off</option>
                    </select>

                    <button
                      type="button"
                      disabled={refreshing}
                      onClick={() => loadData(true)}
                      className="mc-btn sm blue"
                    >
                      <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
                      <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={filteredTeams.length === 0}
                      onClick={handleExportCsv}
                      className="mc-btn sm green"
                    >
                      <Download size={14} />
                      <span>Export CSV</span>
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

          {fetchError && (
            <div className="mc-alert mb-6 flex flex-wrap items-center justify-between gap-3">
              <span>{fetchError}</span>
              <button
                type="button"
                onClick={() => loadData(false)}
                className="mc-btn sm red"
              >
                Retry Sync
              </button>
            </div>
          )}

          {/* Event-Wise & Overall View Switcher + Breakdown */}
          <McCard
            title="Event-Wise & Overall Breakdown"
            accent={ACCENT_COLORS.payment}
            delay={0.04}
            className="mb-6"
            action={
              <span className="mc-badge gold">
                View: {eventFilter === 'ALL' ? 'Overall (All Events)' : eventFilter}
              </span>
            }
          >
            {/* Event Filter Tabs */}
            <div className="mb-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setEventFilter('ALL')}
                className={`mc-btn sm ${eventFilter === 'ALL' ? 'green' : ''}`}
              >
                <span>Overall ({stats.total_teams})</span>
              </button>
              {eventBreakdown.map(({ event, totalTeams }) => (
                <button
                  key={event.slug}
                  type="button"
                  onClick={() => setEventFilter(event.officialName)}
                  className={`mc-btn sm ${
                    eventFilter === event.officialName ? 'gold' : ''
                  }`}
                >
                  <span>
                    {event.officialName} ({totalTeams})
                  </span>
                </button>
              ))}
            </div>

            {/* 4 Event-Wise Live Summary Cards */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {eventBreakdown.map(
                ({
                  event,
                  totalTeams,
                  totalParticipants,
                  verified,
                  pending,
                  abstracts,
                }) => {
                  const isActive = eventFilter === event.officialName;
                  return (
                    <button
                      key={event.slug}
                      type="button"
                      onClick={() =>
                        setEventFilter(isActive ? 'ALL' : event.officialName)
                      }
                      className={`mc-panel cursor-pointer p-3.5 text-left transition-all ${
                        isActive
                          ? 'ring-2 ring-[#f6bd58] bg-[#2f1d10]'
                          : 'hover:bg-[#2a1a0f]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="px text-[8px] uppercase"
                          style={{ color: event.accent }}
                        >
                          {event.number}
                        </span>
                        <span className="px text-[8px] text-[#f6bd58]">
                          {isActive ? 'ACTIVE' : 'FILTER'}
                        </span>
                      </div>
                      <h3 className="px mt-1.5 text-[10px] leading-relaxed text-white">
                        {event.officialName}
                      </h3>
                      <p className="mt-2 text-[26px] leading-none text-white">
                        {totalTeams} {totalTeams === 1 ? 'Team' : 'Teams'}
                      </p>
                      <p className="mt-1 text-[19px] text-gray-300">
                        {totalParticipants} Players · {verified} Verified · {pending} Pending
                      </p>
                      {event.requiresAbstract && (
                        <p className="mt-1 text-[18px] text-[#55ffff]">
                          Abstracts Uploaded: {abstracts}
                        </p>
                      )}
                    </button>
                  );
                }
              )}
            </div>
          </McCard>

          {/* 4 Live Scoped KPI Cards (Updates for Overall OR Selected Event) */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <McCard
              title={eventFilter === 'ALL' ? 'Overall Teams' : `${eventFilter} Teams`}
              accent={ACCENT_COLORS.team}
              delay={0.08}
            >
              <p className="mc-value text-[28px] text-white">
                {activeStats.total_teams} Teams
              </p>
              <p className="mt-2 text-[20px] text-gray-300">
                {activeStats.total_participants} Participants • {activeStats.colleges_count} Colleges
              </p>
            </McCard>

            <McCard title="Payment Status" accent={ACCENT_COLORS.payment} delay={0.12}>
              <p className="mc-value text-[28px] text-[#7dea2b]">
                {activeStats.verified_count} Verified
              </p>
              <p className="mt-2 text-[20px] text-gray-300">
                {activeStats.pending_count} Pending • {activeStats.rejected_count} Rejected
              </p>
            </McCard>

            <McCard title="Reach & Campuses" accent={ACCENT_COLORS.roster} delay={0.16}>
              <p className="mc-value text-[28px] text-[#ffd966]">
                {activeStats.states_count} States
              </p>
              <p className="mt-2 text-[20px] text-gray-300">
                {activeStats.colleges_count} Colleges Represented
              </p>
            </McCard>

            <McCard title="Receipts & Abstracts" accent={ACCENT_COLORS.member} delay={0.2}>
              <p className="mc-value text-[28px] text-[#7fb8ff]">
                {activeStats.with_receipt_count} Receipts
              </p>
              <p className="mt-2 text-[20px] text-gray-300">
                {activeStats.with_ppt_count} Abstracts / PPTs • {activeStats.with_video_count} Videos
              </p>
            </McCard>
          </div>

          {/* Search & Filters Card */}
          <McCard
            title={
              eventFilter === 'ALL'
                ? 'Search & Filter All Teams'
                : `Search & Filter — ${eventFilter}`
            }
            accent={ACCENT_COLORS.submission}
            delay={0.22}
            className="mb-6"
            action={
              <span className="mc-badge dark">
                Showing {filteredTeams.length} of {eventScopedTeams.length}
              </span>
            }
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_240px]">
                <div className="relative">
                  <Search className="mc-field-icon h-5 w-5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Team ID, Name, Event, College, UTR, Member Name, Email or Mobile..."
                    className="mc-input icon-l pr-12"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="mc-mini"
                      aria-label="Clear search"
                    >
                      CLR
                    </button>
                  )}
                </div>

                <select
                  aria-label="Sort teams"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  className="mc-input"
                >
                  <option value="newest">Sort: Newest First</option>
                  <option value="oldest">Sort: Oldest First</option>
                  <option value="name">Sort: Team Name (A-Z)</option>
                  <option value="id">Sort: Team ID</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[20px] text-gray-300 mr-1">Payment:</span>
                {(['ALL', 'PENDING', 'VERIFIED', 'REJECTED'] as PaymentFilter[]).map((key) => {
                  const label =
                    key === 'ALL'
                      ? 'All'
                      : key === 'PENDING'
                        ? 'Pending'
                        : key === 'VERIFIED'
                          ? 'Verified'
                          : 'Rejected';
                  const cls =
                    paymentFilter === key
                      ? key === 'VERIFIED'
                        ? 'green'
                        : key === 'REJECTED'
                          ? 'red'
                          : key === 'PENDING'
                            ? 'gold'
                            : 'purple'
                      : '';
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPaymentFilter(key)}
                      className={`mc-btn xs ${cls}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </McCard>

          {/* Teams Grid */}
          {filteredTeams.length === 0 ? (
            <div className="mc-shell p-8 text-center">
              <p className="px mc-title text-sm text-yellow-400">No Teams Found</p>
              <p className="mt-3 text-[23px] text-gray-300">
                {teams.length === 0
                  ? 'New team registrations will appear here automatically.'
                  : eventFilter !== 'ALL' && eventScopedTeams.length === 0
                    ? `No teams have registered for ${eventFilter} yet.`
                    : 'No teams match your current search or filter settings.'}
              </p>
              {teams.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPaymentFilter('ALL');
                    setEventFilter('ALL');
                  }}
                  className="mc-btn sm blue mt-5"
                >
                  Reset All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {filteredTeams.map((team, idx) => {
                const players = team.players || [];
                const lead = players.find((p) => p.is_leader || p.role === 'lead') || players[0];
                const receiptThumb = resolveImageUrl(team.receipt_url);
                const matchedEv = getEventBySlug(team.theme);
                const abstractLink = team.abstract_url || team.ppt_link;

                return (
                  <McCard
                    key={team.id}
                    title={`${team.id} • ${team.name}`}
                    accent={getStatusAccent(team.verification_status)}
                    delay={Math.min(0.4, 0.04 * idx)}
                    action={
                      <button
                        type="button"
                        onClick={() => setSelectedTeamId(team.id)}
                        className="mc-btn sm green"
                      >
                        Inspect All
                      </button>
                    }
                  >
                    <div className="space-y-4">
                      {/* Status & Event Badges */}
                      <div className="flex flex-wrap gap-2">
                        <span className="mc-badge blue">
                          {matchedEv ? matchedEv.officialName : team.theme || 'Unassigned Event'}
                        </span>
                        <span className={`mc-badge ${getStatusBadgeClass(team.verification_status)}`}>
                          Pay: {team.verification_status}
                        </span>
                        <span className="mc-badge purple">
                          Size: {players.length || team.size}
                        </span>
                        {team.allotted_lab && (
                          <span className="mc-badge dark">Lab: {team.allotted_lab}</span>
                        )}
                      </div>

                      {/* Institution & UTR */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <span className="mc-label">College &amp; Location</span>
                          <p className="mc-value">
                            {team.college || '—'}
                            {(team.city || team.state) && (
                              <span className="block text-[20px] text-gray-400">
                                {[team.city, team.state].filter(Boolean).join(', ')}
                              </span>
                            )}
                          </p>
                        </div>
                        <div>
                          <span className="mc-label">Team Leader &amp; UTR</span>
                          <p className="mc-value">
                            {lead?.name || '—'}
                            <span className="block text-[19px] text-gray-400">
                              {lead?.phone || '—'} • UTR: {team.payment_transaction_id || '—'}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Quick Preview Strip for Receipt + Abstract/Links */}
                      <div className="mc-panel flex flex-wrap items-center justify-between gap-3 p-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {receiptThumb ? (
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxImage({
                                  url: receiptThumb,
                                  title: `${team.name} — Payment Receipt (${team.payment_transaction_id})`,
                                })
                              }
                              className="mc-btn xs gold"
                            >
                              <ImageIcon size={13} />
                              <span>View Receipt</span>
                            </button>
                          ) : (
                            <span className="text-[19px] text-gray-500">No Receipt</span>
                          )}

                          {abstractLink && (
                            <a
                              href={abstractLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mc-btn xs blue"
                            >
                              <FileText size={13} />
                              <span>
                                {matchedEv?.requiresAbstract ? 'Abstract' : 'PPT'}
                              </span>
                            </a>
                          )}

                          {team.video_link && (
                            <a
                              href={team.video_link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mc-btn xs purple"
                            >
                              <Video size={13} />
                              <span>Video</span>
                            </a>
                          )}
                        </div>

                        <span className="text-[19px] text-gray-400">
                          {formatDateTime(team.created_at)}
                        </span>
                      </div>
                    </div>
                  </McCard>
                );
              })}
            </div>
          )}
        </main>
      )}

      {/* Full Minecraft Team Inspector Modal */}
      {selectedTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6"
          onClick={() => setSelectedTeamId(null)}
        >
          <div
            className="mc-shell mc-pop flex max-h-[92vh] w-full max-w-5xl flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mc-grass" />

            {/* Modal Title Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-black px-4 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="px text-[10px] text-yellow-400">
                  {selectedTeam.id} • Registered {formatDateTime(selectedTeam.created_at)}
                </p>
                <h2 className="mt-1 text-[28px] leading-none text-white sm:text-[34px] truncate">
                  {selectedTeam.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTeamId(null)}
                className="mc-x"
                aria-label="Close inspector"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="mc-scroll flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
              {/* 1. Admin Actions Card */}
              <section
                className="mc-card"
                style={{ '--accent': ACCENT_COLORS.team } as React.CSSProperties}
              >
                <div className="mc-card-bar" />
                <div className="p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="px mc-title text-xs text-white">Organizer Controls (Live Sync)</h3>
                    <span className={`mc-badge ${getStatusBadgeClass(selectedTeam.verification_status)}`}>
                      Payment: {selectedTeam.verification_status}
                    </span>
                  </div>

                  <div>
                    <p className="mc-label">Payment Verification Status</p>
                    <div className="flex flex-wrap gap-2">
                      {(['PENDING', 'VERIFIED', 'REJECTED'] as const).map((st) => {
                        const active =
                          String(selectedTeam.verification_status || 'PENDING').toUpperCase() === st;
                        const colorCls =
                          active
                            ? st === 'VERIFIED'
                              ? 'green'
                              : st === 'REJECTED'
                                ? 'red'
                                : 'gold'
                            : '';
                        return (
                          <button
                            key={st}
                            type="button"
                            disabled={savingTeamId === selectedTeam.id}
                            onClick={() =>
                              handleUpdateTeam(selectedTeam.id, { verification_status: st })
                            }
                            className={`mc-btn sm flex-1 ${colorCls}`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <label htmlFor="admin-lab-input" className="mc-label">
                        Allotted Lab / Venue Room
                      </label>
                      <input
                        id="admin-lab-input"
                        type="text"
                        value={labDraft}
                        onChange={(e) => setLabDraft(e.target.value)}
                        placeholder="e.g. CSE Lab 102"
                        className="mc-input"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={savingTeamId === selectedTeam.id}
                      onClick={() =>
                        handleUpdateTeam(selectedTeam.id, { allotted_lab: labDraft.trim() })
                      }
                      className="mc-btn sm green"
                    >
                      {savingTeamId === selectedTeam.id ? 'Saving...' : 'Save Lab'}
                    </button>
                  </div>
                </div>
              </section>

              {/* 2. Team Info & Uploaded Payment Screenshot */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section
                  className="mc-card"
                  style={{ '--accent': ACCENT_COLORS.team } as React.CSSProperties}
                >
                  <div className="mc-card-bar" />
                  <div className="p-4 sm:p-5 space-y-4">
                    <h3 className="px mc-title text-xs text-white">Team Information</h3>
                    <div>
                      <span className="mc-label">Selected Event</span>
                      <p className="mc-value text-[#7dea2b]">{selectedTeam.theme || '—'}</p>
                    </div>
                    <div>
                      <span className="mc-label">College</span>
                      <p className="mc-value">{selectedTeam.college || '—'}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="mc-label">City</span>
                        <p className="mc-value">{selectedTeam.city || '—'}</p>
                      </div>
                      <div>
                        <span className="mc-label">State</span>
                        <p className="mc-value">{selectedTeam.state || '—'}</p>
                      </div>
                    </div>
                    <div>
                      <span className="mc-label">Transaction ID / UTR</span>
                      <div className="flex items-center gap-2">
                        <p className="mc-value flex-1">
                          {selectedTeam.payment_transaction_id || '—'}
                        </p>
                        {selectedTeam.payment_transaction_id && (
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                String(selectedTeam.payment_transaction_id),
                                `utr-${selectedTeam.id}`
                              )
                            }
                            className="mc-btn sm blue"
                          >
                            {copiedKey === `utr-${selectedTeam.id}` ? (
                              <Check size={14} />
                            ) : (
                              <Copy size={14} />
                            )}
                            <span>{copiedKey === `utr-${selectedTeam.id}` ? 'Copied' : 'Copy'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </section>

                <section
                  className="mc-card"
                  style={{ '--accent': ACCENT_COLORS.payment } as React.CSSProperties}
                >
                  <div className="mc-card-bar" />
                  <div className="p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="px mc-title text-xs text-white">Payment Screenshot</h3>
                      {(selectedTeam.receipt_drive_url || selectedTeam.receipt_url) && (
                        <a
                          href={selectedTeam.receipt_drive_url || selectedTeam.receipt_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mc-btn xs blue"
                        >
                          <span>Open File</span>
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>

                    <DriveImagePreview
                      src={resolveImageUrl(selectedTeam.receipt_url)}
                      alt={`${selectedTeam.name} Payment Screenshot`}
                      className="h-64 w-full"
                      fallbackLabel="Receipt not uploaded or preview unavailable"
                      onZoom={() =>
                        setLightboxImage({
                          url: resolveImageUrl(selectedTeam.receipt_url),
                          title: `${selectedTeam.name} — Payment Receipt (${selectedTeam.payment_transaction_id})`,
                        })
                      }
                    />
                  </div>
                </section>
              </div>

              {/* 3. Abstract / Submission Links */}
              <section
                className="mc-card"
                style={{ '--accent': ACCENT_COLORS.submission } as React.CSSProperties}
              >
                <div className="mc-card-bar" />
                <div className="p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="px mc-title text-xs text-white">
                      {getEventBySlug(selectedTeam.theme)?.requiresAbstract
                        ? 'Innovation Challenge Abstract & Submissions'
                        : 'Presentation & Submission Links'}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <span className="mc-label">
                        {getEventBySlug(selectedTeam.theme)?.requiresAbstract
                          ? 'Uploaded Project Abstract'
                          : 'Presentation PPT Link'}
                      </span>
                      {selectedTeam.abstract_url || selectedTeam.ppt_link ? (
                        <a
                          href={selectedTeam.abstract_url || selectedTeam.ppt_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mc-btn sm blue block"
                        >
                          <FileText size={14} />
                          <span>
                            {getEventBySlug(selectedTeam.theme)?.requiresAbstract
                              ? 'Open Uploaded Abstract ↗'
                              : 'Open Presentation PPT ↗'}
                          </span>
                        </a>
                      ) : (
                        <p className="mc-value text-gray-500">Not submitted</p>
                      )}
                    </div>

                    <div>
                      <span className="mc-label">Demo Video Link</span>
                      {selectedTeam.video_link ? (
                        <a
                          href={selectedTeam.video_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mc-btn sm purple block"
                        >
                          <Video size={14} />
                          <span>Open Demo Video ↗</span>
                        </a>
                      ) : (
                        <p className="mc-value text-gray-500">Not provided</p>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* 4. Full Team Roster (Same Avatar & Field Cards as Leader Dashboard) */}
              <section
                className="mc-card"
                style={{ '--accent': ACCENT_COLORS.roster } as React.CSSProperties}
              >
                <div className="mc-card-bar" />
                <div className="p-4 sm:p-5 space-y-4">
                  <h3 className="px mc-title text-xs text-white">
                    Team Members ({selectedTeam.players?.length || 0})
                  </h3>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {(selectedTeam.players || []).map((member, mIdx) => {
                      const avatarUrl = resolveImageUrl(member.profile_url);
                      const slotAccent = member.is_leader
                        ? ACCENT_COLORS.lead
                        : mIdx === 1
                          ? ACCENT_COLORS.member
                          : mIdx === 2
                            ? ACCENT_COLORS.payment
                            : mIdx === 3
                              ? ACCENT_COLORS.roster
                              : ACCENT_COLORS.team;

                      return (
                        <div
                          key={member.id}
                          className="mc-panel p-4 space-y-3"
                          style={{ '--accent': slotAccent } as React.CSSProperties}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className="mc-avatar shrink-0 cursor-pointer"
                                style={{ '--accent': slotAccent } as React.CSSProperties}
                                onClick={() =>
                                  avatarUrl &&
                                  setLightboxImage({
                                    url: avatarUrl,
                                    title: `${member.name} — Avatar`,
                                  })
                                }
                              >
                                {avatarUrl ? (
                                  <img
                                    src={avatarUrl}
                                    alt={member.name}
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <div className="mc-avatar-letter px" style={{ color: slotAccent }}>
                                    {member.name?.charAt(0) || 'M'}
                                  </div>
                                )}
                              </div>

                              <div className="min-w-0">
                                <span
                                  className={`mc-badge ${member.is_leader ? 'red' : 'blue'}`}
                                >
                                  {formatRoleLabel(member.role, member.is_leader)}
                                </span>
                                <p className="mt-1.5 text-[24px] leading-none text-white truncate">
                                  {member.name}
                                </p>
                                <p className="text-[19px] text-gray-400">
                                  {formatGender(member.gender)} • {member.id}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-2">
                            <p className="mc-value !min-h-[38px] !py-1.5 !text-[20px]">
                              Email:{' '}
                              <a
                                href={`mailto:${member.email}`}
                                className="text-[#7fb8ff] hover:underline"
                              >
                                {member.email}
                              </a>
                            </p>
                            <div className="flex items-center gap-2">
                              <p className="mc-value flex-1 !min-h-[38px] !py-1.5 !text-[20px]">
                                Mobile:{' '}
                                <a href={`tel:${member.phone}`} className="text-[#7dea2b] hover:underline">
                                  {member.phone}
                                </a>
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy(
                                    `${member.name} | ${member.email} | ${member.phone}`,
                                    `mem-${member.id}`
                                  )
                                }
                                className="mc-btn xs"
                              >
                                {copiedKey === `mem-${member.id}` ? (
                                  <Check size={12} />
                                ) : (
                                  <Copy size={12} />
                                )}
                                <span>{copiedKey === `mem-${member.id}` ? 'Copied' : 'Copy'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* 5. Footer Danger Zone */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t-4 border-black/60 pt-4">
                <p className="text-[20px] text-gray-400">
                  Last Updated: {formatDateTime(selectedTeam.updated_at)}
                </p>

                {confirmDeleteId === selectedTeam.id ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[21px] text-red-400">Confirm permanent delete?</span>
                    <button
                      type="button"
                      disabled={deletingTeamId === selectedTeam.id}
                      onClick={() => handleDeleteTeam(selectedTeam.id)}
                      className="mc-btn sm red"
                    >
                      {deletingTeamId === selectedTeam.id ? 'Deleting...' : 'Yes, Delete'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="mc-btn sm"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selectedTeam.id)}
                    className="mc-btn sm red"
                  >
                    <Trash2 size={14} />
                    <span>Delete Team</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Image Lightbox (Minecraft Framed) */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="mc-shell mc-pop flex max-h-[92vh] w-full max-w-4xl flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mc-grass" />
            <div className="flex items-center justify-between gap-3 border-b-4 border-black px-4 py-3">
              <p className="px mc-title text-[10px] text-yellow-400 truncate sm:text-xs">
                {lightboxImage.title}
              </p>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="mc-x"
                aria-label="Close zoom preview"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-hidden bg-[#0a0a0a] p-4">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] max-w-full border-4 border-black object-contain"
              />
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
    </MotionConfig>
  );
}
