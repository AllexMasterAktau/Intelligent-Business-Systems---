import { useState } from 'react';
import { MEDIA_REGISTRY } from '../data/media';
import { FlagshipTerminal } from '../types/ibs';

interface TerminalPreviewProps {
  terminal: FlagshipTerminal;
  className?: string;
  aspectClass?: string;
}

export function TerminalPreview({
  terminal,
  className = '',
  aspectClass = 'aspect-[16/9]',
}: TerminalPreviewProps) {
  const media = MEDIA_REGISTRY.terminals[terminal.id];
  const [stage, setStage] = useState<'primary' | 'local-slot' | 'schematic'>('primary');

  const handleError = () => {
    setStage((prev) => (prev === 'primary' ? 'local-slot' : 'schematic'));
  };

  if (stage === 'schematic') {
    const accent = media.accentHex;

    return (
      <div
        className={`relative w-full overflow-hidden bg-[#0e1524] border border-[#243147] ${aspectClass} ${className}`}
        role="img"
        aria-label={media.alt}
      >
        <svg viewBox="0 0 640 360" className="w-full h-full" fill="none">
          <rect width="640" height="360" fill="#0e1524" />
          <rect x="0" y="0" width="128" height="360" fill="#121b2d" />
          <line x1="128" y1="0" x2="128" y2="360" stroke="#243147" strokeWidth="1" />
          <rect x="16" y="20" width="84" height="10" rx="2" fill="#e2e8f0" opacity="0.82" />
          <rect x="16" y="54" width="96" height="22" rx="3" fill="#1c2942" />
          <rect x="16" y="88" width="82" height="10" rx="2" fill="#475569" />
          <rect x="16" y="114" width="76" height="10" rx="2" fill="#334155" />
          <rect x="16" y="140" width="88" height="10" rx="2" fill="#334155" />
          <rect x="152" y="24" width="108" height="52" rx="4" fill="#141e31" stroke="#243147" />
          <rect x="272" y="24" width="108" height="52" rx="4" fill="#141e31" stroke="#243147" />
          <rect x="392" y="24" width="108" height="52" rx="4" fill="#141e31" stroke="#243147" />
          <rect x="512" y="24" width="104" height="52" rx="4" fill="#141e31" stroke="#243147" />
          <rect x="152" y="96" width="464" height="132" rx="4" fill="#141e31" stroke="#243147" />
          <polyline
            points="178,196 248,178 320,164 392,138 468,128 588,116"
            stroke={accent}
            strokeWidth="2.5"
            fill="none"
          />
          <rect x="152" y="246" width="290" height="90" rx="4" fill="#141e31" stroke="#243147" />
          <rect x="458" y="246" width="158" height="90" rx="4" fill="#141e31" stroke="#243147" />
          <rect x="478" y="286" width="22" height="34" fill="#3b82f6" opacity="0.85" />
          <rect x="512" y="274" width="22" height="46" fill={accent} opacity="0.9" />
          <rect x="546" y="294" width="22" height="26" fill="#28b47e" opacity="0.85" />
          <rect x="580" y="266" width="22" height="54" fill="#28b47e" opacity="0.95" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 px-3 py-2 bg-[#0b111d]/90 border-t border-[#243147] flex items-center justify-between text-xs text-slate-300">
          <span className="font-medium truncate">{media.label}</span>
          <span className="font-mono-tabular text-slate-400 shrink-0 ml-2">Local-First</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#0e1524] border border-[#243147] ${aspectClass} ${className}`}
    >
      <img
        src={stage === 'primary' ? media.primary : media.localSlot}
        alt={media.alt}
        className="w-full h-full object-cover object-top"
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={handleError}
      />
    </div>
  );
}
