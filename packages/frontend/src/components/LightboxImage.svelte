<!--
@component
LightBoxImage component is a wrapper around the <Image> component that handles
rendering and displaying a modal on click to allow navigation.
-->
<style>
/* scrollbar gutter set to stable to avoid layout shift when disabling scrolling*/
:global(html) {
  scrollbar-gutter: stable;
}

dialog {
  transform: translateY(-6vh);
  margin: auto;
  max-width: 100vw;
  max-height: 100vh;
  object-fit: contain;
}

dialog::backdrop {
  background: rgba(0, 0, 0, 0.75);
}
</style>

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
import type { SanityImageSource } from '@sanity/image-url'
import type { SanityImageAsset, SanityImageDimensions } from '#lib/sanity/types.generated.ts'
import ChevronLeft from '#components/icons/ChevronLeft.svelte'
import ChevronRight from '#components/icons/ChevronRight.svelte'

type ImageAsset = Pick<SanityImageAsset, '_id' | 'url'> & {
  metadata?: {
    blurHash?: string | null
    dimensions?: SanityImageDimensions | null
  } | null
  title?: string
  description?: string
  creditLine?: string | null
  alt: string
}

interface Props {
  media: ImageAsset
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

let isExpanded = $state(false)

function openLightbox(): void {
  if (!clickable) return
  isExpanded = true
}

function closeLightbox(): void {
  isExpanded = false
}

function lightbox(node: HTMLDialogElement): { destroy: () => void } {
  const prevOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'

  node.showModal()

  const handleClose = () => {
    document.body.style.overflow = prevOverflow
    isExpanded = false
  }
  node.addEventListener('close', handleClose)

  return {
    destroy() {
      node.removeEventListener('close', handleClose)
      document.body.style.overflow = prevOverflow
      if (node.open) {
        node.close()
      }
    },
  }
}

function handleBackdropClick(event: MouseEvent): void {
  if (event.target === event.currentTarget) {
    closeLightbox()
  }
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
  <button type="button" class="w-full text-left" onclick={openLightbox}>
    {@render figureContent()}
    <span class="sr-only">Open image in lightbox</span>
  </button>
{:else}
  {@render figureContent()}
{/if}

{#if isExpanded}
  <dialog
    use:lightbox
    onclick={handleBackdropClick}
    class="text-md flex flex-col items-center bg-transparent text-center text-white">
    <div class="relative flex h-[80vh] w-[95vw] items-center justify-center">
      <Image
        media={media as SanityImageSource}
        alt={media.alt}
        width={width}
        height={height}
        loading="eager"
        class="h-[80vh] w-[85vw]! object-contain" />
      <button
        type="button"
        aria-label="Previous image"
        class="absolute top-1/2 left-1 -translate-y-1/2 text-white">
        <ChevronLeft />
      </button>
      <button
        type="button"
        aria-label="Next image"
        class="absolute top-1/2 right-1 -translate-y-1/2 text-white">
        <ChevronRight />
      </button>
    </div>
    {#if media.title}
      <span class="font-bold">
        {media.title}
        <br />
      </span>
    {/if}
    {#if media.description}
      <span>
        {media.description}
        <br />
      </span>
    {/if}
    {#if media.creditLine}
      <span>
        Photo by {media.creditLine}
        <br />
      </span>
    {/if}
  </dialog>
{/if}
