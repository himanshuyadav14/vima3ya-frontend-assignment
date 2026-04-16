import { useEffect, useMemo, useState } from 'react'

export function useCumulativeSectionObserver({
  scrollRootRef,
  sectionRefs,
  sectionIds,
  threshold = 0.5,
}) {
  // Keep a simple "visitedSections" array as requested by the assignment.
  // It only grows (never un-highlights) and contains no duplicates.
  const [visitedSections, setVisitedSections] = useState([])

  const orderedIds = useMemo(() => sectionIds ?? [], [sectionIds])

  useEffect(() => {
    const rootEl = scrollRootRef.current
    const sections = sectionRefs
      .map((r) => r.current)
      .filter(Boolean)

    if (!rootEl || sections.length === 0) return

    // Why IntersectionObserver:
    // It detects actual element visibility inside the scroll container efficiently,
    // without manual scroll listeners or "scroll position math".
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          if (entry.intersectionRatio < threshold) continue

          const id = String(entry.target?.id || '')
          const idx = orderedIds.indexOf(id)
          if (idx === -1) continue

          // Cumulative rule:
          // when a section becomes visible, mark it and all previous ones as visited.
          setVisitedSections((prev) => {
            const next = orderedIds.slice(0, idx + 1)
            if (next.every((x) => prev.includes(x))) return prev
            return Array.from(new Set([...prev, ...next]))
          })
        }
      },
      { root: rootEl, threshold },
    )

    sections.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [orderedIds, scrollRootRef, sectionRefs, threshold])

  return visitedSections
}

