<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useAiStore } from '@/stores/ai-store';
import VeilIconAction from '@/components/custom/veil-icon-action.vue';
import VeilIcon from '@/components/icons/veil-icon.vue';
import { ICON_NAMES } from '@/lib/models/presentation/ui';

defineProps<{ name: string; disabled?: boolean }>();
const emit = defineEmits<{ explain: [] }>();
const ai = useAiStore();
const { t } = useI18n({ useScope: 'global' });
</script>

<template>
  <VeilIconAction
    v-if="ai.enabled"
    class="veil-ai-action"
    variant="ghost"
    :label="t('ai.explain')"
    :aria-label="t('ai.explainItem', { name })"
    :disabled="disabled || ai.preferencesBusy"
    @click.stop="emit('explain')"
  >
    <VeilIcon :name="ICON_NAMES.sparkles" :size="17" />
  </VeilIconAction>
</template>

<style>
/* The explicit row marker works across slot/style boundaries. Reserve the hit
   target so hovering never moves metrics, switches or disclosure controls. */
.veil-ai-hover-row .veil-ai-action {
  opacity: 0;
  pointer-events: none;
  transition: opacity 140ms ease;
}
.veil-ai-hover-row:hover .veil-ai-action,
.veil-ai-hover-row:focus-within .veil-ai-action {
  opacity: 1;
  pointer-events: auto;
}
@media (hover: none) {
  .veil-ai-hover-row .veil-ai-action {
    opacity: 1;
    pointer-events: auto;
  }
}
</style>
