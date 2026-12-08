<script setup lang="ts">
import { ref } from 'vue';

import VeilDialogContent from '@/components/custom/veil-dialog-content.vue';
import VeilDialogFooter from '@/components/custom/veil-dialog-footer.vue';
import VeilDialogHeader from '@/components/custom/veil-dialog-header.vue';
import VeilInlineNotice from '@/components/custom/veil-inline-notice.vue';
import VeilIcon from '@/components/icons/veil-icon.vue';
import { Button } from '@/components/ui/button';
import { Dialog, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { ICON_NAMES } from '@/lib/models/presentation/ui';

const props = defineProps<{
  modelValue: boolean;
  summary: string;
  title: string;
  description: string;
  instructions: string;
  skipLabel: string;
  openSettingsLabel: string;
  openSettings: () => Promise<boolean>;
}>();
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
}>();

const openingSettings = ref(false);

async function requestOpenSettings() {
  if (openingSettings.value) return;
  openingSettings.value = true;
  try {
    const opened = await props.openSettings();
    if (opened) emit('update:modelValue', false);
  } finally {
    openingSettings.value = false;
  }
}
</script>

<template>
  <button
    class="permission-summary"
    type="button"
    aria-haspopup="dialog"
    :aria-expanded="modelValue"
    :disabled="openingSettings"
    @click="emit('update:modelValue', true)"
  >
    <span>{{ summary }}</span>
    <VeilIcon :name="ICON_NAMES.info" :size="13" aria-hidden="true" />
  </button>

  <Dialog :open="modelValue" @update:open="emit('update:modelValue', $event)">
    <VeilDialogContent size="compact">
      <VeilDialogHeader>
        <DialogTitle>{{ title }}</DialogTitle>
        <DialogDescription>{{ description }}</DialogDescription>
      </VeilDialogHeader>
      <VeilInlineNotice class="permission-instructions" :icon-name="ICON_NAMES.info" tone="info">
        {{ instructions }}
      </VeilInlineNotice>
      <VeilDialogFooter>
        <Button variant="outline" type="button" :disabled="openingSettings" @click="emit('update:modelValue', false)">
          {{ skipLabel }}
        </Button>
        <Button type="button" :disabled="openingSettings" @click="requestOpenSettings">
          <VeilIcon :name="ICON_NAMES.external" :size="15" />
          {{ openSettingsLabel }}
        </Button>
      </VeilDialogFooter>
    </VeilDialogContent>
  </Dialog>
</template>

<style scoped>
@reference "@assets/main.css";

.permission-summary {
  display: flex;
  min-width: 0;
  max-width: min(440px, 46vw);
  align-items: center;
  gap: 5px;
  border: 0;
  padding: 4px 0;
  background: transparent;
  color: var(--primary-text);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.permission-summary span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.permission-summary :deep(svg) {
  flex: none;
}

.permission-summary:not(:disabled):hover {
  text-decoration: underline;
}

.permission-summary:disabled {
  cursor: default;
  opacity: 0.65;
}

.permission-instructions {
  margin: 0 var(--layout-dialog-body-inline-padding) 14px;
}
</style>
