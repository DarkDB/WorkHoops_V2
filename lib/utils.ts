import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove non-word chars
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
}

export function formatCurrency(amount: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency,
  }).format(amount)
}

// Removed duplicate function definitions - keeping the improved versions below

export function formatDate(date: Date | string | null | undefined): string {
  const dateObj = toValidDate(date)
  if (!dateObj) return 'Fecha no disponible'
  return new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(dateObj)
}

export function formatRelativeTime(date: Date | string | null | undefined): string {
  const dateObj = toValidDate(date)
  if (!dateObj) return 'Fecha no disponible'
  const rtf = new Intl.RelativeTimeFormat('es-ES', { numeric: 'auto' })
  
  const diffInSeconds = (dateObj.getTime() - Date.now()) / 1000
  const diffInMinutes = diffInSeconds / 60
  const diffInHours = diffInMinutes / 60
  const diffInDays = diffInHours / 24
  
  if (Math.abs(diffInDays) >= 1) {
    return rtf.format(Math.round(diffInDays), 'day')
  } else if (Math.abs(diffInHours) >= 1) {
    return rtf.format(Math.round(diffInHours), 'hour')
  } else {
    return rtf.format(Math.round(diffInMinutes), 'minute')
  }
}

export function toValidDate(date: Date | string | null | undefined): Date | null {
  if (!date) return null
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return Number.isNaN(dateObj.getTime()) ? null : dateObj
}

export function formatLocation(city?: string | null, country?: string | null): string {
  const parts = [city?.trim(), country?.trim()].filter(Boolean)
  return parts.length > 0 ? parts.join(', ') : 'Ubicación no disponible'
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function getOpportunityTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    empleo: 'Empleo',
    prueba: 'Prueba',
    torneo: 'Torneo',
    clinica: 'Clínica',
    beca: 'Beca',
    patrocinio: 'Patrocinio',
  }
  return labels[type] || type
}

export function getOpportunityLevelLabel(level: string): string {
  const labels: Record<string, string> = {
    amateur: 'Amateur',
    semi_pro: 'Semi-profesional',
    cantera: 'Cantera',
    pro: 'Profesional',
  }
  return labels[level] || level
}

export function getApplicationStateLabel(state: string): string {
  const labels: Record<string, string> = {
    pendiente: 'Pendiente',
    en_revision: 'En Revisión',
    vista: 'Vista',
    rechazada: 'Rechazada',
    aceptada: 'Aceptada',
  }
  return labels[state] || state
}

export function getApplicationStateColor(state: string): string {
  const colors: Record<string, string> = {
    pendiente: 'bg-paper-deep text-ink border-ink',
    en_revision: 'bg-paper-deep text-ink border-ink',
    vista: 'bg-paper-deep text-ink-soft border-ink',
    rechazada: 'bg-paper-deep text-ink-soft border-ink-soft',
    aceptada: 'bg-ink text-paper border-ink',
  }
  return colors[state] || 'bg-paper-deep text-ink border-ink'
}

export function getOpportunityTypeColor(type: string): string {
  const colors: Record<string, string> = {
    empleo: 'bg-ink text-paper border-ink',
    prueba: 'bg-official text-paper border-official',
    torneo: 'bg-paper text-ink border-ink',
    clinica: 'bg-paper text-ink border-ink',
    beca: 'bg-paper text-ink border-ink',
    patrocinio: 'bg-paper text-ink border-ink',
  }
  return colors[type] || 'bg-paper-deep text-ink border-ink'
}
