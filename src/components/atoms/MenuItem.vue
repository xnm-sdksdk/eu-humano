<script setup>
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  to: { type: [String, Object], default: null },
  shortcut: { type: String, default: null },
  active: { type: Boolean, default: false },
})

const root = useTemplateRef('root')

const onKeydown = (event) => {
  if (event.key !== props.shortcut || event.repeat) return
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  // Out of reach while a modal dialog makes the bar inert
  if (root.value?.closest('[inert]')) return
  event.preventDefault()
  root.value?.click()
}

onMounted(() => {
  if (props.shortcut) window.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

const base =
  'inline-flex h-10 items-center gap-[0.5ch] px-3.5 uppercase pixel-label focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-primary'
const stateClass = (isActive) =>
  isActive ? 'bg-red-on text-red-text' : 'bg-red-main text-red-on hover:bg-red-text'
</script>

<template>
  <RouterLink v-if="to" v-slot="{ href, navigate, isExactActive }" :to="to" custom>
    <a
      ref="root"
      :href="href"
      :class="[base, stateClass(active || isExactActive)]"
      :aria-current="active || isExactActive ? 'page' : undefined"
      :aria-keyshortcuts="shortcut || undefined"
      @click="navigate"
    >
      <span v-if="shortcut" aria-hidden="true">{{ shortcut }}</span>
      <slot />
    </a>
  </RouterLink>

  <button
    v-else
    ref="root"
    type="button"
    :class="[base, stateClass(active)]"
    :aria-pressed="active"
    :aria-keyshortcuts="shortcut || undefined"
  >
    <span v-if="shortcut" aria-hidden="true">{{ shortcut }}</span>
    <slot />
  </button>
</template>
