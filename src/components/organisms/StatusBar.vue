<script setup>
import FunctionKey from '@/components/atoms/FunctionKey.vue'

defineProps({
  shortcuts: { type: Array, default: () => [] },
  status: { type: String, default: '' },
})
</script>

<template>
  <footer class="flex h-7 items-center gap-5 border-t border-line-strong bg-bg-base px-4">
    <ul v-if="shortcuts.length" class="flex items-center gap-5" aria-label="Atalhos de teclado">
      <li v-for="shortcut in shortcuts" :key="shortcut.key">
        <FunctionKey :key-name="shortcut.key" :label="shortcut.label" />
      </li>
    </ul>

    <p
      v-if="status"
      class="ml-auto flex items-center gap-4 text-text-secondary uppercase pixel-label"
    >
      {{ status }}
      <span
        class="inline-block h-3.5 w-2 animate-blink bg-red-main shadow-cursor-glow motion-reduce:animate-none forced-colors:bg-[CanvasText]"
        aria-hidden="true"
      />
    </p>
  </footer>
</template>
