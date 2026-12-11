<script setup lang="ts">
import { ref } from 'vue'
import KUpload from '@/components/upload/index'
import { message } from '@/components/message/useMessage'
import type { UploadFile, UploadUserFile } from '@/components/upload/types'

// 卡片 + 拖拽组合：整个「+」块既是点击入口，也是拖放目标
const fileList = ref<UploadUserFile[]>([])

const onPreview = (file: UploadFile) => {
  message.info(`预览：${file.name}`)
}
</script>

<template>
  <div class="card-drag-demo">
    <KUpload
      v-model:file-list="fileList"
      action="https://jsonplaceholder.typicode.com/posts"
      list-type="picture-card"
      drag
      border-style="dashed"
      :border-width="1"
      accept="image/*"
      multiple
      :limit="3"
      @preview="onPreview"
      @exceed="(files: File[]) => message.warning(`最多 3 张，本次超出 ${files.length} 张`)"
    >
      <template #tip>
        <div>把图片拖到「+」块上，或点击它选择；最多 3 张。</div>
      </template>
    </KUpload>
  </div>
</template>

<style scoped>
.card-drag-demo {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
