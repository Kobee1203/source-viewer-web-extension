<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { Star } from '@lucide/vue';
import type { OpenInMode } from '@/composables/usePreferences';
import { t } from '@/utils/i18n';
import { getExtensionStoreReviewUrl, openExtensionStoreReview } from '@/utils/rating';
import Dialog from './Dialog.vue';

defineProps<{
  openIn: OpenInMode;
  contextMenu?: boolean;
}>();

const emit = defineEmits<{
  'update:openIn': [value: OpenInMode];
  'update:contextMenu': [value: boolean];
  closed: [];
}>();

const dialogRef = ref<{ open: () => void; close: () => void } | null>(null);
const storeReviewUrl = getExtensionStoreReviewUrl();

onMounted(() => {
  dialogRef.value?.open();
});

function onClosed(): void {
  emit('closed');
}

function onRateClick(): void {
  void openExtensionStoreReview();
}

function onOpenInChange(event: Event): void {
  if (event.target instanceof HTMLSelectElement) {
    emit('update:openIn', event.target.value as OpenInMode);
  }
}

function onContextMenuChange(event: Event): void {
  if (event.target instanceof HTMLInputElement) {
    emit('update:contextMenu', event.target.checked);
  }
}
</script>

<template>
  <Dialog ref="dialogRef" :title="t('settingsTitle')" @close="onClosed">
    <div class="settings-form">
      <div class="settings-field">
        <label for="settings-open-in" class="settings-label">{{ t('settingsOpenInLabel') }}</label>
        <select id="settings-open-in" :value="openIn" class="settings-select" @change="onOpenInChange">
          <option value="new-tab">{{ t('settingsOpenInNewTab') }}</option>
          <option value="current-tab">{{ t('settingsOpenInCurrentTab') }}</option>
        </select>
      </div>

      <div v-if="contextMenu !== undefined" class="settings-field settings-field-checkbox">
        <div class="settings-checkbox-info">
          <label for="settings-context-menu" class="settings-label">{{ t('settingsContextMenuLabel') }}</label>
          <span class="settings-desc">{{ t('settingsContextMenuDescription') }}</span>
        </div>
        <input
          id="settings-context-menu"
          type="checkbox"
          :checked="contextMenu"
          class="settings-checkbox"
          @change="onContextMenuChange"
        />
      </div>

      <div v-if="storeReviewUrl" class="settings-field settings-field-action">
        <div class="settings-checkbox-info">
          <span class="settings-label">{{ t('settingsRateLabel') }}</span>
          <span class="settings-desc">{{ t('settingsRateDescription') }}</span>
        </div>
        <button type="button" class="settings-rate-btn" @click="onRateClick">
          <Star :size="14" aria-hidden="true" />
          <span>{{ t('settingsRateButton') }}</span>
        </button>
      </div>
    </div>
  </Dialog>
</template>

<style scoped>
.settings-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 320px;
  margin-top: 8px;
}

.settings-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.settings-field-checkbox {
  flex-direction: row;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
}

.settings-checkbox-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.settings-desc {
  font-size: 12px;
  color: var(--app-fg);
  opacity: 0.75;
}

.settings-checkbox {
  width: 18px;
  height: 18px;
  accent-color: var(--dialog-link);
  cursor: pointer;
}

.settings-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--app-fg);
}

.settings-select {
  height: 32px;
  padding: 0 10px;
  font-family: inherit;
  font-size: 13px;
  color: var(--select-fg);
  cursor: pointer;
  outline: none;
  background: var(--select-bg);
  border: 1px solid var(--select-border);
  border-radius: 5px;
}

.settings-field-action {
  flex-direction: row;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  padding-top: 14px;
  border-top: 1px solid var(--dialog-border);
}

.settings-rate-btn {
  display: inline-flex;
  flex-shrink: 0;
  gap: 6px;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  font-family: inherit;
  font-size: 13px;
  color: var(--app-fg);
  cursor: pointer;
  background: var(--btn-bg);
  border: 1px solid var(--btn-border);
  border-radius: 5px;
}

.settings-rate-btn:hover {
  background: var(--btn-bg-hover);
}
</style>
