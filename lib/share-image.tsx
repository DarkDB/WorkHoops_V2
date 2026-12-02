import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { ShareProfile } from '@/lib/talent-share'
import { positionLabel } from '@/components/talent/TalentBill'

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 }

const PAPER = '#F4F1E8'
const INK = '#13110E'
const INK_SOFT = '#55504A'
const RED = '#C62B17'
const BLUE = '#17325E'

async function font(file: string) {
  return readFile(path.join(process.cwd(), 'lib/og-fonts', file))
}

/** El nombre cabe siempre en una linea: la fuente es condensada, pero hay nombres largos. */
function nameSize(name: string): number {
  if (name.length <= 14) return 150
  if (name.length <= 22) return 118
  if (name.length <= 30) return 92
  return 74
}

/** Imagen al compartir una ficha. Sin adulto confirmado no lleva ningun dato personal. */
export async function renderShareImage(profile: ShareProfile | null) {
  const [display, body] = await Promise.all([font('big-shoulders-700.ttf'), font('archivo-500.ttf')])

  // Los menores (o sin edad conocida) no llevan nombre ni datos en la imagen.
  const showData = !!profile && profile.adult
  const rows: [string, string][] = showData
    ? ([
        ['PUESTO', profile.role === 'jugador' ? positionLabel(profile.position) || '' : 'Entrenador'],
        ['NIVEL', profile.currentLevel || ''],
        ['DÓNDE', profile.city || ''],
        ['ALTURA', profile.height ? `${profile.height} cm` : ''],
      ] as [string, string][]).filter(([, v]) => v)
    : []

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: PAPER, color: INK, border: `10px solid ${INK}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: INK, color: PAPER, padding: '18px 40px', fontFamily: 'Archivo', fontSize: 28, letterSpacing: 4 }}>
          <span>{showData ? (profile!.role === 'jugador' ? 'JUGADOR' : 'ENTRENADOR') : 'FICHA DE TALENTO'}</span>
          {showData && profile!.verified ? <span style={{ background: BLUE, padding: '4px 14px' }}>VERIFICADO</span> : <span />}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '28px 40px 0' }}>
          <div style={{ fontFamily: 'Big Shoulders', fontSize: showData ? nameSize(profile!.fullName) : 130, lineHeight: 1, textTransform: 'uppercase', display: 'flex' }}>
            {showData ? profile!.fullName : 'Baloncesto español. Quién está libre.'}
          </div>

          {showData && (
            <div style={{ display: 'flex', flexDirection: 'column', marginTop: 26 }}>
              {rows.map(([label, value]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', borderTop: `2px solid ${INK}`, padding: '8px 0', fontFamily: 'Archivo', fontSize: 30 }}>
                  <span style={{ color: INK_SOFT, letterSpacing: 3 }}>{label}</span>
                  <span>{value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `4px solid ${INK}`, padding: '16px 40px', fontFamily: 'Big Shoulders', fontSize: 44, textTransform: 'uppercase' }}>
          <span>WorkHoops</span>
          <span style={{ color: RED }}>workhoops.com</span>
        </div>
      </div>
    ),
    {
      ...SHARE_IMAGE_SIZE,
      fonts: [
        { name: 'Big Shoulders', data: display, weight: 700, style: 'normal' },
        { name: 'Archivo', data: body, weight: 500, style: 'normal' },
      ],
    }
  )
}
