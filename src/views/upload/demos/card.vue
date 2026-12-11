<script setup lang="ts">
import { ref, watch } from 'vue'
import KUpload from '@/components/upload/index'
import KSwitch from '@/components/switch/index'
import { message } from '@/components/message/useMessage'
import type { UploadFile, UploadUserFile } from '@/components/upload/types'

// 圆角方形图片卡片：limit 4，达到上限后「+」自动隐藏；disabled / readonly 可整体切换
const disabled = ref(false)
const readonly = ref(false)
const fileList = ref<UploadUserFile[]>([])

// 两个态互斥：打开一个就关掉另一个，方便对比外观差异
watch(disabled, (v) => {
  if (v) readonly.value = false
})
watch(readonly, (v) => {
  if (v) disabled.value = false
})

const onPreview = (file: UploadFile) => {
  message.info(`预览：${file.name}`)
}

const onRemove = (file: UploadFile) => {
  message.warning(`已移除：${file.name}`)
}
</script>

<template>
  <div class="card-demo">
    <div class="card-demo__bar">
      <span>disabled</span>
      <KSwitch v-model="disabled" />
      <span class="card-demo__divider"></span>
      <span>readonly</span>
      <KSwitch v-model="readonly" />
    </div>

    <KUpload
      v-model:file-list="fileList"
      action="https://jsonplaceholder.typicode.com/posts"
      list-type="picture-card"
      accept="image/*"
      multiple
      :limit="4"
      :disabled="disabled"
      :readonly="readonly"
      @preview="onPreview"
      @remove="onRemove"
      @exceed="(files: File[]) => message.warning(`最多上传 4 张，本次超出 ${files.length} 张`)"
    >
      <template #tip>
        <div>
          最多 4 张，传满后「+」自动隐藏；悬停图片可预览或删除。
          disabled 会变淡且禁用光标，readonly 外观不变、只是不能改（预览仍可用）。
        </div>
      </template>
    </KUpload>
  </div>
</template>

<style scoped>
.card-demo {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.card-demo__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--k-color-text-secondary);
}

.card-demo__divider {
  width: 1px;
  height: 14px;
  margin: 0 6px;
  background: var(--k-color-border);
}
</style>
