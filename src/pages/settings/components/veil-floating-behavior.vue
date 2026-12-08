<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import VeilSettingsGroup from '@/components/custom/veil-settings-group.vue';
import VeilSettingsRow from '@/components/custom/veil-settings-row.vue';
import VeilSwitch from '@/components/custom/veil-switch.vue';
import type { ResidentPreferences } from '@/lib/models/resident/resident';

withDefaults(defineProps<{ preferences: ResidentPreferences; showTitle?: boolean }>(), { showTitle: true });
const emit = defineEmits<{ change: [patch: Partial<ResidentPreferences>] }>();
const { t } = useI18n();
</script>
<template>
  <VeilSettingsGroup plain :title="showTitle ? t('floatingMonitor.floating') : undefined">
    <VeilSettingsRow compact :title="t('floatingMonitor.alwaysOnTop')" description="" label-for="floating-top">
      <VeilSwitch
        id="floating-top"
        :model-value="preferences.floating.alwaysOnTop"
        @update:model-value="emit('change', { floating: { ...preferences.floating, alwaysOnTop: $event } })"
      />
    </VeilSettingsRow>
    <VeilSettingsRow compact :title="t('floatingMonitor.snapToEdges')" description="" label-for="floating-snap">
      <VeilSwitch
        id="floating-snap"
        :model-value="preferences.floating.snapToEdges"
        @update:model-value="emit('change', { floating: { ...preferences.floating, snapToEdges: $event } })"
      />
    </VeilSettingsRow>
    <VeilSettingsRow compact :title="t('floatingMonitor.locked')" description="" label-for="floating-lock">
      <VeilSwitch
        id="floating-lock"
        :model-value="preferences.floating.locked"
        @update:model-value="emit('change', { floating: { ...preferences.floating, locked: $event } })"
      />
    </VeilSettingsRow>
    <VeilSettingsRow
      compact
      :title="t('floatingMonitor.clickThrough')"
      :description="t('floatingMonitor.clickThroughHint')"
      label-for="floating-click-through"
    >
      <VeilSwitch
        id="floating-click-through"
        :model-value="preferences.floating.clickThrough"
        @update:model-value="emit('change', { floating: { ...preferences.floating, clickThrough: $event } })"
      />
    </VeilSettingsRow>
    <VeilSettingsRow
      compact
      :title="t('floatingMonitor.hideOnFullscreen')"
      description=""
      label-for="floating-fullscreen"
    >
      <VeilSwitch
        id="floating-fullscreen"
        :model-value="preferences.floating.hideOnFullscreen"
        @update:model-value="emit('change', { floating: { ...preferences.floating, hideOnFullscreen: $event } })"
      />
    </VeilSettingsRow>
  </VeilSettingsGroup>
</template>
