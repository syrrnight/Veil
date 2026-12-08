// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils';
import { h } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import { TooltipProvider } from 'reka-ui';

import { i18n } from '@/i18n';
import { ClipboardService } from '@/lib/services/shell/clipboard-service';
import VeilThirdPartyLicensesDialog from './veil-third-party-licenses-dialog.vue';

vi.mock('@/lib/models/presentation/third-party-licenses', async importOriginal => {
  const original = await importOriginal<typeof import('@/lib/models/presentation/third-party-licenses')>();
  return {
    ...original,
    THIRD_PARTY_COMPONENTS: [
      {
        id: 'example-component',
        nameKey: 'common.copy',
        version: '3.0',
        author: 'Example author',
        licenseKey: 'common.close',
        descriptionKey: 'common.cancel',
        projectUrl: 'https://example.com/component',
        documents: [
          {
            id: 'license',
            titleKey: 'common.close',
            actionKey: 'thirdPartyLicenses.readLicense',
            format: 'text',
            content: 'Example component license',
          },
        ],
      },
    ],
  };
});

let wrapper: ReturnType<typeof mount> | undefined;
afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

it('renders catalog data and opens the selected license document', async () => {
  const copy = vi.spyOn(ClipboardService, 'writeText').mockResolvedValue();
  wrapper = mount(
    { render: () => h(TooltipProvider, null, { default: () => h(VeilThirdPartyLicensesDialog, { open: true }) }) },
    { attachTo: document.body, global: { plugins: [i18n] } }
  );
  await flushPromises();

  const card = document.body.querySelector('[aria-labelledby="example-component-heading"]')!;
  expect(card.textContent).toContain('3.0');
  card.querySelector<HTMLButtonElement>('[data-document-action]')!.click();
  await flushPromises();
  expect(document.body.querySelector('pre')?.textContent).toBe('Example component license');

  const copyButton = [...document.body.querySelectorAll('button')].find(
    button => button.textContent?.trim() === i18n.global.t('common.copy')
  );
  copyButton!.click();
  await flushPromises();
  expect(copy).toHaveBeenCalledWith('Example component license');
});
