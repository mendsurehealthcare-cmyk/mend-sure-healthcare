// Detailed two-tone medical illustrations for the home page's specialty grid
// (the plain Material Symbols in specialtyIcons.js read too thin at this
// size). Navy body (`currentColor`) with a teal accent; anything without a
// drawing here falls back to the Material Symbol.
import Icon from './Icon';
import { specialtyIcon } from '../lib/specialtyIcons';

const ACCENT = 'var(--color-secondary, #0f8a8f)';

const ART = {
  'Cardiac Surgery': (
    <>
      <path
        d="M24 41C14 34 7 27.5 7 19.5 7 14 11 10 16 10c3.4 0 6.3 1.8 8 4.6C25.7 11.8 28.6 10 32 10c5 0 9 4 9 9.5C41 27.5 34 34 24 41Z"
        fill="currentColor"
      />
      <path d="M19 6v6M24 5v8M29 6v6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M4 24h9l3-6 5 12 4-9 2 3h17"
        fill="none"
        stroke={ACCENT}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  Oncology: (
    <>
      <path
        d="M24 6c-4.5 0-7 3.5-7 7.5 0 3.2 1.8 6.4 4.2 9.8L10 40l5 2 9-13.5L33 42l5-2-11.2-16.7c2.4-3.4 4.2-6.6 4.2-9.8C31 9.5 28.5 6 24 6Zm0 5c1.8 0 2.5 1.2 2.5 2.6 0 1.5-1 3.4-2.5 5.6-1.5-2.2-2.5-4.1-2.5-5.6 0-1.4.7-2.6 2.5-2.6Z"
        fill="currentColor"
      />
      <circle cx="38" cy="12" r="5" fill={ACCENT} />
      <path d="M38 9.5v5M35.5 12h5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  Neurosurgery: (
    <>
      <path
        d="M23 8c-2-2-6-2-8 0-3.5-.5-6.5 2.5-6 6-3 1.5-4 5.5-2 8.5-1.5 3 0 7 3.5 8 .5 3.5 4 5.5 7.5 4.5 1.5 2 3.5 2.5 5 2V8Z"
        fill="currentColor"
      />
      <path
        d="M25 8c2-2 6-2 8 0 3.5-.5 6.5 2.5 6 6 3 1.5 4 5.5 2 8.5 1.5 3 0 7-3.5 8-.5 3.5-4 5.5-7.5 4.5-1.5 2-3.5 2.5-5 2V8Z"
        fill="currentColor"
      />
      <path
        d="M12 16c3 0 4 2 4 4M10 26c3-1 5 0 6 2M19 12v5M30 13c-2 1-2 3-1 5M36 20c-3 0-4 2-4 4M33 30c-2-1-4 0-5 2"
        fill="none"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M24 36v8" stroke={ACCENT} strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  'Spine Surgery': (
    <>
      {[6, 15, 24, 33].map((y) => (
        <g key={y}>
          <rect x="15" y={y} width="18" height="6.5" rx="2.5" fill="currentColor" />
          <path d={`M15 ${y + 3.2}h-6M33 ${y + 3.2}h6`} stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      {[12.5, 21.5, 30.5, 39.5].map((y) => (
        <rect key={y} x="18" y={y} width="12" height="2.5" rx="1.2" fill={ACCENT} />
      ))}
    </>
  ),
  Orthopedics: (
    <>
      <path
        d="M14 4c-2.8 0-4.5 2.6-3.6 5 .3.8.1 1.6-.5 2.1-2 2-.6 5.6 2.3 5.6.8 0 1.5.4 1.9 1.1L19 26h7l-6-11c-.4-.7-.4-1.5 0-2.2C21.6 9.7 20 4 14 4Z"
        fill="currentColor"
      />
      <path
        d="M34 44c2.8 0 4.5-2.6 3.6-5-.3-.8-.1-1.6.5-2.1 2-2 .6-5.6-2.3-5.6-.8 0-1.5-.4-1.9-1.1L29 22h-7l6 11c.4.7.4 1.5 0 2.2C26.4 38.3 28 44 34 44Z"
        fill="currentColor"
      />
      <circle cx="35" cy="12" r="7" fill={ACCENT} />
      <path d="M35 8.5v7M31.5 12h7" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  'Liver Transplant': (
    <>
      <path
        d="M6 18c0-5 4-8 10-8 8 0 18-1 24 2 4 2 3.5 7-1 10-5 3.5-12 9-17 13-3 2.4-6 1-7.5-2C11 27 6 25 6 18Z"
        fill="currentColor"
      />
      <path d="M26 11c-1.5 6-1 12 1 17" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M30 38c4 0 8-2 9.5-6M39.5 32l-3.5.5M39.5 32l.5 3.5"
        fill="none"
        stroke={ACCENT}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  'Bone Marrow': (
    <>
      <path
        d="M20 6C14 14 9 20 9 26a11 11 0 0 0 22 0C31 20 26 14 20 6Z"
        fill="currentColor"
      />
      <circle cx="16" cy="27" r="2.3" fill="#fff" />
      <circle cx="23" cy="23" r="2" fill="#fff" />
      <circle cx="22" cy="31" r="1.8" fill="#fff" />
      <circle cx="34" cy="32" r="7" fill="none" stroke={ACCENT} strokeWidth="3" />
      <path d="M39 37l5 5" stroke={ACCENT} strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  IVF: (
    <>
      <circle cx="22" cy="26" r="15" fill="currentColor" />
      <circle cx="22" cy="26" r="11" fill="none" stroke="#fff" strokeWidth="1.5" opacity=".6" />
      <circle cx="18.5" cy="23" r="3.5" fill="#fff" />
      <circle cx="25.5" cy="23" r="3.5" fill="#fff" />
      <circle cx="18.5" cy="30" r="3.5" fill="#fff" />
      <circle cx="25.5" cy="30" r="3.5" fill="#fff" />
      <path d="M34 14 44 4" stroke={ACCENT} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M31 17l4.5-4.5" stroke={ACCENT} strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  Gynaecology: (
    <>
      <path
        d="M17 14c0-4 3-6 7-6s7 2 7 6v6c0 3-2 5-4 6.5V34h-6v-7.5C19 25 17 23 17 20v-6Z"
        fill="currentColor"
      />
      <path
        d="M17 15c-3-1-6-1-8 1-2 2-1.5 5 .5 6M31 15c3-1 6-1 8 1 2 2 1.5 5-.5 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="9" cy="24" r="3.5" fill={ACCENT} />
      <circle cx="39" cy="24" r="3.5" fill={ACCENT} />
      <path d="M21 34h6l-1 8h-4l-1-8Z" fill="currentColor" />
    </>
  ),
  'Weight Loss Surgery': (
    <>
      <path
        d="M15 6h18l-1.5 9c3 3 4.5 7 4.5 11 0 8-5 16-12 16s-12-8-12-16c0-4 1.5-8 4.5-11L15 6Z"
        fill="currentColor"
      />
      <path d="M18 11h12" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 22c2 2 6 2 8 0" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M4 20l5 4-5 4M44 20l-5 4 5 4"
        fill="none"
        stroke={ACCENT}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  'Kidney Transplant': (
    <>
      <path
        d="M18 6c-6 0-11 6-11 15s4 17 11 17c4 0 6-3 6-6 0-2-1.5-3.5-3-4.5-2-1.3-2-4.7 0-6 1.5-1 3-2.5 3-4.5C24 11 22 6 18 6Z"
        fill="currentColor"
      />
      <path d="M21 24h6c3 0 4 3 4 6v12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M13 15c-2 4-2 10 0 14" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="38" cy="12" r="7" fill={ACCENT} />
      <path d="M38 8.5v7M34.5 12h7" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  'Cosmetic Surgery': (
    <>
      <path
        d="M22 5c-8 0-13 6-13 14 0 5 1.5 9 4 12 1.5 6 5 12 9 12s7.5-6 9-12c2.5-3 4-7 4-12 0-8-5-14-13-14Z"
        fill="currentColor"
      />
      <path d="M15 20c1.5-1 3.5-1 5 0M24 20c1.5-1 3.5-1 5 0M19 32c2 1.5 4 1.5 6 0" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M38 4l1.6 4.4L44 10l-4.4 1.6L38 16l-1.6-4.4L32 10l4.4-1.6L38 4Z"
        fill={ACCENT}
      />
    </>
  ),
};

export default function SpecialtyArt({ specialty, className = '' }) {
  const art = ART[specialty];
  if (!art) return <Icon name={specialtyIcon(specialty)} className="!text-[32px]" />;
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      {art}
    </svg>
  );
}
