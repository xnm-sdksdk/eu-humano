<script setup>
import BaseIcon from '@/components/atoms/BaseIcon.vue'

defineProps({
  label: { type: String, required: true },
  requirement: { type: String, default: '' },
  locked: { type: Boolean, default: true },
})
</script>

<template>
  <div class="flex items-center gap-2.5 rounded-xs border border-line-hair px-3 py-2.5">
    <BaseIcon
      :name="locked ? 'lock' : 'circle-check'"
      :class="locked ? 'text-text-secondary' : 'text-state-valid'"
    />
    <span class="flex-1 mono-label" :class="locked ? 'text-text-secondary' : 'text-text-primary'">
      {{ label }}<span class="sr-only">{{ locked ? ' (bloqueada)' : ' (desbloqueada)' }}</span>
    </span>
    <span v-if="requirement" class="text-text-muted mono-meta">
      <span class="sr-only">requer </span>{{ requirement }}
    </span>
  </div>
</template>
