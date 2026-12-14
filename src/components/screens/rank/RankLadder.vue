<script setup>
defineProps({
  ranks: {
    type: Array,
    default: () => ['Resistente', 'Combatente', 'Sabotador', 'Operador', 'Líder de Célula'],
  },
  current: { type: Number, required: true },
})

const state = (index, current) => {
  if (index < current) return 'reached'
  if (index === current) return 'current'
  return 'next'
}

const BAR = { reached: 'bg-red-deep', current: 'bg-red-main', next: 'bg-line-strong' }
const LABEL = {
  reached: 'text-text-primary',
  current: 'text-text-primary',
  next: 'text-text-muted',
}
const SR = { reached: '(alcançada)', current: '(atual)', next: '(por alcançar)' }
</script>

<template>
  <ol class="flex gap-1" aria-label="Patentes">
    <li
      v-for="(rank, index) in ranks"
      :key="rank"
      class="flex min-w-0 flex-1 flex-col gap-2"
      :aria-current="index === current ? 'step' : undefined"
    >
      <span
        class="h-1 forced-colors:border forced-colors:border-[CanvasText]"
        :class="BAR[state(index, current)]"
        aria-hidden="true"
      />
      <span class="mono-meta" :class="LABEL[state(index, current)]">
        {{ rank }} <span class="sr-only">{{ SR[state(index, current)] }}</span>
      </span>
    </li>
  </ol>
</template>
