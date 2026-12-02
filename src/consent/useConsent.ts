import { useSyncExternalStore } from 'react'
import { getConsent, subscribe, type ConsentRecord } from './consent'

/** Escolha atual de cookies (ou `null` se ainda não houve escolha). Re-renderiza quando ela muda. */
export function useConsent(): ConsentRecord | null {
  return useSyncExternalStore(subscribe, getConsent, () => null)
}
