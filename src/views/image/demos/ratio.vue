<script setup lang="ts">
import KImage from '@/components/image/index'

// 只给宽度、用 ratio 给比例：图片没下载完，容器就已经按比例占好位置（占位动画也是这个高度）。
// 第三个故意不传 ratio，刷新页面时能看到它先塌陷、加载完再撑开。
const demoList = [
  { src: 'https://picsum.photos/id/1015/1200/675', ratio: 16 / 9, label: 'width="100%" + :ratio="16 / 9"' },
  { src: 'https://picsum.photos/id/1016/900/900', ratio: 1, label: 'width="100%" + :ratio="1"' },
  { src: 'https://picsum.photos/id/1018/1200/900', ratio: undefined, label: '只传 width，不传高度/比例' },
]
</script>

<template>
  <div class="ratio-demo">
    <div v-for="item in demoList" :key="item.src" class="ratio-demo__item">
      <div class="ratio-demo__box">
        <KImage :src="item.src" width="100%" :ratio="item.ratio" :alt="item.label" />
      </div>
      <p class="ratio-demo__label">{{ item.label }}</p>
    </div>
  </div>
</template>

<style scoped>
.ratio-demo {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.ratio-demo__box {
  padding: 8px;
  background: var(--k-color-bg-secondary);
  border: 1px dashed var(--k-color-border);
  border-radius: 8px;
}

.ratio-demo__label {
  margin: 8px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--k-color-text-secondary);
  word-break: break-all;
}

@media (max-width: 720px) {
  .ratio-demo {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
