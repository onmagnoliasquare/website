<style>
dialog {
  transform: translateY(-6vh);
  margin: auto;
  max-width: 90vw;
  max-height: 90vh;
}

dialog::backdrop {
  background: rgba(0, 0, 0, 0.6);
}
</style>

<script lang="ts">
import PhotoCaption from '#components/custom/PhotoCaption.svelte'
import P from '#components/defaults/P.svelte'
import Image from '#components/Image.svelte'
import type { CustomBlockComponentProps } from '@portabletext/svelte'
import type { SanityImageAsset } from '#lib/sanity/types.generated.ts'

interface Props {
  portableText: CustomBlockComponentProps<SanityImageAsset & { creditLine: string; alt: string }>
}

let { portableText }: Props = $props()
let { value } = $derived(portableText)

let expandedImage = $state<typeof value | null>(null)
function expandImage(image: typeof value): void {
  expandedImage = image
  console.log('image expanded')
}

function lightbox(node: HTMLDialogElement): { destroy: () => void } {
  const prevOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'

  node.showModal()

  const handleClose = () => {
    document.body.style.overflow = prevOverflow
    expandedImage = null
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
    expandedImage = null
  }
}
</script>

<button
  onclick={() => {
    expandImage(value)
  }}>
  <figure class="center max-w-xl">
    <Image
      media={value}
      loading="lazy"
      class="mb-2"
      width={value.metadata?.dimensions?.width ?? 1920}
      height={value.metadata?.dimensions?.height ?? 1080}
      blurHash={value.metadata?.blurHash}
      alt={value.alt} />
    <figcaption>
      {#if value.title}
        <h2 class="mb-1 font-bold tracking-wide">{value.title}</h2>
      {/if}
      {#if value.description ?? value.creditLine}
        <div class="flex flex-col space-y-1">
          {#if value.description}
            <P class="text-sm">
              {value.description}
            </P>
          {/if}
          <PhotoCaption>
            {value.creditLine}
          </PhotoCaption>
        </div>
      {/if}
    </figcaption>
  </figure>
</button>

{#if expandedImage}
  <dialog use:lightbox onclick={handleBackdropClick}>
    <Image
      media={expandedImage}
      alt={expandedImage.alt}
      width={expandedImage.metadata?.dimensions?.width ?? 1920}
      height={expandedImage.metadata?.dimensions?.height ?? 1080}
      loading="eager" />
    <button type="button" onclick={() => (expandedImage = null)}>Close</button>
  </dialog>
{/if}
