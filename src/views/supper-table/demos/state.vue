<script setup lang="ts">
import { ref } from 'vue'
import KSupTable from '@/components/supper-table/index'
import KSwitch from '@/components/switch/index'

// 三种"不可编辑"的语义要分清：
//   disabled —— 连选中都不行，整体变淡
//   readonly —— 只是不能改，选中/滚动/拖列宽照常
//   loading  —— 数据还在，只是盖遮罩挡住交互
const disabled = ref(false)
const readonly = ref(false)
const loading = ref(false)
</script>

<template>
  <div class="st-state-demo">
    <div class="st-state-demo__bar">
      <span>disabled</span>
      <KSwitch v-model="disabled" />
      <span class="st-state-demo__gap"></span>
      <span>readonly</span>
      <KSwitch v-model="readonly" />
      <span class="st-state-demo__gap"></span>
      <span>loading</span>
      <KSwitch v-model="loading" />
    </div>

    <KSupTable
      :disabled="disabled"
      :readonly="readonly"
      :loading="loading"
      :max-height="220"
      :default-rows="18"
    />
  </div>
</template>

<style scoped>
.st-state-demo {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.st-state-demo__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--k-color-text-secondary);
}

.st-state-demo__gap {
  width: 16px;
}
</style>
