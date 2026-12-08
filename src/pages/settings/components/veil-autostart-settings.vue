<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import VeilSettingsRow from '@/components/custom/veil-settings-row.vue';
import VeilSwitch from '@/components/custom/veil-switch.vue';
import VeilIcon from '@/components/icons/veil-icon.vue';
import { ICON_NAMES } from '@/lib/models/presentation/ui';
import { ResidentService } from '@/lib/services/resident/resident-service';

const { t } = useI18n({ useScope: 'global' });
const autostart = ref<boolean | null>(null);
const autostartBusy = ref(false);
const autostartError = ref(false);

async function loadAutostart() {
  autostartBusy.value = true;
  autostartError.value = false;
  try {
    autostart.value = await ResidentService.autostartEnabled();
  } catch {
    autostartError.value = true;
  } finally {
    autostartBusy.value = false;
  }
}
async function saveAutostart(enabled: boolean) {
  if (autostartBusy.value || autostart.value === null) return;
  autostartBusy.value = true;
  autostartError.value = false;
  try {
    await ResidentService.setAutostart(enabled);
    autostart.value = enabled;
  } catch {
    autostartError.value = true;
    // The OS may have changed state before reporting failure; reconcile when possible.
    try {
      autostart.value = await ResidentService.autostartEnabled();
    } catch {
      /* Keep the last known state. */
    }
  } finally {
    autostartBusy.value = false;
  }
}
onMounted(loadAutostart);
</script>

<template>
  <div class="autostart-settings">
    <VeilSettingsRow
      :title="t('monitoring.autostart')"
      :description="t('monitoring.autostartHint')"
      label-for="resident-autostart"
    >
      <template #icon><VeilIcon :name="ICON_NAMES.startup" /></template>
      <VeilSwitch
        id="resident-autostart"
        :model-value="autostart ?? false"
        :disabled="autostartBusy || autostart === null"
        @update:model-value="saveAutostart"
      />
    </VeilSettingsRow>
    <div v-if="autostartError" class="autostart-settings-error" role="alert">
      {{ t('monitoring.settingsFailed') }} <button @click="loadAutostart">{{ t('monitoring.refresh') }}</button>
    </div>
  </div>
</template>

<style scoped>
@reference "@assets/main.css";
.autostart-settings-error {
  @apply text-destructive-text;
  padding: 0 20px 16px;
  font-size: var(--font-content-secondary);
}
.autostart-settings-error button {
  text-decoration: underline;
  cursor: pointer;
}
</style>
