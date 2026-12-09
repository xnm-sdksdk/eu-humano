<script setup>
import { computed } from 'vue'

// Design system names that differ from the pixelarticons names
const ALIASES = {
  'circle-check': 'checkbox-on',
  circle: 'checkbox',
  x: 'close',
}

const props = defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 24 },
  label: { type: String, default: '' },
})

const iconClass = computed(() => `pixelart-icons-font-${ALIASES[props.name] ?? props.name}`)
</script>

<template>
  <i
    :class="iconClass"
    class="inline-block shrink-0 leading-none not-italic"
    :style="{ fontSize: `${size}px`, width: `${size}px`, height: `${size}px` }"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
  />
</template>
