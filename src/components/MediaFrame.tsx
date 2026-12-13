import { useState } from 'react';
import { Home } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

function EditorialSvgVisual({ variant }: { variant: string }) {
  switch (variant) {
    case 'svg:limpieza':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#EFE7DA" />
          <rect x="70" y="195" width="260" height="10" rx="2" fill="#DED1BF" />
          <rect x="112" y="102" width="54" height="93" rx="6" fill="#FFFFFF" stroke="#9A8066" strokeWidth="1.5" />
          <rect x="128" y="84" width="22" height="18" rx="3" fill="#687565" />
          <path d="M128 88 L104 82 L104 94 L128 94" fill="none" stroke="#383A34" strokeWidth="1.5" />
          <rect x="182" y="132" width="102" height="63" rx="6" fill="#F5F0E8" stroke="#9A8066" strokeWidth="1.5" />
          <line x1="198" y1="154" x2="268" y2="154" stroke="#DED1BF" strokeWidth="2" />
          <line x1="198" y1="170" x2="250" y2="170" stroke="#DED1BF" strokeWidth="2" />
          <ellipse cx="233" cy="116" rx="34" ry="12" fill="#687565" opacity="0.85" />
          <line x1="233" y1="74" x2="233" y2="108" stroke="#9A8066" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'svg:iluminacion':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#EDE4D5" />
          <circle cx="200" cy="128" r="88" fill="#FBF7EE" opacity="0.7" />
          <path d="M148 156 L172 86 L228 86 L252 156 Z" fill="#FFFFFF" stroke="#9A8066" strokeWidth="1.5" />
          <line x1="178" y1="86" x2="165" y2="156" stroke="#DED1BF" strokeWidth="1" />
          <line x1="200" y1="86" x2="200" y2="156" stroke="#DED1BF" strokeWidth="1" />
          <line x1="222" y1="86" x2="235" y2="156" stroke="#DED1BF" strokeWidth="1" />
          <rect x="195" y="156" width="10" height="58" fill="#9A8066" />
          <rect x="166" y="214" width="68" height="12" rx="4" fill="#687565" />
          <rect x="90" y="226" width="220" height="8" rx="2" fill="#DED1BF" />
        </svg>
      );
    case 'svg:organizador-modular':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#EFE7DA" />
          <rect x="95" y="68" width="210" height="164" rx="6" fill="#FFFFFF" stroke="#9A8066" strokeWidth="1.5" />
          <line x1="95" y1="122" x2="305" y2="122" stroke="#DED1BF" strokeWidth="1.5" />
          <line x1="95" y1="176" x2="305" y2="176" stroke="#DED1BF" strokeWidth="1.5" />
          <rect x="115" y="84" width="76" height="24" rx="3" fill="#F5F0E8" stroke="#DED1BF" />
          <rect x="206" y="84" width="78" height="24" rx="3" fill="#687565" opacity="0.2" />
          <rect x="115" y="138" width="170" height="24" rx="3" fill="#F5F0E8" stroke="#DED1BF" />
          <rect x="115" y="192" width="110" height="24" rx="3" fill="#DED1BF" opacity="0.65" />
        </svg>
      );
    case 'svg:textil-lino':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#EDE4D5" />
          <rect x="108" y="76" width="144" height="144" rx="14" fill="#F5F0E8" stroke="#9A8066" strokeWidth="1.5" />
          <rect x="152" y="96" width="140" height="132" rx="14" fill="#FFFFFF" stroke="#DED1BF" strokeWidth="1.5" />
          <rect x="172" y="116" width="100" height="92" rx="8" fill="#DED1BF" opacity="0.35" />
          <line x1="184" y1="148" x2="260" y2="148" stroke="#9A8066" strokeWidth="1.2" opacity="0.5" />
          <line x1="184" y1="168" x2="244" y2="168" stroke="#9A8066" strokeWidth="1.2" opacity="0.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#EFE7DA" />
          <rect x="122" y="64" width="156" height="172" rx="6" fill="#FFFFFF" stroke="#9A8066" strokeWidth="1.5" />
          <rect x="142" y="88" width="116" height="48" fill="#F5F0E8" stroke="#DED1BF" />
          <line x1="142" y1="158" x2="258" y2="158" stroke="#383A34" strokeWidth="2" opacity="0.6" />
          <line x1="142" y1="176" x2="236" y2="176" stroke="#9A8066" strokeWidth="1.5" opacity="0.6" />
          <line x1="142" y1="194" x2="212" y2="194" stroke="#9A8066" strokeWidth="1.5" opacity="0.4" />
          <rect x="142" y="210" width="54" height="10" rx="2" fill="#687565" />
        </svg>
      );
  }
}

export function MediaFrame({ src, alt, className = '', priority = false }: MediaFrameProps) {
  const [failed, setFailed] = useState(false);
  const isSvg = src.startsWith('svg:');

  if (isSvg) {
    return (
      <div className={`relative overflow-hidden bg-[#EFE7DA] ${className}`} role="img" aria-label={alt}>
        <EditorialSvgVisual variant={src} />
      </div>
    );
  }

  if (failed || !src) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#F5F0E8] to-[#DED1BF] flex flex-col items-center justify-center p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Home className="w-7 h-7 text-[#9A8066] mb-2" strokeWidth={1.5} />
        <span className="text-xs text-[#383A34]/80 font-medium line-clamp-2 max-w-[180px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
