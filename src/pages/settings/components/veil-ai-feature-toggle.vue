<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { Button } from '@/components/ui/button';
import VeilSettingsRow from '@/components/custom/veil-settings-row.vue';
import VeilSwitch from '@/components/custom/veil-switch.vue';
import VeilIcon from '@/components/icons/veil-icon.vue';
import { ICON_NAMES } from '@/lib/models/presentation/ui';
import { useAiStore } from '@/stores/ai-store';

const { t } = useI18n({ useScope: 'global' });
const ai = useAiStore();
const emit = defineEmits<{ configure: [] }>();
</script>

<template>
  <div class="ai-feature-toggle" :aria-busy="ai.preferencesBusy">
    <VeilSettingsRow
      :title="t('ai.providerTitle')"
      :description="t('ai.settingsDescription')"
      description-id="ai-enabled-hint"
    >
      <template #icon><VeilIcon :name="ICON_NAMES.sparkles" /></template>
      <Button
        v-if="ai.enabled"
        variant="ghost"
        size="sm"
        class="text-muted-foreground"
        :disabled="ai.preferencesBusy"
        aria-haspopup="dialog"
        @click="emit('configure')"
      >
        {{ t('ai.configureAction') }}
      </Button>
      <VeilSwitch
        id="ai-enabled"
        :model-value="ai.enabled"
        :disabled="ai.preferencesBusy || !ai.preferencesLoaded"
        :aria-label="t('ai.enableFeature')"
        aria-describedby="ai-enabled-hint"
        @update:model-value="ai.setEnabled"
      />
    </VeilSettingsRow>
    <div v-if="ai.preferencesError" class="px-5 pb-4 text-sm text-destructive-text" role="alert">
      {{ t(ai.preferencesError === 'load' ? 'ai.featureLoadFailed' : 'ai.featureSaveFailed') }}
      <button
        v-if="ai.preferencesError === 'load'"
        type="button"
        class="cursor-pointer underline"
        :disabled="ai.preferencesBusy"
        @click="ai.loadPreferences"
      >
        {{ t('ai.retry') }}
      </button>
    </div>
  </div>
</template>
