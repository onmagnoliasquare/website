import type { LightboxImageAsset } from '#components/article/lightbox.types.ts'

export const LIGHTBOX_CONTEXT = Symbol('article-lightbox')

export type OpenArticleLightbox = (image: LightboxImageAsset) => void
