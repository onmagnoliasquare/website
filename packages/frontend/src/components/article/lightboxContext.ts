import type { LightboxImageAsset } from '#components/article/lightbox.types.ts'

export const LIGHTBOX_CONTEXT = Symbol('article-lightbox')

export interface ArticleLightboxContext {
  openImage?: (image: LightboxImageAsset) => void
  registerArticleImage?: (
    image: LightboxImageAsset,
    node: HTMLButtonElement
  ) => (() => void) | undefined
}
