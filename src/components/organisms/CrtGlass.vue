<script setup>
import glass from '@/assets/backgrounds/crt-glass.png'
</script>

<template>
  <div
    class="pointer-events-none absolute inset-0 bg-size-[100%_100%] contrast-more:hidden forced-colors:hidden"
    :style="{ backgroundImage: `url(${glass})` }"
    aria-hidden="true"
  />
</template>
