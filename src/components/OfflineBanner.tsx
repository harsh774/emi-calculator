import '../styles/schedule.css'

export function OfflineBanner() {
  return (
    <div role="status" className="glass offline-banner">
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B26A00" strokeWidth="2" strokeLinecap="round">
        <path d="M2 8.5a15 15 0 0 1 5-3M22 8.5a15 15 0 0 0-8.5-4.3M5.5 12a10 10 0 0 1 3-1.8M18.5 12a10 10 0 0 0-2-1.4M9 15.5a5 5 0 0 1 6 0M12 19.5v.01M3 3l18 18" />
      </svg>
      <p>
        <b>You are offline.</b> The calculator still works, because every figure is worked out on your device. Downloading the schedule comes back when you reconnect.
      </p>
    </div>
  )
}
