<script setup>
defineProps({
  srLabel: { type: String, default: 'marcado como humano' },
})
</script>

<template>
  <mark
    class="bg-human-accent px-0.5 text-human-on shadow-human-glow box-decoration-clone forced-colors:outline-2 forced-colors:outline-[Highlight]"
  >
    <span class="sr-only">{{ srLabel }}: </span>
    <slot />
    <span class="sr-only"> (fim da marcação)</span>
  </mark>
</template>
