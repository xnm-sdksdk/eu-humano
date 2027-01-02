<script setup>
import { computed } from 'vue'
import MenuItem from '@/components/atoms/MenuItem.vue'

const props = defineProps({
  chapter: { type: String, default: '' },
  items: { type: Array, default: () => [] },
  context: { type: String, default: '' },
  time: { type: String, default: '' },
  points: { type: String, default: '' },
  rank: { type: String, default: '' },
})

const status = computed(() =>
  [
    { label: 'Tempo', value: props.time },
    { label: 'Pontos', value: props.points && `${props.points} pts` },
    { label: 'Patente', value: props.rank },
  ].filter((entry) => entry.value),
)
</script>

<template>
  <header
    class="grid h-10 grid-cols-[1fr_auto_1fr] items-center gap-6 bg-red-main px-4 text-red-on"
  >
    <div class="flex min-w-0 items-center gap-4">
      <RouterLink to="/base" class="whitespace-nowrap display-s">EU, HUMANO</RouterLink>
      <template v-if="chapter">
        <span class="mono-label" aria-hidden="true">│</span>
        <p class="truncate uppercase pixel-label">
          <span class="sr-only">Capítulo atual: </span>{{ chapter }}
        </p>
      </template>
    </div>

    <nav v-if="items.length" aria-label="Ecrãs" class="flex h-10">
      <MenuItem
        v-for="item in items"
        :key="item.label"
        :to="item.to"
        :shortcut="item.shortcut"
        :active="item.active"
      >
        {{ item.label }}
      </MenuItem>
    </nav>
    <p v-else-if="context" class="truncate text-center mono-label">{{ context }}</p>
    <span v-else />

    <ul class="flex items-center justify-end gap-4 uppercase pixel-label" aria-label="Estado">
      <li v-for="(entry, index) in status" :key="entry.label" class="flex items-center gap-4">
        <span v-if="index > 0" class="mono-label" aria-hidden="true">│</span>
        <span
          ><span class="sr-only">{{ entry.label }}: </span>{{ entry.value }}</span
        >
      </li>
    </ul>
  </header>
</template>
