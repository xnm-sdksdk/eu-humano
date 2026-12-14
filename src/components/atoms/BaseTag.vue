<script setup>
import { computed } from 'vue'

const TYPES = {
  valid: { label: 'válida', classes: 'bg-state-valid-tint text-state-valid' },
  halluc: { label: 'alucinação', classes: 'bg-state-halluc-tint text-state-halluc' },
}

const props = defineProps({
  type: {
    type: String,
    default: 'valid',
    validator: (value) => ['valid', 'halluc'].includes(value),
  },
  label: { type: String, default: null },
})

const current = computed(() => TYPES[props.type])
</script>

<template>
  <!-- The word carries the meaning, not the colour; the brackets are decoration
       so screen readers don't read "parêntese recto" around it. -->
  <span
    class="inline-flex items-center px-1.5 py-px mono-meta forced-colors:border"
    :class="current.classes"
  >
    <span aria-hidden="true">[</span>{{ label ?? current.label }}<span aria-hidden="true">]</span>
  </span>
</template>
