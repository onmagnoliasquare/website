<script lang="ts">
import LightboxImage from '#components/LightboxImage.svelte'
import type { CustomBlockComponentProps } from '@portabletext/svelte'
import type { SanityImageAsset } from '#lib/sanity/types.generated.ts'

interface Props {
  portableText: CustomBlockComponentProps<SanityImageAsset & { creditLine: string; alt: string }>
}

let { portableText }: Props = $props()
let { value } = $derived(portableText)
</script>

<LightboxImage media={value} clickable={true} figureClass="center max-w-xl" />
