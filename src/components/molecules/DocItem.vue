<script setup>
import { RouterLink } from 'vue-router'
import BaseIcon from '@/components/atoms/BaseIcon.vue'

defineProps({
  title: { type: String, required: true },
  meta: { type: String, default: '' },
  icon: { type: String, default: 'file-text' },
  to: { type: [String, Object], default: null },
  consulted: { type: Boolean, default: true },
})
</script>

<template>
  <component
    :is="to ? RouterLink : 'div'"
    :to="to || undefined"
    class="flex items-start gap-2.5 rounded-xs px-3 py-2.5"
    :class="[
      consulted && 'bg-bg-surface',
      to &&
        'hover:bg-bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-main',
    ]"
  >
    <BaseIcon :name="icon" class="text-text-secondary" />
    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
      <span class="text-text-primary mono-label">{{ title }}</span>
      <span v-if="meta" class="text-text-muted mono-meta">{{ meta }}</span>
    </span>
  </component>
</template>
