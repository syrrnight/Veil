// @vitest-environment happy-dom
import { mount, flushPromises } from '@vue/test-utils';
import { defineComponent, h, ref } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import { TooltipProvider } from '@/components/ui/tooltip';
import { i18n } from '@/i18n';
import VeilFloatingPanel from './veil-floating-panel.vue';
import VeilPageShell from './veil-page-shell.vue';

const { platform } = vi.hoisted(() => ({
  platform: { linux: false, macos: true, windows: false },
}));

vi.mock('@/lib/services/settings/operating-system-service', () => ({
  OperatingSystemService: {
    isWindows: () => platform.windows,
    isMacOs: () => platform.macos,
    isLinux: () => platform.linux,
  },
}));

afterEach(() => {
  platform.linux = false;
  platform.macos = true;
  platform.windows = false;
});

it('updates content spacing with the footer without remounting the floating response', async () => {
  const footer = ref(false);
  const wrapper = mount(
    defineComponent({
      setup: () => () =>
        h(TooltipProvider, {}, () =>
          h(
            VeilPageShell,
            { title: 'Page', contentMode: 'workspace' },
            {
              default: () => h('section', 'Results'),
              overlay: () => h(VeilFloatingPanel, { open: true, minimized: false, title: 'AI' }, () => 'Answer'),
              ...(footer.value ? { footer: () => h('button', 'Apply') } : {}),
            }
          )
        ),
    }),
    { global: { plugins: [i18n] } }
  );
  const panel = wrapper.get('[role="region"]').element;
  expect(wrapper.find('.veil-page-content-stage--with-footer').exists()).toBe(false);
  footer.value = true;
  await flushPromises();
  expect(wrapper.find('.veil-page-content-stage--with-footer').exists()).toBe(true);
  expect(wrapper.get('[role="region"]').element).toBe(panel);
  expect(wrapper.get('.veil-page-footer').text()).toBe('Apply');
  footer.value = false;
  await flushPromises();
  expect(wrapper.find('.veil-page-content-stage--with-footer').exists()).toBe(false);
  expect(wrapper.get('[role="region"]').element).toBe(panel);
  wrapper.unmount();
});

it('reserves the shared desktop window-control area on Linux', () => {
  platform.linux = true;
  platform.macos = false;
  const wrapper = mount(VeilPageShell, {
    props: { title: 'Page' },
    global: { plugins: [i18n] },
  });

  expect(wrapper.classes()).toContain('veil-page-shell--desktop-controls');
  expect(wrapper.get('.veil-page-header').attributes('data-tauri-drag-region')).toBe('');
  wrapper.unmount();
});
