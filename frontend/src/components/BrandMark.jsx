export default function BrandMark({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect x="2.5" y="2.5" width="8" height="8" rx="2" stroke="#2563eb" strokeWidth="2" />
      <rect x="5.25" y="5.25" width="2.5" height="2.5" rx="0.6" fill="#2563eb" />
      <rect x="13.5" y="2.5" width="8" height="8" rx="2" stroke="#2563eb" strokeWidth="2" />
      <rect x="16.25" y="5.25" width="2.5" height="2.5" rx="0.6" fill="#2563eb" />
      <rect x="2.5" y="13.5" width="8" height="8" rx="2" stroke="#2563eb" strokeWidth="2" />
      <rect x="5.25" y="16.25" width="2.5" height="2.5" rx="0.6" fill="#2563eb" />
      <path d="M14 14h3v3h-3zM18.5 14H21v2.5h-2.5zM14 18.5h2.5V21H14zM18.5 18.5H21V21h-2.5z" fill="#2563eb" />
    </svg>
  );
}
