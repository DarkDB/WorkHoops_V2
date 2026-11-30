'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { CheckCircle2, Circle, Trophy, Share2 } from 'lucide-react'

export interface ChecklistItem {
  id: string
  label: string
  completed: boolean
  ctaLabel: string
  ctaHref: string
}

interface ActivationChecklistProps {
  items: ChecklistItem[]
  role: string
  profileSlug: string
}

export default function ActivationChecklist({ items, role, profileSlug }: ActivationChecklistProps) {
  const [localCompleted, setLocalCompleted] = useState<Record<string, boolean>>({})
  const [copied, setCopied] = useState(false)

  // Load localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(`checklist_${role}_${profileSlug}`)
    if (stored) {
      try {
        setLocalCompleted(JSON.parse(stored))
      } catch {
        // ignore
      }
    }
  }, [role, profileSlug])

  const mergedItems = items.map((item) => ({
    ...item,
    completed: item.completed || !!localCompleted[item.id],
  }))

  const completedCount = mergedItems.filter((i) => i.completed).length
  const totalCount = mergedItems.length
  const progressPercent = Math.round((completedCount / totalCount) * 100)
  const allDone = completedCount === totalCount

  if (allDone) {
    return (
      <div className="mb-6 bg-paper-deep border border-ink p-4 flex items-center gap-3">
        <Trophy className="w-6 h-6 text-ink shrink-0" />
        <p className="text-sm font-semibold text-ink">
          Perfil completo — ¡Los clubes pueden encontrarte!
        </p>
      </div>
    )
  }

  const handleShareClick = () => {
    const baseUrl = window.location.origin
    const rolePrefix = role === 'jugador' ? 'jugador' : role === 'entrenador' ? 'entrenador' : 'club'
    const url = `${baseUrl}/${rolePrefix}/${profileSlug}`
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true)
      const next = { ...localCompleted, share: true }
      setLocalCompleted(next)
      localStorage.setItem(`checklist_${role}_${profileSlug}`, JSON.stringify(next))
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="mb-6 bg-paper border border-ink p-5">
      <div className="mb-3">
        <h3 className="text-base font-bold text-ink">Completa tu perfil 🏀</h3>
        <p className="text-sm text-ink-soft">Aparece en más búsquedas de clubes</p>
      </div>

      {/* Progress bar */}
      <div className="mb-1 flex items-center justify-between text-xs text-ink-soft">
        <span>{completedCount} de {totalCount} completados</span>
        <span className="font-medium text-hot">{progressPercent}%</span>
      </div>
      <div className="bg-paper-deep h-2 mb-4">
        <div
          className="bg-hot h-2 transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {progressPercent >= 80 && progressPercent < 100 && (
        <p className="text-xs text-hot font-medium mb-3">
          ¡Casi listo! Un perfil completo recibe 3x más visitas
        </p>
      )}

      {/* Items */}
      <ul className="space-y-2">
        {mergedItems.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              {item.completed ? (
                <CheckCircle2 className="w-5 h-5 text-ink shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-ink-soft shrink-0" />
              )}
              <span
                className={`text-sm truncate ${
                  item.completed ? 'text-ink-soft line-through' : 'text-ink'
                }`}
              >
                {item.label}
              </span>
            </div>

            {!item.completed && item.ctaLabel && (
              item.id === 'share' ? (
                <button
                  onClick={handleShareClick}
                  className="flex items-center gap-1 text-xs font-medium text-hot hover:text-hot border border-ink rounded px-2 py-0.5 shrink-0 transition-colors"
                >
                  <Share2 className="w-3 h-3" />
                  {copied ? '¡Copiado!' : item.ctaLabel}
                </button>
              ) : (
                <Link
                  href={item.ctaHref}
                  className="text-xs font-medium text-hot hover:text-hot border border-ink rounded px-2 py-0.5 shrink-0 transition-colors"
                >
                  {item.ctaLabel}
                </Link>
              )
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
