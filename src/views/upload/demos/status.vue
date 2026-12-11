<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import KUpload from '@/components/upload/index'
import KRadioGroup from '@/components/radio/group'
import KRadio from '@/components/radio/index'
import type { UploadUserFile } from '@/components/upload/types'

/**
 * 状态演示：直接给 file-list 里的 status，不用真的发起请求就能看到五种状态。
 * warning（异常）没法用数据造出来 —— 它的语义是「文件被 before-upload 拦下」，
 * 所以这里在切到 warning 时，真的塞一个 .txt 文件进去让钩子拒绝它。
 */
type Mode = 'idle' | 'uploading' | 'success' | 'warning' | 'error'

const mode = ref<Mode>('idle')
const boxRef = ref<HTMLElement>()

const sample = {
  name: 'design-spec.png',
  url: 'https://picsum.photos/id/1015/80/80',
  size: 86 * 1024,
}

const fileList = computed<UploadUserFile[]>(() => {
  switch (mode.value) {
    case 'uploading':
      return [{ ...sample, uid: 1, status: 'uploading', percentage: 42 }]
    case 'success':
      return [{ ...sample, uid: 1, status: 'success' }]
    case 'error':
      return [{ ...sample, uid: 1, status: 'fail' }]
    case 'warning':
      /* 异常 = 有文件成功 + 有文件被 before-upload 拦下；
         列表为空时会直接回 idle，所以这里先放一个成功的文件垫底 */
      return [{ ...sample, uid: 1, status: 'success' }]
    default:
      return []
  }
})

/** 只有 warning 模式会拒绝文件，其它模式放行（但不会真的上传，因为 auto-upload=false） */
const beforeUpload = () => mode.value !== 'warning'

watch(mode, async (value) => {
  if (value !== 'warning') return
  /* 先等组件把新的 file-list 同步进内部列表（外部灌数据是异步 flush 的），
     再派发一个必定被拦截的文件 —— 顺序反了就会出现「选了 warning 却显示 idle」 */
  await nextTick()
  await new Promise((r) => setTimeout(r, 60))
  const input = boxRef.value?.querySelector('.k-upload__input') as HTMLInputElement | null
  if (!input) return
  const dt = new DataTransfer()
  dt.items.add(new File(['not-an-image'], 'readme.txt', { type: 'text/plain' }))
  input.files = dt.files
  input.dispatchEvent(new Event('change'))
})

/** 文件被 ✕ 掉 / 清空列表后，单选自动回到 idle，让「操作」与「选项」始终一致 */
const onChange = (_file: unknown, files: unknown[]) => {
  if (!files.length && mode.value !== 'idle') mode.value = 'idle'
}
</script>

<template>
  <div class="status-demo">
    <KRadioGroup v-model="mode">
      <KRadio value="idle">idle 初始</KRadio>
      <KRadio value="uploading">uploading 上传中</KRadio>
      <KRadio value="success">success 成功</KRadio>
      <KRadio value="warning">warning 异常</KRadio>
      <KRadio value="error">error 失败</KRadio>
    </KRadioGroup>

    <div ref="boxRef" class="status-demo__box">
      <KUpload
        :file-list="fileList"
        action="https://jsonplaceholder.typicode.com/posts"
        drag
        :auto-upload="false"
        :before-upload="beforeUpload"
        accept="image/*"
        @change="onChange"
      >
        <template #tip>
          <div>切换上面的状态即可看到边框颜色、浅色背景与框内 KResult 的变化。</div>
        </template>
      </KUpload>
    </div>
  </div>
</template>

<style scoped>
.status-demo {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 480px;
}

.status-demo__box {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
