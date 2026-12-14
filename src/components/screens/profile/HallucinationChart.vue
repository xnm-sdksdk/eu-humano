<script setup>
import { computed, useId } from 'vue'

const props = defineProps({
  title: { type: String, required: true },
  points: { type: Array, required: true },
  max: { type: Number, default: 72.7 },
})

const id = useId()
const first = computed(() => props.points[0]?.value)
const last = computed(() => props.points.at(-1)?.value)
</script>

<template>
  <figure class="flex flex-col gap-4" :aria-labelledby="`${id}-title`">
    <figcaption class="flex items-center justify-between gap-2 mono-label">
      <span :id="`${id}-title`" class="text-text-primary">{{ title }}</span>
      <span class="text-text-secondary">
        <span class="sr-only">de </span>{{ first }}% <span aria-hidden="true">→</span
        ><span class="sr-only"> para </span> {{ last }}%
      </span>
    </figcaption>

    <div class="flex flex-col gap-4" aria-hidden="true">
      <div class="flex h-80 items-end gap-6 border-b border-line-hair">
        <div
          v-for="(point, index) in points"
          :key="point.label"
          class="flex flex-1 flex-col items-center gap-2"
        >
          <span
            class="mono-meta"
            :class="index === points.length - 1 ? 'text-text-primary' : 'text-text-muted'"
          >
            {{ point.value }}%
          </span>
          <span
            class="w-full forced-colors:border forced-colors:border-[CanvasText]"
            :class="
              index === points.length - 1
                ? 'bg-red-main forced-colors:bg-[CanvasText]'
                : 'bg-red-deep'
            "
            :style="{ height: `${(point.value / max) * 320}px` }"
          />
        </div>
      </div>
      <div class="flex gap-6">
        <span
          v-for="point in points"
          :key="point.label"
          class="flex-1 text-center text-text-muted mono-meta"
        >
          {{ point.label }}
        </span>
      </div>
    </div>

    <table class="sr-only">
      <caption>
        {{
          title
        }}
      </caption>
      <thead>
        <tr>
          <th scope="col">Missão</th>
          <th scope="col">Taxa de alucinação</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="point in points" :key="point.label">
          <th scope="row">{{ point.label }}</th>
          <td>{{ point.value }}%</td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>
