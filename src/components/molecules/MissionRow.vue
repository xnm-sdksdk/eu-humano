<script setup>
import { computed } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import BaseTag from '@/components/atoms/BaseTag.vue'

const props = defineProps({
  number: { type: String, required: true },
  title: { type: String, required: true },
  meta: { type: String, default: '' },
  state: {
    type: String,
    default: 'locked',
    validator: (value) => ['done', 'current', 'locked'].includes(value),
  },
  to: { type: [String, Object], default: null },
})

defineEmits(['continue'])

const STATES = {
  done: {
    row: 'border-b border-line-hair',
    number: 'text-text-muted',
    title: 'text-text-primary',
    meta: 'text-text-muted',
  },
  current: {
    row: 'border-l-2 border-red-main bg-bg-raised',
    number: 'text-text-secondary',
    title: 'text-text-primary',
    meta: 'text-text-secondary',
  },
  locked: {
    row: 'border-b border-line-hair',
    number: 'text-text-muted',
    title: 'text-text-muted',
    meta: 'text-text-muted',
  },
}
const styles = computed(() => STATES[props.state])
</script>

<template>
  <li
    class="flex items-center gap-4 p-4"
    :class="styles.row"
    :aria-current="state === 'current' ? 'step' : undefined"
  >
    <span class="mono-meta" :class="styles.number" aria-hidden="true">{{ number }}</span>
    <div class="flex min-w-0 flex-1 flex-col gap-0.5">
      <p class="mono-body" :class="styles.title">
        <span class="sr-only">Missão {{ number }}: </span>{{ title }}
      </p>
      <p v-if="meta" class="mono-meta" :class="styles.meta">{{ meta }}</p>
    </div>

    <BaseTag v-if="state === 'done'" type="valid" label="concluída" />
    <BaseButton
      v-else-if="state === 'current'"
      icon="arrow-right"
      :to="to"
      @click="!to && $emit('continue')"
    >
      Continuar<span class="sr-only">: {{ title }}</span>
    </BaseButton>
    <BaseIcon v-else name="lock" label="bloqueada" class="text-text-secondary" />
  </li>
</template>
