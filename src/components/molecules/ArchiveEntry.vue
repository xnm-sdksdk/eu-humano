<script setup>
import { useId } from 'vue'

defineProps({
  code: { type: String, required: true },
  title: { type: String, required: true },
})

const titleId = useId()
</script>

<template>
  <article class="flex flex-col gap-1.5 border-b border-line-hair py-3" :aria-labelledby="titleId">
    <p :id="titleId" class="text-text-primary mono-label">{{ code }} · {{ title }}</p>
    <div class="text-text-secondary mono-body">
      <slot />
    </div>
  </article>
</template>
