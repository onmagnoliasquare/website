<!--
@component
LightBoxImage component is a wrapper around the <Image> component that handles
rendering and displaying a modal on click to allow navigation.
-->
<!--
These are greatttt for testing!:
http://localhost:5173/category/news/the-real-one-in-24-film-challenge-isnt-what-youd-think
http://localhost:5173/category/multimedia/wandering-around-suzhou-with-study-away-and-portal-students
http://localhost:5173/category/multimedia/capturing-the-essence-of-a-shanghai-night-market-with-study-away-students
http://localhost:5173/category/culture/beijing-travel-guide
http://localhost:5173/category/multimedia/created-by-cosmo-for-test
-->
<script lang="ts">
import PhotoCaption from '#components/custom/PhotoCaption.svelte'
import P from '#components/defaults/P.svelte'
import Image from '#components/Image.svelte'
import { getContext } from 'svelte'
import { LIGHTBOX_CONTEXT, type ArticleLightboxContext } from '#components/article/lightboxContext.ts'
import type { SanityImageSource } from '@sanity/image-url'
import type { LightboxImageAsset } from '#components/article/lightbox.types.ts'

interface Props {
  media: LightboxImageAsset
  clickable?: boolean
  figureClass?: string
  figcaptionClass?: string
  loading?: 'lazy' | 'eager'
  priority?: boolean
  width?: number
  height?: number
}

let {
  media,
  clickable = true,
  figureClass = '',
  figcaptionClass = '',
  loading = 'lazy',
  priority = false,
  width = media.metadata?.dimensions?.width ?? 1920,
  height = media.metadata?.dimensions?.height ?? 1080,
}: Props = $props()

const lightbox = getContext<ArticleLightboxContext | undefined>(LIGHTBOX_CONTEXT)

function registerArticleImage(node: HTMLButtonElement) {
  const unregister = lightbox?.registerArticleImage?.(media, node)
  return { destroy: () => unregister?.() }
}

function openLightbox(): void {
  if (clickable) lightbox?.openImage?.(media)
}
</script>

{#snippet figureContent()}
  <figure class={figureClass}>
    <Image
      media={media as SanityImageSource}
      loading={loading}
      priority={priority}
      class="mb-2"
      width={width}
      height={height}
      blurHash={media.metadata?.blurHash}
      alt={media.alt} />
    <figcaption class={figcaptionClass}>
      {#if media.title}
        <h2 class="mb-1 font-bold tracking-wide">{media.title}</h2>
      {/if}
      {#if media.description ?? media.creditLine}
        <div class="flex flex-col space-y-1">
          {#if media.description}
            <P class="text-sm">
              {media.description}
            </P>
          {/if}
          {#if media.creditLine}
            <PhotoCaption>
              {media.creditLine}
            </PhotoCaption>
          {/if}
        </div>
      {/if}
    </figcaption>
  </figure>
{/snippet}

{#if clickable}
  <button
    type="button"
    use:registerArticleImage
    class="w-full text-left outline-none focus:outline-none focus-visible:outline-none"
    onclick={openLightbox}>
    {@render figureContent()}
    <span class="sr-only">Open image in lightbox</span>
  </button>
{:else}
  {@render figureContent()}
{/if}
