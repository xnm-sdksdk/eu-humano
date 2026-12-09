<script setup>
import BaseIcon from '@/components/atoms/BaseIcon.vue'

const props = defineProps({
  active: { type: Boolean, default: false },
  locked: { type: Boolean, default: false },
  controls: { type: String, default: null },
})

const emit = defineEmits(['select'])

const onClick = () => {
  if (!props.locked) emit('select')
}
</script>

<template>
  <button
    type="button"
    role="tab"
    :aria-selected="active"
    :aria-disabled="locked || undefined"
    :aria-controls="controls || undefined"
    :tabindex="active ? 0 : -1"
    class="inline-flex min-h-9 items-center gap-2 rounded-xs border px-3 py-2 mono-label focus-visible:outline-2 focus-visible:outline-red-main"
    :class="{
      'border-transparent bg-bg-raised text-text-primary forced-colors:border-[Highlight]': active,
      'cursor-not-allowed border-line-hair text-text-muted': locked,
      'border-transparent text-text-secondary hover:bg-bg-surface': !active && !locked,
    }"
    @click="onClick"
  >
    <BaseIcon v-if="locked" name="lock" />
    <slot />
    <span v-if="locked" class="sr-only">(bloqueado)</span>
  </button>
</template>
