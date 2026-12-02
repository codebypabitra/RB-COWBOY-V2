import QRCode from 'qrcode';
import { getEventBySlug, ROBOMANIA_EVENTS, type EventSlug } from './eventsData';

export interface TicketMember {
  name: string;
  email: string;
  phone: string;
  gender?: string;
  role?: string;
  isLeader: boolean;
}

export interface ParticipantTicketRecord {
  passId: string;
  teamId: string;
  teamName: string;
  eventName: string;
  eventSlug: EventSlug | string;
  venue: string;
  feeInr: number;
  leaderName: string;
  leaderEmail: string;
  leaderPhone: string;
  college: string;
  city: string;
  state: string;
  members: TicketMember[];
  transactionId: string;
  verificationStatus: string;
  issuedAt: string;
  verificationHash: string;
}

const TICKETS_STORAGE_KEY = 'robomania2k27_participant_tickets_v1';

/** Deterministic lightweight checksum so every ticket gets a unique, reproducible verification code */
export function computeVerificationHash(seed: string): string {
  let h1 = 0xdeadbeef ^ seed.length;
  let h2 = 0x41c6ce57 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const combined = 4294967296 * (2097151 & h2) + (h1 >>> 0);
  return combined.toString(36).toUpperCase().padStart(8, '0').slice(0, 8);
}

function getEventShortCode(eventSlugOrName: string): string {
  const norm = eventSlugOrName.toLowerCase();
  if (norm.includes('race')) return 'RR';
  if (norm.includes('line') || norm.includes('follower')) return 'LF';
  if (norm.includes('sumo')) return 'RS';
  if (norm.includes('innovation')) return 'IC';
  return 'EV';
}

export function generateTicketPassId(eventSlugOrName: string, teamId: string, leaderEmail: string): string {
  const code = getEventShortCode(eventSlugOrName);
  const hash = computeVerificationHash(`${eventSlugOrName}|${teamId}|${leaderEmail.toLowerCase()}`);
  return `RM27-${code}-${hash.slice(0, 6)}`;
}

/** Encodes ALL registered squad data into the Event Pass QR code */
export function buildTicketQrPayload(ticket: ParticipantTicketRecord): string {
  return JSON.stringify({
    fest: 'ROBOMANIA 2K27 · PMEC BERHAMPUR',
    type: 'EVENT_REGISTRATION_PASS',
    passId: ticket.passId,
    teamId: ticket.teamId,
    teamName: ticket.teamName,
    event: ticket.eventName,
    venue: ticket.venue,
    feeInr: ticket.feeInr,
    college: ticket.college,
    city: ticket.city,
    state: ticket.state,
    utr: ticket.transactionId,
    status: ticket.verificationStatus,
    issuedAt: ticket.issuedAt,
    leader: {
      name: ticket.leaderName,
      email: ticket.leaderEmail,
      phone: ticket.leaderPhone,
    },
    members: ticket.members.map((m, idx) => ({
      role: m.role || (m.isLeader ? 'Lead' : `Member ${idx}`),
      name: m.name,
      email: m.email,
      phone: m.phone,
      ...(m.gender ? { gender: m.gender } : {}),
    })),
    hash: ticket.verificationHash,
  });
}

export function createTicketRecord(input: {
  teamId?: string;
  teamName: string;
  eventName: string;
  eventSlug?: string;
  venue?: string;
  feeInr?: number;
  leaderName: string;
  leaderEmail: string;
  leaderPhone: string;
  college: string;
  city: string;
  state: string;
  members: TicketMember[];
  transactionId: string;
  verificationStatus?: string;
}): ParticipantTicketRecord {
  const matchedEvent = getEventBySlug(input.eventSlug || input.eventName) || ROBOMANIA_EVENTS[0];
  const resolvedEventName = input.eventName || matchedEvent.officialName;
  const resolvedSlug = input.eventSlug || matchedEvent.slug;
  const resolvedVenue = input.venue || matchedEvent.venue;
  const resolvedFee = input.feeInr ?? matchedEvent.feeInr;
  const resolvedTeamId =
    (input.teamId && String(input.teamId).trim()) ||
    `TM-${computeVerificationHash(`${input.teamName}|${input.leaderEmail}|${Date.now()}`).slice(0, 6)}`;
  const passId = generateTicketPassId(resolvedSlug, resolvedTeamId, input.leaderEmail);
  const verificationHash = computeVerificationHash(
    `${passId}|${resolvedTeamId}|${input.transactionId}|${input.leaderEmail.toLowerCase()}`
  );

  return {
    passId,
    teamId: resolvedTeamId,
    teamName: input.teamName.trim(),
    eventName: resolvedEventName,
    eventSlug: resolvedSlug,
    venue: resolvedVenue,
    feeInr: resolvedFee,
    leaderName: input.leaderName.trim(),
    leaderEmail: input.leaderEmail.trim(),
    leaderPhone: input.leaderPhone.trim(),
    college: input.college.trim(),
    city: input.city.trim(),
    state: input.state.trim() || 'Odisha',
    members: input.members,
    transactionId: input.transactionId.trim(),
    verificationStatus: (input.verificationStatus || 'REGISTERED · PENDING VERIFICATION').toUpperCase(),
    issuedAt: new Date().toISOString(),
    verificationHash,
  };
}

export function loadParticipantTickets(): ParticipantTicketRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TICKETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ParticipantTicketRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveParticipantTicket(ticket: ParticipantTicketRecord): ParticipantTicketRecord[] {
  if (typeof window === 'undefined') return [ticket];
  const existing = loadParticipantTickets();
  const filtered = existing.filter(
    (t) => t.passId !== ticket.passId && !(t.teamId === ticket.teamId && t.eventName === ticket.eventName)
  );
  const next = [ticket, ...filtered].slice(0, 20);
  try {
    window.localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues
  }
  return next;
}

export async function generateQrDataUrl(payload: string, width = 340): Promise<string> {
  return QRCode.toDataURL(payload, {
    width,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#140c06',
      light: '#fffaf0',
    },
  });
}

function triggerCanvasDownload(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
): number {
  const words = text.split(/\s+/);
  let line = '';
  let lineCount = 0;
  let curY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lineCount += 1;
      if (lineCount >= maxLines) {
        ctx.fillText(`${line}...`, x, curY);
        return curY + lineHeight;
      }
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

/** Downloads a crisp high-resolution Event Registration Ticket & Pass PNG with full-data QR code */
export async function downloadTicketPng(ticket: ParticipantTicketRecord): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 700;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Outer backdrop
  ctx.fillStyle = '#120b07';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Ticket body
  const pad = 28;
  const tw = canvas.width - pad * 2;
  const th = canvas.height - pad * 2;
  ctx.fillStyle = '#2b1c12';
  ctx.fillRect(pad, pad, tw, th);

  // Pixel stone bevel border
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 8;
  ctx.strokeRect(pad, pad, tw, th);

  ctx.strokeStyle = '#6e4a2e';
  ctx.lineWidth = 4;
  ctx.strokeRect(pad + 6, pad + 6, tw - 12, th - 12);

  // Top gold accent strip
  ctx.fillStyle = '#f6bd58';
  ctx.fillRect(pad + 8, pad + 8, tw - 16, 14);

  // Perforated stub line
  const stubX = 850;
  ctx.save();
  ctx.strokeStyle = '#6e4a2e';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(stubX, pad + 26);
  ctx.lineTo(stubX, pad + th - 12);
  ctx.stroke();
  ctx.restore();

  // Header left
  ctx.fillStyle = '#55ff55';
  ctx.font = 'bold 19px monospace';
  ctx.fillText('ROBOSTREAKS PRESENTS · REGISTRATION TICKET & EVENT PASS', pad + 38, pad + 64);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px monospace';
  ctx.fillText('ROBOMANIA 2K27', pad + 38, pad + 114);

  // Event bar
  ctx.fillStyle = '#c97a16';
  ctx.fillRect(pad + 38, pad + 134, 480, 46);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3;
  ctx.strokeRect(pad + 38, pad + 134, 480, 46);
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 23px monospace';
  ctx.fillText(`EVENT: ${ticket.eventName.toUpperCase()}`, pad + 54, pad + 165);

  // Main details block
  let y = pad + 220;
  const drawField = (label: string, value: string, colX: number, rowY: number, maxW = 350) => {
    ctx.fillStyle = '#f6bd58';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(label, colX, rowY);
    ctx.fillStyle = '#f5e9d6';
    ctx.font = 'bold 22px monospace';
    drawWrappedText(ctx, value || '—', colX, rowY + 28, maxW, 27, 2);
  };

  drawField('TEAM / SQUAD', ticket.teamName, pad + 38, y, 360);
  drawField('SQUAD LEADER', `${ticket.leaderName} (${ticket.leaderPhone})`, pad + 420, y, 360);

  y += 92;
  drawField('COLLEGE / INSTITUTION', `${ticket.college}, ${ticket.city}, ${ticket.state}`, pad + 38, y, 360);
  drawField('PASS ID · TEAM ID', `${ticket.passId} · ${ticket.teamId}`, pad + 420, y, 370);

  y += 92;
  drawField('EVENT VENUE', ticket.venue, pad + 38, y, 760);

  y += 92;
  const memberNames = ticket.members
    .map((m) => `${m.name}${m.isLeader ? ' (Lead)' : ''}`)
    .filter(Boolean)
    .join(', ');
  drawField(`SQUAD ROSTER (${ticket.members.length} MEMBERS)`, memberNames || ticket.leaderName, pad + 38, y, 490);
  drawField('PAYMENT UTR · FEE', `${ticket.transactionId} · INR ${ticket.feeInr}`, pad + 545, y, 260);

  // Footer strip on left
  ctx.fillStyle = '#18100a';
  ctx.fillRect(pad + 38, pad + th - 64, stubX - pad - 68, 42);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad + 38, pad + th - 64, stubX - pad - 68, 42);
  ctx.fillStyle = '#55ff55';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('26–28 FEB 2027 · QR CONTAINS FULL TEAM RECORD · BRING COLLEGE ID', pad + 50, pad + th - 37);

  // Right stub: Full-Data QR Code
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, buildTicketQrPayload(ticket), {
    width: 310,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: '#140c06', light: '#fffaf0' },
  });

  const stubCenter = stubX + (canvas.width - pad - stubX) / 2;
  const qrBoxX = Math.round(stubCenter - 155);
  const qrBoxY = pad + 88;
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(qrBoxX - 10, qrBoxY - 10, 330, 330);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 6;
  ctx.strokeRect(qrBoxX - 10, qrBoxY - 10, 330, 330);
  ctx.drawImage(qrCanvas, qrBoxX, qrBoxY, 310, 310);

  ctx.fillStyle = '#f6bd58';
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('EVENT ENTRY PASS QR', stubCenter, pad + 62);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(ticket.passId, stubCenter, qrBoxY + 366);

  ctx.fillStyle = '#55ff55';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`VERIFY CODE: ${ticket.verificationHash}`, stubCenter, qrBoxY + 402);

  ctx.fillStyle = '#d6c2a8';
  ctx.font = '15px monospace';
  ctx.fillText('FULL SQUAD DATA ENCODED', stubCenter, qrBoxY + 438);

  triggerCanvasDownload(canvas, `ROBOMANIA2K27-EventPass-${ticket.passId}.png`);
}
