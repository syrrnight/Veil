<script setup lang="ts">
import VeilIcon from '@/components/icons/veil-icon.vue';
import { ICON_NAMES } from '@/lib/models/presentation/ui';

type NoticeIconName = (typeof ICON_NAMES)[keyof typeof ICON_NAMES];

withDefaults(
  defineProps<{
    title?: string;
    iconName?: NoticeIconName;
    tone?: 'neutral' | 'info' | 'warning' | 'destructive' | 'success';
    role?: 'status' | 'alert';
  }>(),
  {
    title: undefined,
    iconName: undefined,
    tone: 'neutral',
    role: undefined,
  }
);
</script>

<template>
  <section class="veil-inline-notice" :class="`veil-inline-notice--${tone}`" :role="role">
    <span v-if="iconName || $slots.icon" class="veil-inline-notice-icon" aria-hidden="true">
      <slot name="icon"><VeilIcon v-if="iconName" :name="iconName" :size="17" /></slot>
    </span>
    <div class="veil-inline-notice-copy">
      <strong v-if="title">{{ title }}</strong>
      <div class="veil-inline-notice-message"><slot /></div>
    </div>
  </section>
</template>

<style scoped>
@reference "@assets/main.css";

.veil-inline-notice {
  display: flex;
  flex: none;
  align-items: flex-start;
  gap: 10px;
  border-width: 1px;
  border-radius: var(--radius-lg);
  padding: 11px 14px;
  @apply border-border/70 bg-muted/45 text-foreground;
}

.veil-inline-notice-icon {
  display: grid;
  flex: none;
  place-items: center;
  margin-top: 1px;
  @apply text-muted-foreground;
}

.veil-inline-notice-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 3px;
}

.veil-inline-notice-copy > strong {
  font-size: var(--font-content-primary);
}

.veil-inline-notice-message {
  @apply text-muted-foreground;
  font-size: var(--font-content-body);
  line-height: 1.55;
}

.veil-inline-notice--info {
  background: var(--surface-primary-subtle);
}

.veil-inline-notice--info .veil-inline-notice-icon {
  @apply text-primary-text;
}

.veil-inline-notice--warning {
  background: var(--surface-warning-subtle);
}

.veil-inline-notice--warning .veil-inline-notice-icon {
  @apply text-warning;
}

.veil-inline-notice--destructive {
  background: var(--surface-destructive-subtle);
}

.veil-inline-notice--destructive .veil-inline-notice-icon {
  @apply text-destructive-text;
}

.veil-inline-notice--success {
  background: var(--surface-success-subtle);
}

.veil-inline-notice--success .veil-inline-notice-icon {
  @apply text-success;
}
</style>
