<script setup>
import BaseIcon from '@/components/atoms/BaseIcon.vue'

defineProps({
  label: { type: String, required: true },
  meta: { type: String, default: '' },
  done: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
})
</script>

<template>
  <button
    type="button"
    :disabled="disabled"
    class="group flex w-full items-center gap-2.5 p-2 text-left text-text-primary hover:bg-bg-raised hover:shadow-[inset_2px_0_0_var(--color-red-main)] focus-visible:outline-2 focus-visible:outline-red-main active:bg-red-main active:text-red-on active:shadow-none disabled:pointer-events-none disabled:opacity-40"
  >
    <BaseIcon :name="done ? 'circle-check' : 'circle'" />
    <span class="flex-1 mono-body">
      {{ label }}<span class="sr-only">{{ done ? ' (feita)' : ' (por fazer)' }}</span>
    </span>
    <span
      v-if="meta"
      class="text-text-muted mono-meta group-hover:text-text-secondary group-active:text-red-on"
    >
      {{ meta }}
    </span>
  </button>
</template>
