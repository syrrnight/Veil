<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import VeilDialogContent from '@/components/custom/veil-dialog-content.vue';
import VeilDialogHeader from '@/components/custom/veil-dialog-header.vue';
import VeilDialogFooter from '@/components/custom/veil-dialog-footer.vue';
import VeilFileDeleteCopyButton from '@/components/custom/veil-file-delete-copy-button.vue';
import VeilFileDeleteFailures from '@/components/custom/veil-file-delete-failures.vue';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { PermanentDeleteBatchResult } from '@/lib/models/filesystem/permanent-delete';
import { deleteFailureHintKey } from '@/lib/utils/filesystem/permanent-delete-result';
import { FormatService } from '@/lib/services/presentation/format-service';
import { ByteSizeService } from '@/lib/services/settings/byte-size-service';

const props = defineProps<{ result: PermanentDeleteBatchResult | null }>();
const hintKey = computed(() => deleteFailureHintKey(props.result?.failed ?? []));
const open = defineModel<boolean>('open', { required: true });
const { t } = useI18n({ useScope: 'global' });
function focusClose(event: Event) {
  const close = (event.target as HTMLElement).querySelector<HTMLButtonElement>('[data-file-delete-close]');
  if (close) {
    event.preventDefault();
    close.focus();
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <VeilDialogContent class="flex min-h-0 flex-col" size="standard" @open-auto-focus="focusClose">
      <VeilDialogHeader>
        <DialogTitle>{{
          t(result?.removedPaths.length ? 'fileDeletion.partialTitle' : 'fileDeletion.failedTitle')
        }}</DialogTitle>
        <DialogDescription>{{ t(hintKey) }}</DialogDescription>
      </VeilDialogHeader>
      <div class="min-h-0 overflow-y-auto px-5 pb-5 scrollbar-stable">
        <p v-if="result?.removedPaths.length" class="mb-4 text-sm text-muted-foreground">
          {{
            t('fileDeletion.removedSummary', {
              removed: FormatService.integer(result.removedPaths.length),
              size: ByteSizeService.bytes(result.releasedBytes),
            })
          }}
        </p>
        <VeilFileDeleteFailures :failures="result?.failed ?? []" :show-copy-button="false" />
      </div>
      <VeilDialogFooter align="between">
        <VeilFileDeleteCopyButton :failures="result?.failed ?? []" />
        <Button data-file-delete-close variant="outline" @click="open = false">{{ t('common.close') }}</Button>
      </VeilDialogFooter>
    </VeilDialogContent>
  </Dialog>
</template>
