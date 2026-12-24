<script lang="ts">
import ChevronLeft from '#components/icons/ChevronLeft.svelte'
import ChevronRight from '#components/icons/ChevronRight.svelte'

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    event.stopPropagation()
    console.log('ArrowLeft pressed')
    //prevImage()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    event.stopPropagation()
    console.log('ArrowRight pressed')
    //nextImage()
  }
}

let currentIndex = $state(0)
let isOpen = $state(false)

function openImage(index: number) {
  currentIndex = index
  isOpen = true
}

function prevImage() {
  if (!images.length) return
  currentIndex = (currentIndex - 1 + images.length) % images.length
}

function nextImage() {
  if (!images.length) return
  currentIndex = (currentIndex + 1) % images.length
}
</script>

<svelte:window onkeydown={handleKeydown} />

<button
  onclick={() => {
    prevImage()
  }}
  type="button"
  aria-label="Previous image"
  class="absolute top-1/2 left-2 -translate-y-1/2 text-white">
  <ChevronLeft />
</button>
<button
  onclick={() => {
    nextImage()
  }}
  type="button"
  aria-label="Next image"
  class="absolute top-1/2 right-2 -translate-y-1/2 text-white">
  <ChevronRight />
</button>
