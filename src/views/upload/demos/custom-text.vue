<script setup lang="ts">
import { ref } from 'vue'
import KUpload from '@/components/upload/index'
import KButton from '@/components/button/index'
import type { UploadUserFile } from '@/components/upload/types'

/** 四种自定义文案的方式，按需要挑一种即可 */
const cardList = ref<UploadUserFile[]>([
  { name: 'contract.pdf', uid: 1, status: 'success', size: 2048 },
])

const demoAction = 'https://jsonplaceholder.typicode.com/posts'
</script>

<template>
  <div class="custom-text-demo">
    <section class="custom-text-demo__row">
      <p class="custom-text-demo__label">① text 属性（拖拽框主文案）</p>
      <KUpload
        :action="demoAction"
        drag
        text="点击或拖入合同扫描件（PDF / 图片）"
        :height="84"
        :auto-upload="false"
      />
    </section>

    <section class="custom-text-demo__row">
      <p class="custom-text-demo__label">② text 属性（卡片模式「+」块文案）</p>
      <KUpload
        :action="demoAction"
        list-type="picture-card"
        text="上传图片"
        size="small"
        :auto-upload="false"
      />
    </section>

    <section class="custom-text-demo__row">
      <p class="custom-text-demo__label">③ #dragger 插槽 + size="large"（图标 / 文案 / 尺寸都可换）</p>
      <KUpload :action="demoAction" drag size="large" :auto-upload="false">
        <template #dragger>
          <div class="custom-dragger">
            <strong>拖入文件开始解析</strong>
            <span>支持 PDF / Word / 图片，或<KButton type="primary" link underline>浏览本地文件</KButton></span>
          </div>
        </template>
      </KUpload>
    </section>

    <section class="custom-text-demo__row">
      <p class="custom-text-demo__label">④ #result 插槽（改状态区的标题与副标题）</p>
      <KUpload :action="demoAction" drag :file-list="cardList" :auto-upload="false">
        <template #result="{ state }">
          <div class="custom-result">
            <strong>{{ state === 'success' ? '合同已解析完成' : '处理中，请稍候' }}</strong>
            <span>识别出 12 个字段，可继续上传其它附件</span>
          </div>
        </template>
      </KUpload>
    </section>
  </div>
</template>

<style scoped>
.custom-text-demo {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 四个示例统一宽度，避免按内容收缩导致参差 */
.custom-text-demo__row :deep(.k-upload) {
  width: 100%;
  max-width: 480px;
}

.custom-text-demo__label {
  margin: 0 0 8px;
  font-size: 13px;
  color: var(--k-color-text-secondary);
}

.custom-dragger {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
  font-size: 13px;
  color: var(--k-color-text-secondary);
}

.custom-dragger strong {
  color: var(--k-color-text);
}

.custom-dragger em {
  font-style: normal;
  color: var(--k-color-primary);
}

.custom-result {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
  font-size: 13px;
  color: var(--k-color-text-secondary);
}

.custom-result strong {
  font-size: 14px;
  color: var(--k-color-text);
}
</style>
