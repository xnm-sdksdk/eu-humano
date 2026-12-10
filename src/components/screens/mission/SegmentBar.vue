<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: { type: Number, required: true },
  previous: { type: Number, default: null },
  blocks: { type: Number, default: 20 },
})

const filled = computed(() =>
  Math.floor((Math.min(100, Math.max(0, props.value)) / 100) * props.blocks),
)
const trail = computed(() => {
  if (props.previous === null) return 0
  const before = Math.floor((Math.min(100, Math.max(0, props.previous)) / 100) * props.blocks)
  return Math.max(0, before - filled.value)
})

const blockClass = (n) => {
  if (n <= filled.value) return 'bg-red-main forced-colors:bg-[CanvasText]'
  if (n <= filled.value + trail.value) return 'bg-red-deep forced-colors:bg-[GrayText]'
  return 'bg-line-strong forced-colors:border forced-colors:border-[CanvasText]'
}
</script>

<template>
  <span class="flex gap-[3px]" aria-hidden="true">
    <span v-for="n in blocks" :key="n" class="flex-1" :class="blockClass(n)" />
  </span>
</template>
