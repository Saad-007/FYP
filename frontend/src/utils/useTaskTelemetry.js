// src/utils/useTaskTelemetry.js
import { useRef, useEffect } from 'react'
import { calculatePerformanceScore } from './eloEngine'

const fresh = () => ({ wrongCount: 0, hintsUsed: 0, start: Date.now(), done: false, locked: false })

/** Counts mistakes, hints and time for one task. Resets when `data` changes. */
export function useTaskTelemetry(data) {
  const ref = useRef(fresh())
  useEffect(() => { ref.current = fresh() }, [data])

  return {
    isDone: () => ref.current.done,
    isLocked: () => ref.current.locked,
    addHint: () => { ref.current.hintsUsed += 1 },
    // lockMs stops repeat clicks on "Check" from counting the same mistake twice
    addWrong: (lockMs = 0) => {
      const t = ref.current
      t.wrongCount += 1
      if (lockMs) { t.locked = true; setTimeout(() => { t.locked = false }, lockMs) }
    },
    // Call once on success. unrated = result should not change the rating.
    finish: ({ unrated = false } = {}) => {
      const t = ref.current
      t.done = true
      const m = { wrongCount: t.wrongCount, hintsUsed: t.hintsUsed, timeSpent: Math.round((Date.now() - t.start) / 1000) }
      return { ...m, unrated, performanceScore: calculatePerformanceScore({ ...m, targetSeconds: data?.targetSeconds }) }
    },
  }
}
