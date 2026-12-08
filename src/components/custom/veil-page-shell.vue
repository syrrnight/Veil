<script setup lang="ts">
import { OperatingSystemService } from '@/lib/services/settings/operating-system-service';

withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    contentMode?: 'document' | 'workspace';
    contentWidth?: 'fluid' | 'readable' | 'wide';
  }>(),
  {
    subtitle: undefined,
    contentMode: 'document',
    contentWidth: 'fluid',
  }
);

const isMacOs = OperatingSystemService.isMacOs();
const hasDesktopWindowControls = OperatingSystemService.isWindows() || OperatingSystemService.isLinux();
// Tauri drag regions do not inherit through child elements. Page titles and
// their surrounding whitespace are marked explicitly so the integrated
// platform chrome remains draggable while the actions column stays interactive.
const windowDragRegion = isMacOs || hasDesktopWindowControls ? '' : undefined;
</script>

<template>
  <section
    class="veil-page-shell"
    :class="[
      `veil-page-shell--${contentMode}`,
      `veil-page-shell--${contentWidth}`,
      { 'veil-page-shell--desktop-controls': hasDesktopWindowControls },
    ]"
  >
    <header
      :data-tauri-drag-region="windowDragRegion"
      class="veil-page-header"
      :class="{ 'veil-page-header--draggable': windowDragRegion !== undefined }"
    >
      <div :data-tauri-drag-region="windowDragRegion" class="veil-page-heading">
        <h1
          :data-tauri-drag-region="windowDragRegion"
          class="m-0 leading-tight font-normal tracking-tight text-foreground"
        >
          {{ title }}
        </h1>
        <slot name="subtitle"
          ><p
            v-if="subtitle"
            :data-tauri-drag-region="windowDragRegion"
            class="mt-1.5 mb-0 text-sm leading-relaxed text-muted-foreground"
          >
            {{ subtitle }}
          </p></slot
        >
      </div>
      <div v-if="$slots.actions" class="veil-page-actions"><slot name="actions" /></div>
    </header>
    <div class="veil-page-content-stage" :class="{ 'veil-page-content-stage--with-footer': $slots.footer }">
      <div
        class="veil-page-content"
        :class="[
          `veil-page-content--${contentMode}`,
          {
            'scrollbar-stable-end': contentMode === 'document',
          },
        ]"
      >
        <slot />
      </div>
      <!-- Floating helpers share content bounds, never the page CTA footer. -->
      <slot name="overlay" />
    </div>
    <footer v-if="$slots.footer" class="veil-page-footer"><slot name="footer" /></footer>
  </section>
</template>

<style scoped>
@reference "@assets/main.css";
.veil-page-shell {
  display: flex;
  width: 100%;
  height: 100%;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
  container-type: inline-size;
  padding: 0 var(--layout-page-padding-inline);
}

.veil-page-header {
  display: grid;
  width: 100%;
  min-height: var(--layout-page-header-height);
  grid-template-columns: minmax(0, 1fr) minmax(0, auto);
  align-items: center;
  gap: 14px;
  flex: none;
}

/*
 * Document and list pages opt into named content widths through the shell.
 * Keeping the scroll container full width leaves its scrollbar at the window
 * edge, while direct page content and the title remain aligned.
 */
.veil-page-shell--readable .veil-page-header,
.veil-page-shell--readable .veil-page-footer,
.veil-page-shell--readable .veil-page-content :deep(> *) {
  width: 100%;
  max-width: var(--layout-page-readable-width);
  margin-inline: auto;
}

.veil-page-shell--wide .veil-page-header,
.veil-page-shell--wide .veil-page-footer,
.veil-page-shell--wide .veil-page-content :deep(> *) {
  width: 100%;
  max-width: var(--layout-page-wide-width);
  margin-inline: auto;
}

.veil-page-header--draggable .veil-page-heading {
  user-select: none;
}

/* Custom desktop chrome reserves the control area; vertical header geometry is shared across platforms. */
.veil-page-shell--desktop-controls .veil-page-header {
  padding-inline-end: calc(var(--window-controls-width) + 12px);
}

.veil-page-shell--desktop-controls.veil-page-shell--document .veil-page-header {
  padding-inline-end: calc(var(--window-controls-width) + var(--layout-scrollbar-width) + 12px);
}

.veil-page-shell--document .veil-page-header {
  padding-inline-end: var(--layout-scrollbar-width);
}

.veil-page-heading {
  display: flex;
  min-width: 0;
  flex-direction: column;
  justify-content: center;
}

.veil-page-heading h1 {
  overflow: hidden;
  font-size: 22px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.veil-page-actions {
  display: flex;
  width: auto;
  min-width: 0;
  min-height: 36px;
  flex: none;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  white-space: nowrap;
}

/* Toolbar actions stay anchored in the titlebar and share its subtle control border. */
.veil-page-actions :deep([data-slot='button']) {
  @apply border-border/70;
  box-shadow: none;
  transform: none;
}

.veil-page-actions :deep([data-slot='button']:hover) {
  @apply border-border;
  box-shadow: none;
  transform: none;
}

.veil-page-actions :deep([data-slot='button']:active) {
  box-shadow: none;
  transform: none;
}

.veil-page-actions :deep([data-slot='button']:focus-visible) {
  @apply border-ring;
}

/*
 * The header stays outside the scroll container. Avoiding nested sticky
 * regions prevents layout movement in lists and treemaps.
 */
.veil-page-content {
  display: flex;
  min-width: 0;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  overflow-x: hidden;
  overscroll-behavior: contain;
}

.veil-page-content-stage {
  /* Content and overlays share the same lower edge, including page spacing. */
  --page-content-bottom-inset: 20px;
  position: relative;
  display: flex;
  min-width: 0;
  min-height: 0;
  flex: 1;
}

.veil-page-shell--workspace .veil-page-content-stage {
  --page-content-bottom-inset: 12px;
}

.veil-page-shell--workspace .veil-page-content-stage--with-footer {
  --page-content-bottom-inset: 0px;
}

.veil-page-content--document {
  /*
   * Keep document content aligned with the page header while extending only
   * the scroll container to the pane edge. This places the scrollbar beside
   * the window edge without changing card widths or workspace-page geometry.
   */
  margin-inline-end: calc(-1 * var(--layout-page-padding-inline));
  padding-inline-end: var(--layout-page-padding-inline);
  padding-bottom: var(--page-content-bottom-inset);
}

.veil-page-content--workspace {
  /* Reserve bottom spacing unless a page footer provides it. */
  overflow-y: hidden;
  padding-bottom: var(--page-content-bottom-inset);
}

.veil-page-footer {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 6px;
  padding-bottom: 12px;
}
</style>
