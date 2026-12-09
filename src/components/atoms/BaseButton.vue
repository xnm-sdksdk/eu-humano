<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import BaseIcon from '@/components/atoms/BaseIcon.vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'primary',
    validator: (value) => ['primary', 'outline', 'link'].includes(value),
  },
  icon: { type: String, default: null },
  to: { type: [String, Object], default: null },
  href: { type: String, default: null },
  type: { type: String, default: 'button' },
})

const tag = computed(() => {
  if (props.to) return RouterLink
  if (props.href) return 'a'
  return 'button'
})

// Links have no `type` attribute
const linkAttrs = computed(() => {
  if (props.to) return { to: props.to }
  if (props.href) return { href: props.href }
  return { type: props.type }
})

const variantClass = computed(() => {
  if (props.variant === 'link') {
    return 'gap-2 px-1 py-2 text-text-secondary mono-label hover:text-text-primary focus-visible:outline-red-main'
  }
  const raised =
    'gap-2 py-2 pr-4 pl-3 uppercase pixel-label shadow-hard transition-[translate,box-shadow] duration-75 active:translate-1 active:shadow-none motion-reduce:transition-none motion-reduce:active:translate-0 focus-visible:outline-offset-2 focus-visible:outline-text-primary'
  return props.variant === 'primary'
    ? `${raised} bg-red-main text-red-on`
    : `${raised} border-2 border-red-main bg-bg-surface text-text-primary`
})
</script>

<template>
  <component
    :is="tag"
    v-bind="linkAttrs"
    class="inline-flex min-h-9 items-center focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50"
    :class="variantClass"
  >
    <span v-if="variant === 'link'" class="text-red-text pixel-label" aria-hidden="true">&gt;</span>
    <BaseIcon v-else-if="icon" :name="icon" />
    <slot />
  </component>
</template>
