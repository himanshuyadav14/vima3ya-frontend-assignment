export default function LoaderOverlay({ visible }) {
  if (!visible) return null

  return (
    <div className="overlay" role="status" aria-live="polite">
      <div className="shimmerCard">
        <div className="shimmerBar" style={{ width: '55%' }} />
        <div className="shimmerBar" style={{ width: '85%' }} />
        <div className="shimmerBar" style={{ width: '70%' }} />
      </div>
    </div>
  )
}

