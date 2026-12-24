<style>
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
  background: rgba(0, 0, 0, 0.78);
}
</style>

<script lang="ts">
import ChevronLeft from '#components/icons/ChevronLeft.svelte'
import ChevronRight from '#components/icons/ChevronRight.svelte'
import Image from '#components/Image.svelte'
import type { SanityImageSource } from '@sanity/image-url'
import type { LightboxImageAsset } from '#components/article/lightbox.types.ts'
import { getContext } from 'svelte'
import { LIGHTBOX_CONTEXT, type ArticleLightboxContext } from '#components/article/lightboxContext.ts'

type Props = {
  images: LightboxImageAsset[]
}

let { images }: Props = $props()
const articleLightbox = getContext<ArticleLightboxContext>(LIGHTBOX_CONTEXT)
let currentIndex = $state(0)
let isOpen = $state(false)
let currentImage = $derived(images[currentIndex])
let thumbnailElements = new Map<number, HTMLButtonElement>()
let previousBodyOverflow = ''

function lightbox(node: HTMLDialogElement): { destroy: () => void } {
  const previousOverflow = document.body.style.overflow
  previousBodyOverflow = previousOverflow
  document.body.style.overflow = 'hidden'

  node.showModal()

  const handleClose = () => {
    document.body.style.overflow = previousOverflow
    isOpen = false
  }
  node.addEventListener('close', handleClose)

  return {
    destroy() {
      node.removeEventListener('close', handleClose)
      document.body.style.overflow = previousOverflow
      previousBodyOverflow = ''
      if (node.open) {
        node.close()
      }
    },
  }
}

function getImageIndex(image: LightboxImageAsset) {
  const indexByKey = image._key ? images.findIndex(candidate => candidate._key === image._key) : -1
  const indexByReference = images.indexOf(image)
  const indexById = image._id ? images.findIndex(candidate => candidate._id === image._id) : -1
  return indexByKey >= 0 ? indexByKey : indexByReference >= 0 ? indexByReference : indexById
}

function registerThumbnail(image: LightboxImageAsset, node: HTMLButtonElement) {
  const index = getImageIndex(image)
  if (index < 0) return () => {}

  thumbnailElements.set(index, node)
  return () => {
    if (thumbnailElements.get(index) === node) thumbnailElements.delete(index)
  }
}

articleLightbox.openImage = openImage
articleLightbox.registerThumbnail = registerThumbnail

function scrollToThumbnail(index: number) {
  const thumbnail = thumbnailElements.get(index)
  if (!thumbnail) return

  const lockedOverflow = document.body.style.overflow
  document.body.style.overflow = previousBodyOverflow
  thumbnail.scrollIntoView({ behavior: 'instant', block: 'center' })
  requestAnimationFrame(() => {
    if (isOpen) document.body.style.overflow = lockedOverflow
  })
}

function openImage(image: LightboxImageAsset) {
  const index = getImageIndex(image)
  if (index < 0) return

  currentIndex = index
  isOpen = true
  scrollToThumbnail(index)
}

function handleDialogClick(event: MouseEvent) {
  if (event.target === event.currentTarget) {
    const dialog = event.currentTarget as HTMLDialogElement
    dialog.close()
  }
}

function prevImage() {
  if (!images.length) return
  currentIndex = (currentIndex - 1 + images.length) % images.length
  scrollToThumbnail(currentIndex)
}

function nextImage() {
  if (!images.length) return
  currentIndex = (currentIndex + 1) % images.length
  scrollToThumbnail(currentIndex)
}

function handleKeydown(event: KeyboardEvent) {
  if (!isOpen) return

  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    event.stopPropagation()
    prevImage()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    event.stopPropagation()
    nextImage()
  }
}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if isOpen && currentImage}
  <dialog
    use:lightbox
    aria-label="Image lightbox"
    class="text-md flex flex-col items-center bg-transparent text-center text-white outline-none focus:outline-none focus-visible:outline-none"
    onclick={handleDialogClick}>
    <form method="dialog" class="absolute top-4 right-4 z-20">
      <button
        type="submit"
        aria-label="Close lightbox"
        class="rounded p-2 text-2xl text-white outline-none select-none focus:outline-none focus-visible:outline-none">
        ×
      </button>
    </form>
    <div class="relative flex h-[80vh] w-[95vw] items-center justify-center">
      <Image
        media={currentImage as SanityImageSource}
        alt={currentImage.alt}
        width={currentImage.metadata?.dimensions?.width ?? 1920}
        height={currentImage.metadata?.dimensions?.height ?? 1080}
        loading="eager"
        class="h-[78vh] w-[78vw]! object-contain outline-none select-none focus:outline-none focus-visible:outline-none" />
      <button
        onclick={prevImage}
        type="button"
        aria-label="Previous image"
        class="absolute top-1/2 left-2 -translate-y-1/2 text-white outline-none focus:outline-none focus-visible:outline-none">
        <ChevronLeft />
      </button>
      <button
        onclick={nextImage}
        type="button"
        aria-label="Next image"
        class="absolute top-1/2 right-2 -translate-y-1/2 text-white outline-none focus:outline-none focus-visible:outline-none">
        <ChevronRight />
      </button>
    </div>
    <div class="select-none">
      {#if currentImage.title}
        <span class="font-bold">
          {currentImage.title}
          <br />
        </span>
      {/if}
      {#if currentImage.description}
        <span class="text-lg italic">
          {currentImage.description}
          <br />
        </span>
      {/if}
      {#if currentImage.creditLine}
        <span>Photo by {currentImage.creditLine}</span>
      {/if}
      <span aria-hidden="true" class="font-bold">({currentIndex + 1}/{images.length})</span>
      <span class="sr-only">Photo {currentIndex + 1} out of {images.length}</span>
    </div>
  </dialog>
{/if}
