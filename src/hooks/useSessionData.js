import { useContext } from 'react'
import { SessionDataContext } from '../contexts/session-data-context.js'

export function useSessionData() {
  return useContext(SessionDataContext)
}
