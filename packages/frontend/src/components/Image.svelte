<!--
@component
Image wraps the default <img> element. This enables more flexibility in regard
to the way that images are displayed and is custom-fit for sanity's
urlBuilder API.
-->
<script lang="ts">
import { urlFor } from '#lib/sanity/index.ts'
import type {
  CropMode,
  FitMode,
  ImageFormat,
  ImageUrlBuilder,
  SanityImageSource,
} from '@sanity/image-url'
import { Image } from '@unpic/svelte'
import { blurhashToCssGradientString } from '@unpic/placeholder'

interface Props {
  class?: string
  alt?: string
  media: SanityImageSource
  format?: ImageFormat
  crop?: CropMode
  fit?: FitMode
  quality?: number
  width: number
  height?: number
  aspectRatio?: number
  priority?: boolean
  loading?: 'lazy' | 'eager'
  blurHash?: string | null
}

let {
  class: className = '',
  alt = '',
  media,
  format = 'webp',
  crop = 'entropy',
  fit = 'crop',
  quality = 50,
  width,
  height = 1080,
  aspectRatio,
  priority = false,
  loading = 'lazy',
  blurHash,
}: Props = $props()

let placeholder = $derived(blurHash ? blurhashToCssGradientString(blurHash) : '')

let ImageBuilder: ImageUrlBuilder = $derived.by(() =>
  urlFor(media).format(format).fit(fit).crop(crop).quality(quality).width(width).height(height)
)
</script>

<Image
  src={ImageBuilder.url()}
  alt={alt}
  layout="constrained"
  class={className}
  aspectRatio={aspectRatio ?? width / height}
  crop={crop}
  width={width}
  priority={priority}
  loading={loading}
  background={placeholder} />
