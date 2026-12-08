<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: 'small' | 'medium';
  }>(),
  {
    size: 'medium',
  }
);
</script>

<template>
  <span class="veil-spinner veil-operational-motion" :class="`veil-spinner--${size}`" aria-hidden="true" />
</template>

<style scoped>
.veil-spinner {
  display: inline-block;
  flex: none;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 999px;
  animation: veil-spinner-rotation 0.8s linear infinite;
}

.veil-spinner--small {
  width: 13px;
  height: 13px;
}

.veil-spinner--medium {
  width: 15px;
  height: 15px;
}

@keyframes veil-spinner-rotation {
  to {
    transform: rotate(360deg);
  }
}
</style>
