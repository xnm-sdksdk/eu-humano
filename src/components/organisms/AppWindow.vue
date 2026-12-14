<script setup>
import { ref, useId } from 'vue'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  level: { type: Number, default: 2, validator: (value) => value >= 1 && value <= 6 },
  collapsible: { type: Boolean, default: false },
  closable: { type: Boolean, default: false },
  bodyClass: { type: String, default: 'gap-4 p-5' },
})

defineEmits(['close'])

const id = useId()
const collapsed = ref(false)

const control =
  'mono-label hover:bg-red-on hover:text-red-main focus-visible:outline-2 focus-visible:outline-red-on'
</script>

<template>
  <section
    class="flex flex-col border-2 border-red-main bg-bg-surface p-1 shadow-window-glow"
    :aria-labelledby="`${id}-title`"
  >
    <div class="flex min-h-0 flex-1 flex-col border border-line-strong">
      <div class="flex h-6 items-center justify-between gap-2 bg-red-main px-2 text-red-on">
        <button
          v-if="collapsible"
          type="button"
          :class="control"
          :aria-expanded="!collapsed"
          :aria-controls="`${id}-content`"
          :aria-label="collapsed ? `Expandir ${title}` : `Minimizar ${title}`"
          @click="collapsed = !collapsed"
        >
          [{{ collapsed ? '+' : '-' }}]
        </button>
        <span v-else class="mono-label" aria-hidden="true">[-]</span>

        <component :is="`h${level}`" :id="`${id}-title`" class="truncate uppercase pixel-label">
          <span aria-hidden="true">═ </span>{{ title }}
          <template v-if="subtitle">
            <span aria-hidden="true"> // </span><span class="sr-only">: </span>{{ subtitle }}
          </template>
          <span aria-hidden="true"> ═</span>
        </component>

        <div class="flex shrink-0 items-center gap-3">
          <span v-if="$slots.meta" class="mono-meta"><slot name="meta" /></span>
          <button
            v-if="closable"
            type="button"
            :class="control"
            :aria-label="`Fechar ${title}`"
            @click="$emit('close')"
          >
            [x]
          </button>
          <span v-else class="mono-label" aria-hidden="true">[x]</span>
        </div>
      </div>

      <div
        v-show="!collapsed"
        :id="`${id}-content`"
        :class="bodyClass"
        class="flex min-h-0 flex-1 flex-col overflow-y-auto"
      >
        <slot />
      </div>
    </div>
  </section>
</template>
