import type {
  SanityImageAsset,
  SanityImageAssetReference,
  SanityImageDimensions,
} from '#lib/sanity/types.generated.ts'

export interface LightboxImageAsset {
  _key?: string
  _id?: SanityImageAsset['_id']
  url?: SanityImageAsset['url']
  asset?: SanityImageAssetReference
  metadata?: {
    blurHash?: string | null
    dimensions?: SanityImageDimensions | null
  } | null
  title?: string
  description?: string
  creditLine?: string | null
  alt: string
}
