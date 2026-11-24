const HOURS: Record<string, number> = { HIGH: 24, MEDIUM: 48, LOW: 72 }

export function slaTargetAt(priority: string, from = new Date()): Date {
  const hours = HOURS[priority] ?? 48
  return new Date(from.getTime() + hours * 60 * 60 * 1000)
}

export function reopenUntil(from = new Date()): Date {
  return new Date(from.getTime() + 7 * 24 * 60 * 60 * 1000)
}