<script setup lang="ts">
import KButton from '@/components/button/index'
</script>

<template>
  <KButton link>Default</KButton>
  <KButton type="primary" link>Primary</KButton>
  <KButton type="success" link>Success</KButton>
  <KButton type="warning" link>Warning</KButton>
  <KButton type="error" link>Error</KButton>

  <span class="link-divider">一直显示下划线（underline）：</span>
  <KButton link underline>Default</KButton>
  <KButton type="primary" link underline>Primary</KButton>
  <KButton type="success" link underline>Success</KButton>
  <KButton type="warning" link underline>Warning</KButton>
  <KButton type="error" link underline>Error</KButton>
</template>

<style scoped>
.link-divider {
  display: inline-block;
  margin-left: 8px;
  font-size: 13px;
  color: var(--k-color-text-secondary);
}
</style>
