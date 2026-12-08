<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import VeilSettingsGroup from '@/components/custom/veil-settings-group.vue';
import VeilSettingsRow from '@/components/custom/veil-settings-row.vue';
import VeilSwitch from '@/components/custom/veil-switch.vue';
import VeilTooltip from '@/components/custom/veil-tooltip.vue';
import VeilIcon from '@/components/icons/veil-icon.vue';
import { ICON_NAMES } from '@/lib/models/presentation/ui';
import type { ResidentPreferences } from '@/lib/models/resident/resident';

const props = withDefaults(defineProps<{ preferences: ResidentPreferences; isMacOs: boolean; isLinux?: boolean }>(), {
  isLinux: false,
});
const emit = defineEmits<{ change: [patch: Partial<ResidentPreferences>] }>();
const { t } = useI18n({ useScope: 'global' });
const compactControlId = computed(() => {
  if (props.isMacOs) return 'menu-bar-compact';
  if (props.isLinux) return 'linux-tray-compact';
  return 'taskbar-compact';
});
const compactEnabled = computed(() =>
  props.isMacOs ? props.preferences.menuBarCompact : props.preferences.taskbarCompact
);
function changeCompact(enabled: boolean) {
  emit('change', props.isMacOs ? { menuBarCompact: enabled } : { taskbarCompact: enabled });
}
</script>

<template>
  <VeilSettingsRow compact :title="t('systemStatus.usageColors')" description="" label-for="usage-colors">
    <template #help>
      <VeilTooltip :text="t('systemStatus.usageColorsHelp')">
        <button type="button" class="veil-help-action" :aria-label="t('systemStatus.usageColorsHelp')">
          <VeilIcon :name="ICON_NAMES.help" :size="14" />
        </button>
      </VeilTooltip>
    </template>
    <VeilSwitch
      id="usage-colors"
      :model-value="preferences.usageColors"
      @update:model-value="emit('change', { usageColors: $event })"
    />
  </VeilSettingsRow>
  <VeilSettingsGroup
    v-if="
      isLinux
        ? preferences.linuxDisplayMode !== 'floating'
        : isMacOs
          ? preferences.macosDisplayMode !== 'floating'
          : preferences.windowsDisplayMode !== 'floating'
    "
    plain
    :title="t(isLinux ? 'floatingMonitor.tray' : isMacOs ? 'floatingMonitor.menuBar' : 'floatingMonitor.taskbar')"
  >
    <VeilSettingsRow
      v-if="!isMacOs && !isLinux && preferences.windowsDisplayMode !== 'floating'"
      compact
      :title="t('systemStatus.taskbarBackground')"
      description=""
      label-for="taskbar-background"
    >
      <VeilSwitch
        id="taskbar-background"
        :model-value="preferences.taskbarBackground"
        @update:model-value="emit('change', { taskbarBackground: $event })"
      />
    </VeilSettingsRow>
    <VeilSettingsRow compact :title="t('systemStatus.taskbarCompact')" description="" :label-for="compactControlId">
      <template #help>
        <VeilTooltip :text="t('systemStatus.menuBarCompactHint')">
          <button type="button" class="veil-help-action" :aria-label="t('systemStatus.menuBarCompactHint')">
            <VeilIcon :name="ICON_NAMES.help" :size="14" />
          </button>
        </VeilTooltip>
      </template>
      <VeilSwitch :id="compactControlId" :model-value="compactEnabled" @update:model-value="changeCompact" />
    </VeilSettingsRow>
  </VeilSettingsGroup>
</template>
