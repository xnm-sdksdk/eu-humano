<script setup>
defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  value: { type: String, required: true },
})
</script>

<template>
  <dl class="flex items-center justify-between gap-3 border-b border-line-hair py-3">
    <dt class="flex flex-col gap-0.5">
      <span class="text-text-primary mono-label">{{ label }}</span>
      <span v-if="hint" class="text-text-muted mono-meta">{{ hint }}</span>
    </dt>
    <dd class="text-text-primary mono-title">{{ value }}</dd>
  </dl>
</template>
