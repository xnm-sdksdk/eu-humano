<script setup>
defineProps({
  label: { type: String, required: true },
})

const onKeydown = (event) => {
  const tabs = [...event.currentTarget.querySelectorAll('[role="tab"]')]
  const current = tabs.indexOf(document.activeElement)
  if (current === -1) return

  const last = tabs.length - 1
  const next = {
    ArrowRight: current === last ? 0 : current + 1,
    ArrowLeft: current === 0 ? last : current - 1,
    Home: 0,
    End: last,
  }[event.key]
  if (next === undefined) return

  event.preventDefault()
  tabs[next].focus()
  tabs[next].click()
}
</script>

<template>
  <div role="tablist" :aria-label="label" class="flex items-center gap-5" @keydown="onKeydown">
    <slot />
  </div>
</template>
