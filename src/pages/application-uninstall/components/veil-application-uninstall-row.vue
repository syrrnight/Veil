<script setup lang="ts">
import VeilTooltip from '@/components/custom/veil-tooltip.vue';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import VeilAiAction from '@/layouts/components/veil-ai-action.vue';
import { useAiStore } from '@/stores/ai-store';

import { Button } from '@/components/ui/button';
import VeilApplicationIcon from '@/components/custom/veil-application-icon.vue';
import VeilIconAction from '@/components/custom/veil-icon-action.vue';
import VeilStatusBadge from '@/components/custom/veil-status-badge.vue';
import VeilResultCheckbox from '@/components/custom/veil-result-checkbox.vue';
import VeilResultTableHierarchy from '@/components/custom/veil-result-table-hierarchy.vue';
import VeilResultTableRow from '@/components/custom/veil-result-table-row.vue';
import VeilIcon from '@/components/icons/veil-icon.vue';
import type {
  ApplicationUninstallCandidate,
  ApplicationUninstallComponentSummary,
} from '@/lib/models/applications/application';
import { ICON_NAMES, type IconName } from '@/lib/models/presentation/ui';
import { ByteSizeService } from '@/lib/services/settings/byte-size-service';
import * as PathUtils from '@/lib/utils/filesystem/path';

import {
  applicationCanStartUninstall,
  applicationStatusKey,
  applicationIsSystemItem,
  applicationCanRemoveRecord,
} from '../application-uninstall-catalog';
import {
  applicationPublisherLabel,
  applicationSizeHintKey,
  applicationUnavailableTitleKey,
} from '../application-uninstall-presentation';
import { defaultApplicationComponentIds } from '../application-uninstall-selection';
import VeilApplicationUninstallDetailRow from './veil-application-uninstall-detail-row.vue';
import VeilApplicationDate from './veil-application-date.vue';

const props = defineProps<{
  candidate: ApplicationUninstallCandidate;
  iconSrc?: string;
  selected: boolean;
  selectedComponentIds: string[];
  expanded: boolean;
  busy: boolean;
  uninstallEnabled: boolean;
}>();
const emit = defineEmits<{
  toggleSelection: [];
  toggleComponent: [component: ApplicationUninstallComponentSummary];
  toggleExpanded: [];
  open: [path: string];
  uninstall: [];
  iconError: [];
  openWindowsSettings: [];
  removeRecord: [];
  explain: [];
}>();
const { t } = useI18n({ useScope: 'global' });
const aiStore = useAiStore();
const canRemoveRecord = computed(() => applicationCanRemoveRecord(props.candidate));
const actionCount = computed(
  () =>
    Number(aiStore.enabled) +
    Number(Boolean(props.candidate.applicationPath)) +
    Number(canUninstallCandidate() || canRemoveRecord.value)
);

const showUnavailableEntry = computed(
  () => props.candidate.capability === 'viewOnly' && props.candidate.recordState !== 'orphanedRegistration'
);

function componentSelected(componentId: string): boolean {
  return props.selected && props.selectedComponentIds.includes(componentId);
}

function canUninstallCandidate(): boolean {
  return (
    props.uninstallEnabled &&
    applicationCanStartUninstall(props.candidate) &&
    defaultApplicationComponentIds(props.candidate).length > 0
  );
}

function componentIcon(component: ApplicationUninstallComponentSummary): IconName {
  switch (component.kind) {
    case 'applicationBinary':
      return ICON_NAMES.application;
    case 'nativeInstaller':
      return ICON_NAMES.uninstall;
    case 'cache':
      return ICON_NAMES.database;
    case 'applicationSupport':
    case 'sandboxContainer':
      return ICON_NAMES.package;
    case 'preferences':
      return ICON_NAMES.fileSettings;
    case 'logs':
      return ICON_NAMES.fileText;
    case 'savedState':
      return ICON_NAMES.history;
    case 'webData':
      return ICON_NAMES.globe;
  }
}

function componentLabel(component: ApplicationUninstallComponentSummary): string {
  const nativeKinds = {
    windowsMsi: 'windowsMsiPackage',
    windowsAppx: 'windowsAppPackage',
    windowsScoop: 'windowsScoopPackage',
    windowsChocolatey: 'windowsChocolateyPackage',
    windowsRegistered: 'windowsRegisteredUninstaller',
  } as const;
  const kind =
    component.kind === 'nativeInstaller' && props.candidate.installerKind
      ? nativeKinds[props.candidate.installerKind]
      : component.kind;
  return t(`applicationUninstall.componentKinds.${kind}`);
}

function componentDescription(component: ApplicationUninstallComponentSummary): string {
  if (component.kind === 'nativeInstaller' && props.candidate.executionMode) {
    return t(`applicationUninstall.executionModes.${props.candidate.executionMode}`);
  }
  return t(`applicationUninstall.componentRisks.${component.risk}`);
}

function displayedApplicationSize(): string {
  if (!props.candidate.totalBytes) return t('applicationUninstall.applicationSizeUnavailable');
  return ByteSizeService.bytes(props.candidate.totalBytes);
}

function displayedComponentSize(component: ApplicationUninstallComponentSummary): string {
  return ByteSizeService.bytes(component.bytes);
}

function displayedSizeHint(): string {
  return t(applicationSizeHintKey(props.candidate.installerKind));
}
</script>

<template>
  <article class="application-row">
    <VeilResultTableRow class="application-row-line" :data-selected="selected" :data-expanded="expanded">
      <VeilResultCheckbox
        class="application-check"
        :checked="selected"
        :disabled="
          busy || !applicationCanStartUninstall(candidate) || !defaultApplicationComponentIds(candidate).length
        "
        :aria-label="t('applicationUninstall.selectApplication', { name: candidate.name })"
        @update:checked="emit('toggleSelection')"
      />
      <div
        class="application-main"
        :class="{
          'has-usage-date': candidate.platform === 'macosBundle',
          'has-two-actions': actionCount === 2,
          'has-three-actions': actionCount === 3,
        }"
        @click="emit('toggleExpanded')"
      >
        <button
          class="application-disclosure"
          type="button"
          :aria-expanded="expanded"
          @click.stop="emit('toggleExpanded')"
        >
          <VeilApplicationIcon :src="iconSrc" :platform="candidate.platform" @error="emit('iconError')" />
          <span class="application-identity">
            <span class="flex min-w-0 items-center gap-2">
              <strong class="veil-result-primary">{{ candidate.name }}</strong>
              <VeilStatusBadge v-if="applicationIsSystemItem(candidate)" size="compact">
                {{
                  t(
                    candidate.systemKind === 'sharedRuntime' || candidate.systemKind === 'windowsSharedPackage'
                      ? 'applicationUninstall.sharedComponent'
                      : 'applicationUninstall.systemApplication'
                  )
                }}
              </VeilStatusBadge>
            </span>
            <small class="application-meta">
              <span class="application-publisher">{{ applicationPublisherLabel(candidate) }}</span>
              <span v-if="candidate.version" class="application-version">
                · {{ t('applicationUninstall.version', { version: candidate.version }) }}
              </span>
            </small>
          </span>
        </button>
        <span v-if="actionCount" class="application-actions">
          <VeilAiAction :name="candidate.name" :disabled="busy" @explain="emit('explain')" />
          <VeilIconAction
            v-if="candidate.applicationPath"
            variant="ghost"
            :label="t('applicationUninstall.showLocation')"
            :aria-label="
              t('applicationUninstall.showApplicationLocation', {
                application: candidate.name,
              })
            "
            @click.stop="emit('open', candidate.applicationPath)"
          >
            <VeilIcon :name="ICON_NAMES.folder" :size="16" />
          </VeilIconAction>
          <VeilIconAction
            v-if="canRemoveRecord"
            variant="ghost"
            destructive
            :disabled="busy"
            :label="t('applicationUninstall.removeRecord')"
            @click.stop="emit('removeRecord')"
          >
            <VeilIcon :name="ICON_NAMES.trash" :size="16" />
          </VeilIconAction>
          <VeilIconAction
            v-else-if="canUninstallCandidate()"
            variant="ghost"
            destructive
            :disabled="busy"
            :label="t('applicationUninstall.uninstallApplication', { application: candidate.name })"
            @click.stop="emit('uninstall')"
          >
            <VeilIcon :name="ICON_NAMES.uninstall" :size="16" />
          </VeilIconAction>
        </span>
        <span class="application-status" :class="candidate.capability">
          {{ t(`applicationUninstall.${applicationStatusKey(candidate)}`) }}
        </span>
        <VeilTooltip :text="displayedSizeHint()"
          ><strong class="application-size veil-result-primary">
            {{ displayedApplicationSize() }}
          </strong></VeilTooltip
        >
        <VeilApplicationDate
          v-if="candidate.platform === 'macosBundle'"
          class="application-date"
          :value="candidate.dates.lastUsed"
          kind="lastUsed"
          :read-status="candidate.dates.readStatus"
        />
        <VeilApplicationDate
          class="application-date"
          :value="candidate.dates.installed"
          kind="installed"
          :read-status="candidate.dates.readStatus"
        />
        <VeilIconAction
          class="application-expand"
          variant="ghost"
          :label="
            t(
              expanded
                ? 'applicationUninstall.collapseApplicationDetails'
                : 'applicationUninstall.expandApplicationDetails',
              { application: candidate.name }
            )
          "
          :aria-expanded="expanded"
          @click.stop="emit('toggleExpanded')"
        >
          <VeilIcon class="application-chevron" :class="{ expanded }" :name="ICON_NAMES.chevronDown" :size="17" />
        </VeilIconAction>
      </div>
    </VeilResultTableRow>

    <div v-if="expanded" class="application-details">
      <div class="application-detail-dates">
        <span v-if="candidate.platform === 'macosBundle'"
          >{{ t('applicationUninstall.lastUsed') }}
          <VeilApplicationDate
            :value="candidate.dates.lastUsed"
            kind="lastUsed"
            :read-status="candidate.dates.readStatus"
        /></span>
        <span
          >{{
            t(
              candidate.platform === 'windowsRegistry'
                ? 'applicationUninstall.installedOrUpdated'
                : 'applicationUninstall.installed'
            )
          }}
          <VeilApplicationDate
            :value="candidate.dates.installed"
            kind="installed"
            :read-status="candidate.dates.readStatus"
        /></span>
      </div>
      <p
        v-if="candidate.platform === 'macosBundle' && candidate.capability === 'requiresElevation'"
        class="association-warning"
      >
        <VeilIcon :name="ICON_NAMES.info" :size="14" />
        {{ t('applicationUninstall.requiresElevationDescriptionMacos') }}
      </p>
      <VeilResultTableHierarchy
        v-if="
          candidate.applicationPath ||
          candidate.components.length ||
          candidate.possibleRelatedPaths.length ||
          showUnavailableEntry
        "
      >
        <p v-if="candidate.applicationPath" class="application-path">
          {{ PathUtils.display(candidate.applicationPath) }}
        </p>
        <VeilApplicationUninstallDetailRow
          v-if="showUnavailableEntry"
          class="application-record-actions"
          :icon="ICON_NAMES.application"
          :title="t(applicationUnavailableTitleKey(candidate.uninstallDiagnostic))"
        >
          <template #actions>
            <Button
              v-if="candidate.platform === 'windowsRegistry'"
              class="application-settings-link"
              variant="ghost"
              size="sm"
              :disabled="busy"
              @click="emit('openWindowsSettings')"
            >
              {{ t('applicationUninstall.openWindowsInstalledApps') }}
              <VeilIcon :name="ICON_NAMES.external" :size="14" />
            </Button>
          </template>
        </VeilApplicationUninstallDetailRow>
        <VeilResultTableRow
          v-for="component in candidate.components"
          :key="component.componentId"
          class="component-row"
          :data-selected="componentSelected(component.componentId)"
        >
          <VeilResultCheckbox
            :checked="componentSelected(component.componentId)"
            :disabled="busy || !applicationCanStartUninstall(candidate)"
            :aria-label="
              t('applicationUninstall.selectComponent', {
                component: componentLabel(component),
                application: candidate.name,
              })
            "
            @update:checked="emit('toggleComponent', component)"
          />
          <span class="component-icon">
            <VeilIcon :name="componentIcon(component)" :size="17" />
          </span>
          <span class="component-primary">
            <span class="component-main">
              <strong class="veil-result-primary">{{ componentLabel(component) }}</strong>
              <VeilTooltip v-if="component.path" :text="component.path"
                ><small>{{ PathUtils.display(component.path) }}</small></VeilTooltip
              >
              <small v-else>{{ componentDescription(component) }}</small>
            </span>
            <span v-if="component.path" class="component-actions">
              <VeilIconAction
                variant="ghost"
                :label="t('applicationUninstall.showLocation')"
                :aria-label="
                  t('applicationUninstall.showComponentLocation', {
                    component: componentLabel(component),
                  })
                "
                @click="emit('open', component.path)"
              >
                <VeilIcon :name="ICON_NAMES.folder" :size="16" />
              </VeilIconAction>
            </span>
          </span>
          <span class="component-risk" :class="component.risk">
            {{ t(`applicationUninstall.componentRisks.${component.risk}`) }}
          </span>
          <VeilTooltip :text="displayedSizeHint()"
            ><strong class="component-size veil-result-primary">
              {{ displayedComponentSize(component) }}
            </strong></VeilTooltip
          >
        </VeilResultTableRow>
        <VeilApplicationUninstallDetailRow
          v-for="path in candidate.possibleRelatedPaths"
          :key="path"
          class="possible-related-location"
          :icon="ICON_NAMES.folder"
          :title="t('applicationUninstall.possibleRelatedLocations')"
          :description="PathUtils.display(path)"
          :description-title="path"
        >
          <template #actions>
            <VeilIconAction
              variant="ghost"
              :label="t('applicationUninstall.showLocation')"
              :aria-label="t('applicationUninstall.showPossibleRelatedLocation', { application: candidate.name })"
              @click="emit('open', path)"
            >
              <VeilIcon :name="ICON_NAMES.folder" :size="16" />
            </VeilIconAction>
          </template>
        </VeilApplicationUninstallDetailRow>
        <template v-if="candidate.possibleRelatedPaths.length" #footer>
          <p class="related-location-note">
            <VeilIcon :name="ICON_NAMES.info" :size="12" />
            {{ t('applicationUninstall.possibleRelatedLocationsDescription') }}
          </p>
        </template>
      </VeilResultTableHierarchy>
    </div>
  </article>
</template>

<style scoped src="./veil-application-uninstall-row.css"></style>
