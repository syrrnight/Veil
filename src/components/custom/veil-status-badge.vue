<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'destructive';
    size?: 'compact' | 'default';
  }>(),
  {
    tone: 'neutral',
    size: 'default',
  }
);
</script>

<template>
  <span class="veil-status-badge" :class="[`veil-status-badge--${tone}`, `veil-status-badge--${size}`]">
    <slot />
  </span>
</template>

<style scoped>
@reference "@assets/main.css";

.veil-status-badge {
  display: inline-flex;
  flex: none;
  align-items: center;
  border-radius: 999px;
  white-space: nowrap;
  font-style: normal;
  font-weight: 500;
}

.veil-status-badge--default {
  padding: 3px 8px;
  font-size: var(--font-content-secondary);
}

.veil-status-badge--compact {
  padding: 2px 7px;
  font-size: var(--font-content-meta);
}

.veil-status-badge--neutral {
  @apply bg-muted text-muted-foreground;
}

.veil-status-badge--primary {
  @apply text-primary-text;
  background: var(--surface-primary-subtle);
}

.veil-status-badge--success {
  @apply text-success-foreground;
  background: var(--surface-success-subtle);
}

.veil-status-badge--warning {
  @apply text-warning-foreground;
  background: var(--surface-warning-subtle);
}

.veil-status-badge--destructive {
  @apply text-destructive-text;
  background: var(--surface-destructive-subtle);
}
</style>
