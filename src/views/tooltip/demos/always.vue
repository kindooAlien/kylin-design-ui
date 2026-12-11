<script setup lang="ts">
import { ref } from 'vue'
import KTooltip from '@/components/tooltip/index'
import KButton from '@/components/button/index'
import KSwitch from '@/components/switch/index'

// always：不受 trigger 控制，挂载就一直展示（常用于标注、说明性提示）
const always = ref(true)
</script>

<template>
  <div class="always-demo">
    <div class="always-demo__switch">
      <span>always</span>
      <KSwitch v-model="always" />
    </div>

    <KTooltip content="我始终显示，不依赖 hover / click" :always="always" placement="top">
      <KButton>目标元素</KButton>
    </KTooltip>
  </div>
</template>

<style scoped>
.always-demo {
  display: flex;
  align-items: center;
  gap: 32px;
  flex-wrap: wrap;
  padding-top: 48px;
}

.always-demo__switch {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--k-color-text-secondary);
}
</style>
