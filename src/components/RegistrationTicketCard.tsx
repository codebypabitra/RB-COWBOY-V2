import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  MapPin,
  Printer,
  QrCode,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import {
  buildTicketQrPayload,
  downloadTicketPng,
  generateQrDataUrl,
  type ParticipantTicketRecord,
} from '../lib/participantPass';
import { useToast } from './ToastProvider';

interface RegistrationTicketCardProps {
  ticket: ParticipantTicketRecord;
  compact?: boolean;
}

export default function RegistrationTicketCard({
  ticket,
  compact = false,
}: RegistrationTicketCardProps) {
  const { toast } = useToast();
  const [qrUrl, setQrUrl] = useState<string>('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;
    generateQrDataUrl(buildTicketQrPayload(ticket), 340)
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrUrl('');
      });
    return () => {
      active = false;
    };
  }, [ticket]);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      await downloadTicketPng(ticket);
      toast.success(`Event Pass ${ticket.passId} downloaded as PNG.`, 'PASS SAVED');
    } catch {
      toast.error('Could not generate pass PNG. Please try Print instead.', 'DOWNLOAD ERROR');
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyPassId = async () => {
    try {
      await navigator.clipboard.writeText(ticket.passId);
      toast.success(`Pass ID ${ticket.passId} copied to clipboard.`, 'COPIED');
    } catch {
      toast.info(`Your Pass ID is ${ticket.passId}`, 'PASS ID');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const issuedDate = (() => {
    try {
      return new Date(ticket.issuedAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Issued';
    }
  })();

  return (
    <article
      className="rm-ticket-card relative overflow-hidden border-4 border-black bg-[#2b1c12] text-[#f5e9d6] shadow-[inset_4px_4px_0_#6e4a2e,inset_-4px_-4px_0_#160d07,0_10px_0_rgba(0,0,0,0.65)]"
      aria-label={`Event Registration Ticket and Pass for ${ticket.eventName}`}
    >
      {/* Top Gold-Green Fest Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-4 border-black bg-[#c97a16] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Ticket className="h-5 w-5 shrink-0 text-[#fff8e1]" aria-hidden="true" />
          <span className="font-['Press_Start_2P',monospace] text-[9px] uppercase tracking-wider text-[#fffaf0] [text-shadow:2px_2px_0_#4a2604] sm:text-xs">
            ROBOMANIA 2K27 · REGISTRATION TICKET &amp; EVENT PASS
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 border-2 border-black bg-[#170e09] px-2.5 py-1 font-['Press_Start_2P',monospace] text-[8px] uppercase text-[#55FF55] shadow-[2px_2px_0_#000]">
          <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{ticket.passId}</span>
        </span>
      </div>

      {/* Main Split Ticket Body */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* Left Ticket Details */}
        <div
          className={`border-b-4 border-dashed border-[#6e4a2e] lg:border-b-0 lg:border-r-4 ${
            compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="block font-['Press_Start_2P',monospace] text-[9px] uppercase tracking-wider text-[#f6bd58]">
                Official Squad Registration Success Ticket &amp; Pass
              </span>
              <h3 className="mt-2 font-['Press_Start_2P',monospace] text-base leading-relaxed text-white [text-shadow:2px_2px_0_#000] sm:text-xl">
                {ticket.eventName}
              </h3>
            </div>
            <span className="border-2 border-black bg-[#1b2a1a] px-2.5 py-1 font-['Press_Start_2P',monospace] text-[8px] uppercase text-[#7dea2b]">
              ₹{ticket.feeInr} PAID
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="border-2 border-black bg-[#18100a] p-3 shadow-[inset_2px_2px_0_#4c321f]">
              <span className="block font-['Press_Start_2P',monospace] text-[8px] uppercase text-[#f6bd58]">
                Team / Squad Name
              </span>
              <p className="mt-1.5 font-['Press_Start_2P',monospace] text-xs leading-relaxed text-white">
                {ticket.teamName}
              </p>
              <p className="mt-1 font-['VT323',monospace] text-lg text-[#bfa993]">
                Team ID: {ticket.teamId}
              </p>
            </div>

            <div className="border-2 border-black bg-[#18100a] p-3 shadow-[inset_2px_2px_0_#4c321f]">
              <span className="block font-['Press_Start_2P',monospace] text-[8px] uppercase text-[#55FFFF]">
                Squad Leader
              </span>
              <p className="mt-1.5 font-['VT323',monospace] text-2xl leading-tight text-white">
                {ticket.leaderName}
              </p>
              <p className="truncate font-['VT323',monospace] text-lg text-[#bfa993]">
                {ticket.leaderPhone} · {ticket.leaderEmail}
              </p>
            </div>

            <div className="border-2 border-black bg-[#18100a] p-3 shadow-[inset_2px_2px_0_#4c321f]">
              <span className="block font-['Press_Start_2P',monospace] text-[8px] uppercase text-[#55FF55]">
                Institution
              </span>
              <p className="mt-1.5 font-['VT323',monospace] text-xl leading-tight text-white">
                {ticket.college}
              </p>
              <p className="font-['VT323',monospace] text-lg text-[#bfa993]">
                {ticket.city}, {ticket.state}
              </p>
            </div>

            <div className="border-2 border-black bg-[#18100a] p-3 shadow-[inset_2px_2px_0_#4c321f]">
              <span className="block font-['Press_Start_2P',monospace] text-[8px] uppercase text-[#FFD166]">
                Payment UTR · Issued
              </span>
              <p className="mt-1.5 break-all font-['VT323',monospace] text-xl leading-tight text-white">
                {ticket.transactionId || 'N/A'}
              </p>
              <p className="font-['VT323',monospace] text-lg text-[#bfa993]">{issuedDate}</p>
            </div>
          </div>

          {/* Venue Strip */}
          <div className="mt-4 flex items-start gap-2.5 border-2 border-black bg-[#1b120b] p-3">
            <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#f6bd58]" aria-hidden="true" />
            <div>
              <span className="block font-['Press_Start_2P',monospace] text-[8px] uppercase text-[#f6bd58]">
                Event Venue · 26–28 Feb 2027
              </span>
              <p className="mt-1 font-['VT323',monospace] text-xl leading-snug text-white">
                {ticket.venue}
              </p>
            </div>
          </div>

          {/* Complete Squad Members Roster */}
          {ticket.members.length > 0 && (
            <div className="mt-4 border-2 border-black bg-[#18100a] p-3">
              <div className="flex items-center gap-2 font-['Press_Start_2P',monospace] text-[8px] uppercase text-[#55FFFF]">
                <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Registered Squad Roster ({ticket.members.length} Members)</span>
              </div>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {ticket.members.map((m, idx) => (
                  <div
                    key={`${m.email || m.name}-${idx}`}
                    className="border border-[#5a3b24] bg-[#24170e] px-2.5 py-2 font-['VT323',monospace]"
                  >
                    <div className="flex items-center justify-between gap-2 text-lg leading-tight text-white">
                      <span className="truncate">
                        <span className="mr-1.5 text-[#f6bd58]">{m.isLeader ? '★' : '▸'}</span>
                        {m.name}
                      </span>
                      <span className="shrink-0 font-['Press_Start_2P',monospace] text-[7px] uppercase text-[#55FF55]">
                        {m.role || (m.isLeader ? 'Lead' : `M${idx}`)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-base leading-tight text-[#d6c2a8]">
                      {m.phone} · {m.email}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Full-Data QR Code Stub */}
        <div className="flex flex-col items-center justify-center bg-[#1e130c] p-5 text-center sm:p-6">
          <div className="mb-2.5 inline-flex items-center gap-1.5 font-['Press_Start_2P',monospace] text-[8px] uppercase tracking-wider text-[#f6bd58]">
            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Official Event Pass QR</span>
          </div>

          <div className="border-4 border-black bg-[#fffaf0] p-2.5 shadow-[0_6px_0_rgba(0,0,0,0.65)]">
            {qrUrl ? (
              <img
                src={qrUrl}
                alt={`Official Event Pass QR Code for ${ticket.teamName} (${ticket.passId})`}
                className="block h-48 w-48 sm:h-52 sm:w-52 [image-rendering:pixelated]"
              />
            ) : (
              <div className="flex h-48 w-48 items-center justify-center bg-[#fffaf0] font-['Press_Start_2P',monospace] text-[8px] text-[#2b1c12] sm:h-52 sm:w-52">
                Generating QR...
              </div>
            )}
          </div>

          <p className="mt-3 font-['Press_Start_2P',monospace] text-xs text-white [text-shadow:2px_2px_0_#000]">
            {ticket.passId}
          </p>

          <div className="mt-2 inline-flex items-center gap-1.5 border border-[#3e6b29] bg-[#162614] px-2.5 py-1 font-['Press_Start_2P',monospace] text-[7.5px] uppercase text-[#7dea2b]">
            <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Hash: {ticket.verificationHash}</span>
          </div>

          <p className="mt-2.5 font-['VT323',monospace] text-lg leading-tight text-[#d6c2a8]">
            Scan at the PMEC Berhampur check-in desk — holds complete squad roster, event, venue &amp; payment data.
          </p>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t-4 border-black bg-[#160e08] px-4 py-3.5 print:hidden sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="ww-btn ww-btn-green px-3.5 py-2 text-[9px]"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{downloading ? 'Saving...' : 'Download Ticket & Pass'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="ww-btn ww-btn-gold px-3.5 py-2 text-[9px]"
          >
            <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Print Pass</span>
          </button>

          <button
            type="button"
            onClick={handleCopyPassId}
            className="ww-btn ww-btn-wood px-3.5 py-2 text-[9px]"
          >
            <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Copy Pass ID</span>
          </button>
        </div>
      </div>
    </article>
  );
}
