export default function InlineTopbarLoader({ visible, label = 'Saving…' }) {
  if (!visible) return null

  return (
    <div className="contentTopbar" role="status" aria-live="polite">
      <div className="contentTopbarInner">
        <div className="contentTopbarShimmer" aria-hidden="true" />
        <span className="contentTopbarLabel">{label}</span>
      </div>
    </div>
  )
}

