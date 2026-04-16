import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export function useFormCompleteTrigger({
  values,
  errors,
  requiredFieldNames,
  enabled = true,
  onFormComplete,
  loaderMs = 3000,
  debounceMs = 400,
}) {
  const [loading, setLoading] = useState(false)
  const lastTriggeredHashRef = useRef(null)
  const loaderTimerRef = useRef(null)
  const debounceTimerRef = useRef(null)

  const valuesRef = useRef(values)
  const errorsRef = useRef(errors)

  useEffect(() => {
    valuesRef.current = values
    errorsRef.current = errors
  }, [values, errors])

  const allFilled = useMemo(() => {
    return requiredFieldNames.every((name) => {
      const v = values?.[name]
      return typeof v === 'string' ? v.trim().length > 0 : Boolean(v)
    })
  }, [requiredFieldNames, values])

  const allValid = useMemo(() => {
    return Object.keys(errors ?? {}).length === 0
  }, [errors])

  const wrappedOnComplete = useCallback(() => {
    if (typeof onFormComplete === 'function') onFormComplete()

    setLoading(true)
    if (loaderTimerRef.current) window.clearTimeout(loaderTimerRef.current)
    loaderTimerRef.current = window.setTimeout(() => setLoading(false), loaderMs)
  }, [loaderMs, onFormComplete])

  useEffect(() => {
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = null
    }

    if (!enabled) return
    if (!allFilled || !allValid) return

    const hash = JSON.stringify(values ?? {})
    if (hash === lastTriggeredHashRef.current) return

    // Debounce: wait until user pauses typing before firing onFormComplete + shimmer.
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null

      const v = valuesRef.current
      const e = errorsRef.current
      const stillFilled = requiredFieldNames.every((name) => {
        const val = v?.[name]
        return typeof val === 'string' ? val.trim().length > 0 : Boolean(val)
      })
      const stillValid = Object.keys(e ?? {}).length === 0
      if (!stillFilled || !stillValid) return

      const h = JSON.stringify(v ?? {})
      if (h === lastTriggeredHashRef.current) return
      lastTriggeredHashRef.current = h
      queueMicrotask(wrappedOnComplete)
    }, debounceMs)

    return () => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current)
        debounceTimerRef.current = null
      }
    }
  }, [
    allFilled,
    allValid,
    debounceMs,
    enabled,
    requiredFieldNames,
    values,
    wrappedOnComplete,
  ])

  useEffect(() => {
    return () => {
      if (loaderTimerRef.current) window.clearTimeout(loaderTimerRef.current)
      if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current)
    }
  }, [])

  return { loading }
}
