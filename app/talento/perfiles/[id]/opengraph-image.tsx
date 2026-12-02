import { getShareProfile } from '@/lib/talent-share'
import { renderShareImage, SHARE_IMAGE_SIZE } from '@/lib/share-image'

export const runtime = 'nodejs'
export const alt = 'Ficha de talento en WorkHoops'
export const size = SHARE_IMAGE_SIZE
export const contentType = 'image/png'

export default async function Image({ params }: { params: { id: string } }) {
  return renderShareImage(await getShareProfile(params.id))
}
