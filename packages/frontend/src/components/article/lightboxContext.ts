import type { LightboxImageAsset } from '#components/article/lightbox.types.ts'

export const LIGHTBOX_CONTEXT = Symbol('article-lightbox')

export type ArticleLightboxContext = {
  openImage: (image: LightboxImageAsset) => void
  registerThumbnail: (image: LightboxImageAsset, node: HTMLButtonElement) => () => void
}
