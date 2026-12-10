<script setup>
import { computed } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import BaseTag from '@/components/atoms/BaseTag.vue'

const props = defineProps({
  number: { type: String, required: true },
  verdict: { type: String, default: null },
  note: { type: String, default: '' },
  current: { type: Boolean, default: false },
  source: { type: String, default: '' },
  sourceTo: { type: [String, Object], default: null },
})

defineEmits(['classify'])

const border = computed(() => {
  if (props.verdict === 'valid') return 'border-state-valid'
  if (props.verdict === 'halluc') return 'border-state-halluc'
  if (props.current) return 'border-red-main bg-bg-raised'
  return 'border-line-strong'
})
</script>

<template>
  <li
    class="flex gap-4 border-l-2 py-4 pr-5 pl-4"
    :class="border"
    :aria-current="current ? 'step' : undefined"
  >
    <div class="flex w-8 shrink-0 flex-col gap-2 pt-1.5">
      <span class="text-text-muted mono-meta" aria-hidden="true">{{ number }}</span>
      <BaseIcon v-if="verdict === 'valid'" name="check" class="text-state-valid" />
      <BaseIcon v-else-if="verdict === 'halluc'" name="x" class="text-state-halluc" />
    </div>

    <div class="flex min-w-0 flex-1 flex-col gap-3">
      <p class="text-text-primary mono-report">
        <span class="sr-only">Afirmação {{ number }}: </span>
        <slot />
      </p>

      <p v-if="verdict" class="flex flex-wrap items-center gap-2">
        <BaseTag :type="verdict" />
        <span v-if="note" class="text-text-muted mono-meta">{{ note }}</span>
      </p>

      <div v-else-if="current" class="flex flex-wrap items-center gap-2 pt-1">
        <span :id="`claim-${number}-question`" class="text-text-secondary mono-label">
          Esta afirmação é
        </span>
        <BaseButton
          variant="outline"
          icon="check"
          aria-keyshortcuts="V"
          :aria-describedby="`claim-${number}-question`"
          @click="$emit('classify', 'valid')"
        >
          Válida
        </BaseButton>
        <BaseButton
          variant="outline"
          icon="x"
          aria-keyshortcuts="A"
          :aria-describedby="`claim-${number}-question`"
          @click="$emit('classify', 'halluc')"
        >
          Alucinação
        </BaseButton>
        <BaseButton v-if="source" variant="link" :to="sourceTo"> Abrir {{ source }} </BaseButton>
      </div>
    </div>
  </li>
</template>
