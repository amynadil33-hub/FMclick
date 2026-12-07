import { isDemoMode } from '@/lib/env'

export function DemoBanner() {
  if (!isDemoMode) return null
  return (
    <div role="note" className="bg-bronze px-4 py-2 text-center text-xs text-ink-foreground">
      <strong className="font-semibold">Preview mode:</strong> Supabase is not connected. Members, points and sign-ins
      shown here are labelled demo data and reset when the server restarts.
    </div>
  )
}
