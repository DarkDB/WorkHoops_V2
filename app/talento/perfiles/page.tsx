'use client'

import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Navbar } from '@/components/shared/Navbar'
import { Pagination } from '@/components/shared/Pagination'
import { TalentBill, positionLabel, type TalentBillData } from '@/components/talent/TalentBill'
import ClubRecruitmentActions from '@/components/talent/ClubRecruitmentActions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, SlidersHorizontal, X } from 'lucide-react'

type PipelineStatus = 'SAVED' | 'CONTACTED' | 'INVITED' | 'SIGNED' | 'REJECTED'

type ApiProfile = Omit<TalentBillData, 'age'> & {
  birthDate: string | null
}

type ApiResponse = {
  profiles: ApiProfile[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  locked: boolean
}

// La URL es la fuente de verdad: una busqueda se puede enviar tal cual por
// WhatsApp y el boton de atras de la pagina funciona.
const TEXT_KEYS = ['q', 'ciudad', 'nivel', 'alt_min', 'alt_max', 'edad_min', 'edad_max'] as const
type TextKey = (typeof TEXT_KEYS)[number]

const API_NAMES: Record<string, string> = {
  q: 'search',
  rol: 'role',
  ciudad: 'city',
  puesto: 'position',
  nivel: 'level',
  disp: 'availabilityStatus',
  alt_min: 'minHeight',
  alt_max: 'maxHeight',
  edad_min: 'minAge',
  edad_max: 'maxAge',
  solo: 'availableOnly',
  pagina: 'page',
}

const ADVANCED_KEYS = ['nivel', 'disp', 'alt_min', 'alt_max', 'edad_min', 'edad_max'] as const

const DISPONIBILIDAD: Record<string, string> = {
  AVAILABLE: 'Disponible',
  OPEN_TO_OFFERS: 'Abierto a ofertas',
  NOT_AVAILABLE: 'No disponible',
}

function ageFrom(birthDate: string | null): number | null {
  if (!birthDate) return null
  const birth = new Date(birthDate)
  if (Number.isNaN(birth.getTime())) return null
  const now = new Date()
  let age = now.getFullYear() - birth.getFullYear()
  const m = now.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--
  return age >= 0 ? age : null
}

function ResultsSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      aria-hidden="true"
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-[22rem] animate-pulse border-2 border-ink/20 bg-paper-deep" />
      ))}
    </div>
  )
}

function TalentDirectory() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { data: session } = useSession()
  const isClubOrAgency = session?.user?.role === 'club' || session?.user?.role === 'agencia'

  const query = searchParams.toString()
  const page = Math.max(1, Number(searchParams.get('pagina')) || 1)

  const [data, setData] = useState<ApiResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  const [shortlistMap, setShortlistMap] = useState<Record<string, { status: PipelineStatus }>>({})
  const [showAdvanced, setShowAdvanced] = useState(() => ADVANCED_KEYS.some((k) => searchParams.get(k)))

  // Los campos de texto se escriben en local y suben a la URL con retardo.
  const [draft, setDraft] = useState<Record<TextKey, string>>(() => {
    const initial = {} as Record<TextKey, string>
    TEXT_KEYS.forEach((k) => (initial[k] = searchParams.get(k) ?? ''))
    return initial
  })
  const lastPushed = useRef(query)
  const resultsRef = useRef<HTMLDivElement>(null)
  const previousPage = useRef(page)

  const writeParams = (mutate: (p: URLSearchParams) => void, mode: 'replace' | 'push' = 'replace') => {
    const next = new URLSearchParams(searchParams.toString())
    mutate(next)
    next.delete('pagina')
    const qs = next.toString()
    lastPushed.current = qs
    router[mode](qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  // URL -> campos de texto, solo cuando el cambio no lo hemos hecho nosotros
  // (limpiar filtros, atras/adelante); si no, pisariamos lo que se esta tecleando.
  useEffect(() => {
    if (query === lastPushed.current) return
    const synced = {} as Record<TextKey, string>
    TEXT_KEYS.forEach((k) => (synced[k] = searchParams.get(k) ?? ''))
    setDraft(synced)
    lastPushed.current = query
  }, [query, searchParams])

  // Campos de texto -> URL, con retardo.
  useEffect(() => {
    const changed = TEXT_KEYS.some((k) => draft[k].trim() !== (searchParams.get(k) ?? ''))
    if (!changed) return
    const timeout = setTimeout(() => {
      writeParams((p) => {
        TEXT_KEYS.forEach((k) => {
          const value = draft[k].trim()
          if (value) p.set(k, value)
          else p.delete(k)
        })
      })
    }, 350)
    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft])

  // Carga de resultados
  useEffect(() => {
    const controller = new AbortController()
    const api = new URLSearchParams()
    searchParams.forEach((value, key) => {
      if (API_NAMES[key] && value) api.set(API_NAMES[key], value)
    })
    if (!isClubOrAgency) api.delete('availableOnly')

    setIsLoading(true)
    setFailed(false)
    fetch(`/api/talent/list?${api.toString()}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((json: ApiResponse) => {
        setData(json)
        setIsLoading(false)
      })
      .catch((error) => {
        if (error?.name === 'AbortError') return
        setFailed(true)
        setIsLoading(false)
      })
    return () => controller.abort()
  }, [query, isClubOrAgency, searchParams, retry])

  // Al cambiar de pagina, volver al principio de los resultados.
  useEffect(() => {
    if (previousPage.current !== page) {
      resultsRef.current?.scrollIntoView({ block: 'start' })
      previousPage.current = page
    }
  }, [page])

  useEffect(() => {
    if (!isClubOrAgency) {
      setShortlistMap({})
      return
    }
    fetch('/api/talent/shortlist')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!json) return
        const next: Record<string, { status: PipelineStatus }> = {}
        for (const item of json.items || []) next[item.talentProfileId] = { status: item.status }
        setShortlistMap(next)
      })
      .catch(() => {})
  }, [isClubOrAgency])

  const hrefFor = (target: number) => {
    const next = new URLSearchParams(searchParams.toString())
    if (target > 1) next.set('pagina', String(target))
    else next.delete('pagina')
    const qs = next.toString()
    return qs ? `${pathname}?${qs}` : pathname
  }

  const setSelect = (key: string, value: string) =>
    writeParams((p) => {
      if (value && value !== 'all') p.set(key, value)
      else p.delete(key)
    })

  // Filtros activos, para mostrarlos y poder quitarlos de uno en uno
  const activeFilters = useMemo(() => {
    const chips: { label: string; keys: string[] }[] = []
    const get = (k: string) => searchParams.get(k) ?? ''
    if (get('q')) chips.push({ label: `«${get('q')}»`, keys: ['q'] })
    if (get('rol')) chips.push({ label: get('rol') === 'entrenador' ? 'Entrenadores' : 'Jugadores', keys: ['rol'] })
    if (get('puesto')) chips.push({ label: positionLabel(get('puesto')) || get('puesto'), keys: ['puesto'] })
    if (get('ciudad')) chips.push({ label: get('ciudad'), keys: ['ciudad'] })
    if (get('nivel')) chips.push({ label: get('nivel'), keys: ['nivel'] })
    if (get('disp')) chips.push({ label: DISPONIBILIDAD[get('disp')] || get('disp'), keys: ['disp'] })
    if (get('solo') && isClubOrAgency) chips.push({ label: 'Solo disponibles', keys: ['solo'] })
    if (get('alt_min') || get('alt_max'))
      chips.push({ label: `Altura ${get('alt_min') || '…'}–${get('alt_max') || '…'} cm`, keys: ['alt_min', 'alt_max'] })
    if (get('edad_min') || get('edad_max'))
      chips.push({ label: `Edad ${get('edad_min') || '…'}–${get('edad_max') || '…'}`, keys: ['edad_min', 'edad_max'] })
    return chips
  }, [searchParams, isClubOrAgency])

  const clearAll = () => {
    lastPushed.current = ''
    router.replace(pathname, { scroll: false })
    const cleared = {} as Record<TextKey, string>
    TEXT_KEYS.forEach((k) => (cleared[k] = ''))
    setDraft(cleared)
  }

  const profiles = data?.profiles ?? []
  const total = data?.total ?? 0
  const pageSize = data?.pageSize ?? 12
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  const textField = (key: TextKey, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={`f-${key}`} className="wh-band text-xs text-ink-soft">
        {label}
      </Label>
      <Input
        id={`f-${key}`}
        value={draft[key]}
        onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
        {...props}
      />
    </div>
  )

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 border-b-4 border-ink pb-5">
          <div>
            <h1 className="wh-display text-5xl text-ink sm:text-7xl">Talento</h1>
            <p className="mt-2 max-w-xl text-ink-soft">
              Jugadores y entrenadores que buscan equipo. Filtra, abre la ficha y contacta.
            </p>
          </div>
          {data && !failed && (
            <p className="wh-figures wh-band text-sm text-ink">
              {total} {total === 1 ? 'ficha' : 'fichas'}
            </p>
          )}
        </header>

        <section aria-label="Filtros" className="mb-6 border-2 border-ink bg-paper p-4 sm:p-5">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-[2fr_1fr_1fr]">
            <div className="col-span-2 space-y-1.5 md:col-span-1">
              <Label htmlFor="f-q" className="wh-band text-xs text-ink-soft">
                Buscar
              </Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <Input
                  id="f-q"
                  type="search"
                  placeholder="Nombre o ciudad"
                  value={draft.q}
                  onChange={(e) => setDraft((d) => ({ ...d, q: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="wh-band text-xs text-ink-soft">Puesto</Label>
              <Select value={searchParams.get('puesto') || 'all'} onValueChange={(v) => setSelect('puesto', v)}>
                <SelectTrigger aria-label="Puesto">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="base">Base</SelectItem>
                  <SelectItem value="escolta">Escolta</SelectItem>
                  <SelectItem value="alero">Alero</SelectItem>
                  <SelectItem value="ala-pivot">Ala-pívot</SelectItem>
                  <SelectItem value="pivot">Pívot</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {textField('ciudad', 'Ciudad', { placeholder: 'Ej. Zaragoza' })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              aria-expanded={showAdvanced}
              aria-controls="filtros-avanzados"
              className="wh-band inline-flex items-center gap-2 text-sm text-ink underline decoration-2 underline-offset-4 hover:decoration-hot"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {showAdvanced ? 'Menos filtros' : 'Más filtros'}
            </button>

            <div className="flex items-center gap-2 text-sm">
              <span className="wh-band text-xs text-ink-soft">Rol</span>
              <div role="group" aria-label="Rol" className="flex">
                {[
                  ['', 'Todos'],
                  ['jugador', 'Jugadores'],
                  ['entrenador', 'Entrenadores'],
                ].map(([value, label]) => {
                  const current = searchParams.get('rol') ?? ''
                  const active = current === value
                  return (
                    <button
                      key={value || 'todos'}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelect('rol', value)}
                      className={`-ml-0.5 h-9 border-2 border-ink px-3 text-sm font-medium first:ml-0 ${
                        active ? 'bg-ink text-paper' : 'bg-paper text-ink hover:bg-paper-deep'
                      }`}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>

            {isClubOrAgency && (
              <label className="flex items-center gap-2 text-sm text-ink">
                <Checkbox
                  checked={searchParams.get('solo') === 'true'}
                  onCheckedChange={(checked) => setSelect('solo', checked === true ? 'true' : '')}
                />
                Solo disponibles
              </label>
            )}
          </div>

          {showAdvanced && (
            <div id="filtros-avanzados" className="mt-4 grid gap-4 border-t-2 border-ink/15 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              {textField('nivel', 'Nivel', { placeholder: 'Ej. Tercera FEB' })}

              <div className="space-y-1.5">
                <Label className="wh-band text-xs text-ink-soft">Disponibilidad</Label>
                <Select value={searchParams.get('disp') || 'all'} onValueChange={(v) => setSelect('disp', v)}>
                  <SelectTrigger aria-label="Disponibilidad">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Cualquiera</SelectItem>
                    <SelectItem value="AVAILABLE">Disponible</SelectItem>
                    <SelectItem value="OPEN_TO_OFFERS">Abierto a ofertas</SelectItem>
                    <SelectItem value="NOT_AVAILABLE">No disponible</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <fieldset className="space-y-1.5">
                <legend className="wh-band text-xs text-ink-soft">Altura (cm)</legend>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    aria-label="Altura mínima"
                    type="number"
                    inputMode="numeric"
                    min={120}
                    max={250}
                    placeholder="Mín."
                    value={draft.alt_min}
                    onChange={(e) => setDraft((d) => ({ ...d, alt_min: e.target.value }))}
                  />
                  <Input
                    aria-label="Altura máxima"
                    type="number"
                    inputMode="numeric"
                    min={120}
                    max={250}
                    placeholder="Máx."
                    value={draft.alt_max}
                    onChange={(e) => setDraft((d) => ({ ...d, alt_max: e.target.value }))}
                  />
                </div>
              </fieldset>

              <fieldset className="space-y-1.5">
                <legend className="wh-band text-xs text-ink-soft">Edad</legend>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    aria-label="Edad mínima"
                    type="number"
                    inputMode="numeric"
                    min={10}
                    max={60}
                    placeholder="Mín."
                    value={draft.edad_min}
                    onChange={(e) => setDraft((d) => ({ ...d, edad_min: e.target.value }))}
                  />
                  <Input
                    aria-label="Edad máxima"
                    type="number"
                    inputMode="numeric"
                    min={10}
                    max={60}
                    placeholder="Máx."
                    value={draft.edad_max}
                    onChange={(e) => setDraft((d) => ({ ...d, edad_max: e.target.value }))}
                  />
                </div>
              </fieldset>
            </div>
          )}

          {activeFilters.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-ink/15 pt-4">
              {activeFilters.map((chip) => (
                <button
                  key={chip.keys.join('-')}
                  type="button"
                  aria-label={`Quitar filtro ${chip.label}`}
                  onClick={() => {
                    const resetDraft = chip.keys.filter((k): k is TextKey => (TEXT_KEYS as readonly string[]).includes(k))
                    if (resetDraft.length) {
                      setDraft((d) => {
                        const next = { ...d }
                        resetDraft.forEach((k) => (next[k] = ''))
                        return next
                      })
                    }
                    writeParams((p) => chip.keys.forEach((k) => p.delete(k)))
                  }}
                  className="inline-flex h-8 items-center gap-1.5 border-2 border-ink bg-paper-deep px-2.5 text-sm text-ink hover:bg-paper"
                >
                  {chip.label}
                  <X className="h-3.5 w-3.5" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAll}
                className="wh-band ml-1 text-sm text-ink underline decoration-2 underline-offset-4 hover:decoration-hot"
              >
                Limpiar todo
              </button>
            </div>
          )}
        </section>

        <div ref={resultsRef} className="scroll-mt-4" aria-live="polite" aria-busy={isLoading}>
          {data && !failed && total > 0 && !data.locked && (
            <p className="wh-figures mb-4 text-sm text-ink-soft">
              Mostrando {from}–{to} de {total}
            </p>
          )}

          {failed ? (
            <div className="border-2 border-ink bg-paper p-8 text-center">
              <p className="wh-display text-3xl text-ink">No hemos podido cargar las fichas</p>
              <p className="mt-2 text-ink-soft">Suele ser un fallo momentáneo. Inténtalo otra vez.</p>
              <Button className="mt-5" onClick={() => setRetry((n) => n + 1)}>
                Reintentar
              </Button>
            </div>
          ) : isLoading && !data ? (
            <ResultsSkeleton />
          ) : data?.locked ? (
            <div className="border-2 border-ink bg-paper p-8 text-center sm:p-12">
              <p className="wh-display text-4xl text-ink sm:text-5xl">
                Quedan {Math.max(total - pageSize, 0)} fichas más
              </p>
              <p className="mx-auto mt-3 max-w-md text-ink-soft">
                Crea tu cuenta, es gratis, y navega por todas las fichas y contacta con quien te interese.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href="/auth/register">
                  <Button className="bg-hot px-6 font-semibold text-paper hover:bg-hot-deep">Crear cuenta</Button>
                </Link>
                <Link href="/auth/login">
                  <Button variant="outline">Ya tengo cuenta</Button>
                </Link>
              </div>
            </div>
          ) : profiles.length === 0 ? (
            <div className="border-2 border-ink bg-paper p-8 text-center sm:p-12">
              <p className="wh-display text-4xl text-ink">Ninguna ficha con estos filtros</p>
              <p className="mx-auto mt-2 max-w-md text-ink-soft">
                Prueba con menos filtros o con otra ciudad cercana.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {activeFilters.length > 0 && <Button onClick={clearAll}>Limpiar filtros</Button>}
                <Link href="/talento#formulario">
                  <Button variant="outline">Crear mi ficha</Button>
                </Link>
              </div>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${
                isLoading ? 'opacity-50' : 'opacity-100'
              }`}
            >
              {profiles.map((profile) => (
                <div key={profile.id} className="flex flex-col gap-2">
                  <div className="flex-1">
                    <TalentBill profile={{ ...profile, age: ageFrom(profile.birthDate) }} />
                  </div>
                  {isClubOrAgency && profile.role === 'jugador' && (
                    <div className="border-2 border-ink bg-paper px-4 py-3">
                      <ClubRecruitmentActions
                        profileId={profile.id}
                        profileName={profile.fullName}
                        initialShortlisted={!!shortlistMap[profile.id]}
                        initialPipelineStatus={shortlistMap[profile.id]?.status || null}
                        compact
                        onStateChange={(next) => {
                          setShortlistMap((prev) => {
                            const copy = { ...prev }
                            if (!next.shortlisted) delete copy[profile.id]
                            else if (next.pipelineStatus) copy[profile.id] = { status: next.pipelineStatus }
                            return copy
                          })
                        }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {!failed && data && data.totalPages > 1 && (
          <Pagination page={data.page} totalPages={data.totalPages} hrefFor={hrefFor} className="mt-8" />
        )}

        <section className="mt-14 border-4 border-ink bg-hot p-8 text-paper sm:p-12">
          <h2 className="wh-display text-4xl sm:text-5xl">¿Buscas equipo?</h2>
          <p className="mt-2 max-w-xl text-paper">
            Crea tu ficha gratis y que los clubes te encuentren con tu puesto, tu altura y tu disponibilidad.
          </p>
          <Link href="/talento#formulario" className="mt-6 inline-block">
            <Button variant="secondary" size="lg">
              Crear mi ficha
            </Button>
          </Link>
        </section>
      </main>
    </div>
  )
}

export default function PerfilesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-paper" />}>
      <TalentDirectory />
    </Suspense>
  )
}
