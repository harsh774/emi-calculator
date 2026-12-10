export default function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" focusable="false">
      <rect width="32" height="32" rx="9" fill="#22A45D" />
      <rect x="7" y="8" width="18" height="4" rx="2" fill="#fff" />
      <rect x="7" y="14" width="13" height="4" rx="2" fill="#fff" />
      <rect x="7.9" y="20.9" width="8.2" height="2.2" rx="1.1" fill="none" stroke="#fff" strokeWidth="1.8" />
    </svg>
  )
}
