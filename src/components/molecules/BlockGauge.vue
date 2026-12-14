<script setup>
import { computed, useId } from 'vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'

const props = defineProps({
  label: { type: String, required: true },
  caption: { type: String, required: true },
  value: { type: Number, required: true },
  icon: { type: String, default: 'cpu' },
  note: { type: String, default: '' },
  blocks: { type: Number, default: 20 },
})

const id = useId()
const clamped = computed(() => Math.min(100, Math.max(0, Math.round(props.value))))
const filled = computed(() => Math.round((clamped.value / 100) * props.blocks))
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center justify-between gap-2">
      <span class="flex items-center gap-2 text-text-primary mono-label">
        <BaseIcon :name="icon" class="text-text-secondary" />
        <span :id="`${id}-label`">{{ label }}</span>
      </span>
      <span :id="`${id}-caption`" class="text-text-muted mono-meta">{{ caption }}</span>
    </div>

    <div
      role="meter"
      :aria-valuenow="clamped"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuetext="`${clamped}%`"
      :aria-labelledby="`${id}-caption ${id}-label`"
      :aria-describedby="note ? `${id}-note` : undefined"
      class="flex flex-col gap-3"
    >
      <span class="text-red-text display-l" aria-hidden="true">{{ clamped }}%</span>
      <span class="flex gap-[3px]" aria-hidden="true">
        <span
          v-for="n in blocks"
          :key="n"
          class="h-3 flex-1"
          :class="
            n <= filled
              ? 'bg-red-main forced-colors:bg-[CanvasText]'
              : 'bg-line-strong forced-colors:border forced-colors:border-[CanvasText]'
          "
        />
      </span>
    </div>

    <p v-if="note" :id="`${id}-note`" class="text-text-secondary mono-meta">{{ note }}</p>
  </div>
</template>
