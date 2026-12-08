// @vitest-environment happy-dom

import { mount } from '@vue/test-utils';
import { defineComponent, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';

import { i18n } from '@/i18n';
import { Dialog as UiDialog, DialogDescription, DialogTitle } from '@/components/ui/dialog';

import VeilDialogContent from './veil-dialog-content.vue';
import VeilDialogHeader from './veil-dialog-header.vue';
import dialogContentSource from './veil-dialog-content.vue?raw';

describe('dialog content component', () => {
  it.each([true, false])('keeps layout and accessible content attributes with description=%s', async hasDescription => {
    const wrapper = mount(
      defineComponent({
        components: { DialogDescription, DialogTitle, VeilDialogContent, VeilDialogHeader, UiDialog },
        setup: () => ({ hasDescription }),
        template: `<UiDialog :open="true"><VeilDialogContent height="tall" data-testid="content" v-bind="hasDescription ? {} : { 'aria-describedby': undefined }"><VeilDialogHeader><DialogTitle>Title</DialogTitle><DialogDescription v-if="hasDescription">Description</DialogDescription></VeilDialogHeader><div>Content</div></VeilDialogContent></UiDialog>`,
      }),
      {
        attachTo: document.body,
        global: { plugins: [i18n] },
      }
    );
    await nextTick();

    const content = document.body.querySelector<HTMLElement>('[data-slot="dialog-content"]');
    const header = document.body.querySelector<HTMLElement>('[data-slot="dialog-header"]');
    expect(content).not.toBeNull();
    expect(content?.dataset.testid).toBe('content');
    expect(content?.hasAttribute('aria-describedby')).toBe(hasDescription);
    expect(content?.classList.contains('veil-dialog-content--tall')).toBe(true);
    expect(header?.hasAttribute('data-tauri-drag-region')).toBe(true);
    expect(header?.querySelector('[aria-hidden="true"]')?.hasAttribute('data-tauri-drag-region')).toBe(true);
    expect(dialogContentSource).toContain('<style>');
    expect(dialogContentSource).not.toContain('<style scoped>');
    wrapper.unmount();
  });
});
