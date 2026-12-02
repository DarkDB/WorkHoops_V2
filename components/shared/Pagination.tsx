import Link from 'next/link'
import { cn } from '@/lib/utils'

type PaginationProps = {
  page: number
  totalPages: number
  /** Cada pagina es un enlace real: se puede abrir en otra pestana y compartir. */
  hrefFor: (page: number) => string
  className?: string
}

/** 1 … 4 5 [6] 7 8 … 20: siempre la primera, la ultima y el entorno de la actual. */
function pageWindow(page: number, totalPages: number): (number | 'gap')[] {
  const wanted = new Set<number>([1, totalPages, page - 1, page, page + 1])
  if (page <= 3) [2, 3, 4].forEach((n) => wanted.add(n))
  if (page >= totalPages - 2) [totalPages - 3, totalPages - 2, totalPages - 1].forEach((n) => wanted.add(n))
  const sorted = Array.from(wanted).filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b)
  const out: (number | 'gap')[] = []
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push('gap')
    out.push(n)
  })
  return out
}

const cell = 'wh-figures inline-flex h-11 min-w-11 items-center justify-center border-2 border-ink px-3 text-sm font-medium'

export function Pagination({ page, totalPages, hrefFor, className }: PaginationProps) {
  if (totalPages <= 1) return null

  const prev = page > 1 ? hrefFor(page - 1) : null
  const next = page < totalPages ? hrefFor(page + 1) : null

  const step = (href: string | null, label: string) =>
    href ? (
      <Link href={href} scroll={false} className={cn(cell, 'bg-paper text-ink hover:bg-paper-deep')}>
        {label}
      </Link>
    ) : (
      <span aria-disabled="true" className={cn(cell, 'border-ink/25 text-ink-soft')}>
        {label}
      </span>
    )

  return (
    <nav aria-label="Paginación" className={cn('flex flex-wrap items-center justify-between gap-3', className)}>
      {step(prev, 'Anterior')}

      <p className="wh-figures text-sm text-ink-soft sm:hidden">
        Página {page} de {totalPages}
      </p>

      <ul className="hidden items-center gap-1.5 sm:flex">
        {pageWindow(page, totalPages).map((item, i) =>
          item === 'gap' ? (
            <li key={`gap-${i}`} aria-hidden="true" className="px-1 text-ink-soft">
              …
            </li>
          ) : (
            <li key={item}>
              {item === page ? (
                <span aria-current="page" className={cn(cell, 'bg-ink text-paper')}>
                  {item}
                </span>
              ) : (
                <Link
                  href={hrefFor(item)}
                  scroll={false}
                  aria-label={`Página ${item}`}
                  className={cn(cell, 'bg-paper text-ink hover:bg-paper-deep')}
                >
                  {item}
                </Link>
              )}
            </li>
          )
        )}
      </ul>

      {step(next, 'Siguiente')}
    </nav>
  )
}
