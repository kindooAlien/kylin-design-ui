<script setup lang="ts">
import { ref } from 'vue'
import KTooltip from '@/components/tooltip/index'
import KButton from '@/components/button/index'
import { message } from '@/components/message/useMessage'

// 可关闭：面板右上角出现 ×，点击后本次展示周期内隐藏
const pinnedRef = ref()

const onClose = () => {
  message.info('已关闭提示')
}

/** 通过组件实例暴露的 open() 重新打开 */
const reopen = () => {
  const inst = pinnedRef.value as { open: () => void } | undefined
  inst?.open()
}
</script>

<template>
  <div class="closable-demo">
    <KTooltip content="悬停显示，点 × 关闭；移出再移入会重新出现" closable @close="onClose">
      <KButton>hover + closable</KButton>
    </KTooltip>

    <KTooltip
      ref="pinnedRef"
      content="始终展示 + 可关闭：关掉后需要手动重新打开"
      always
      closable
      placement="bottom"
      @close="onClose"
    >
      <KButton>always + closable</KButton>
    </KTooltip>

    <KButton type="primary" plain @click="reopen">重新打开 open()</KButton>
  </div>
</template>

<style scoped>
.closable-demo {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  padding-top: 48px;
}
</style>
