<script setup>
defineProps({
  keyName: { type: String, required: true },
  label: { type: String, default: '' },
})
</script>

<template>
  <span class="inline-flex items-center gap-1.5">
    <kbd class="inline-flex h-5 items-center bg-red-main px-1 text-red-on pixel-label">
      {{ keyName }}
    </kbd>
    <span v-if="label" class="text-text-primary mono-meta">{{ label }}</span>
  </span>
</template>
