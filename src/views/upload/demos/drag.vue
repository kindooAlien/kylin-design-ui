<script setup lang="ts">
import { ref } from 'vue'
import KUpload from '@/components/upload/index'
import KButton from '@/components/button/index'
import KSwitch from '@/components/switch/index'
import { message } from '@/components/message/useMessage'
import type { UploadFile, UploadRawFile, UploadUserFile } from '@/components/upload/types'

// 拖拽上传：把文件拖进虚线框，或点击框内任意位置选择。
// multiple 控制「一次能否选多个」；拖入多个文件时浏览器总会全部给过来，
// 所以多选限制实际是靠 limit / beforeUpload 兜。
const fileList = ref<UploadUserFile[]>([])
const uploadRef = ref<{ clearFiles: () => void }>()
const multiple = ref(true)

const beforeUpload = (rawFile: UploadRawFile, ev?: Event) => {
  /* 钩子的第二个参数就是触发它的原始事件，调试时直接打出来看 */
  console.log('[KUpload] before-upload 的原始事件：', ev)
  if (!rawFile.type.startsWith('image/')) {
    message.error('只能上传图片文件')
    return false
  }
  if (rawFile.size / 1024 / 1024 > 2) {
    message.error('单张图片不能超过 2MB')
    return false
  }
  return true
}

/* drop / change 也把原始事件抛出来，方便 console 看 e */
const onDrop = (ev: DragEvent, files: File[]) => {
  console.log('[KUpload] drop 事件：', ev, files)
}

const onChange = (file: UploadFile, files: UploadFile[], ev?: Event) => {
  console.log('[KUpload] change 事件：', ev, file, files)
}
</script>

<template>
  <div class="drag-demo">
    <div class="drag-demo__bar">
      <span>multiple（一次可选多个）</span>
      <KSwitch v-model="multiple" />
    </div>

    <KUpload
      ref="uploadRef"
      v-model:file-list="fileList"
      action="https://jsonplaceholder.typicode.com/posts"
      drag
      text="把图片拖到这里，或点击选择（这段文案是自定义的）"
      :multiple="multiple"
      accept="image/*"
      :timeout="8000"
      :before-upload="beforeUpload"
      @change="onChange"
      @drop="onDrop"
      @success="(_res, file) => message.success(`${file.name} 上传成功`)"
      @error="(_err, file) => message.error(`${file.name} 上传失败`)"
    >
      <template #tip>
        <div>
          拖入虚线框即可上传（拖拽时边框高亮）：上传中框内显示进度，全部成功显示绿色成功态，
          有失败显示红色失败态。也可点击框内选择，单张不超过 2MB。
        </div>
      </template>
    </KUpload>

    <div class="drag-demo__actions">
      <KButton size="small" @click="uploadRef?.clearFiles()">清空列表</KButton>
    </div>
  </div>
</template>

<style scoped>
.drag-demo {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 480px;
}

.drag-demo__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--k-color-text-secondary);
}

.drag-demo__actions {
  display: flex;
  gap: 8px;
}
</style>
