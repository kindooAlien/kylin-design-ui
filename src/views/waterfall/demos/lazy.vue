<script setup lang="ts">
import { computed, ref } from 'vue'
import KWaterfall from '@/components/waterfall/index'
import KButton from '@/components/button/index'

// 懒加载 + 分页追加：新数据进来只做增量重排，已有卡片的位置平滑移动
const pool = [
  { id: 1015, w: 600, h: 400 },
  { id: 1016, w: 600, h: 800 },
  { id: 1018, w: 600, h: 450 },
  { id: 1039, w: 600, h: 900 },
  { id: 1043, w: 600, h: 600 },
  { id: 1050, w: 400, h: 600 },
  { id: 1060, w: 600, h: 750 },
  { id: 1062, w: 600, h: 400 },
  { id: 1074, w: 600, h: 900 },
  { id: 1080, w: 600, h: 500 },
  { id: 1084, w: 400, h: 700 },
  { id: 237, w: 600, h: 400 },
  { id: 240, w: 600, h: 800 },
  { id: 250, w: 600, h: 450 },
  { id: 266, w: 600, h: 700 },
  { id: 291, w: 600, h: 400 },
  { id: 306, w: 400, h: 620 },
  { id: 325, w: 600, h: 850 },
  { id: 338, w: 600, h: 500 },
  { id: 356, w: 600, h: 660 },
]

const page = ref(1)
const PAGE_SIZE = 8

const items = computed(() =>
  pool.slice(0, page.value * PAGE_SIZE).map((p) => ({
    key: p.id,
    src: `https://picsum.photos/id/${p.id}/${p.w}/${p.h}`,
    width: p.w,
    height: p.h,
  })),
)

const finished = computed(() => page.value * PAGE_SIZE >= pool.length)

const loadMore = () => {
  page.value += 1
}
</script>

<template>
  <div>
    <KWaterfall :items="items" :columns="3" :gap="12" lazy />
    <div class="footer">
      <span class="footer__count">已展示 {{ items.length }} / {{ pool.length }} 张</span>
      <KButton v-if="!finished" size="small" @click="loadMore">加载更多</KButton>
      <span v-else class="footer__done">没有更多了</span>
    </div>
  </div>
</template>

<style scoped>
.footer {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
}

.footer__count {
  font-size: 13px;
  color: var(--k-color-text-secondary);
}

.footer__done {
  font-size: 13px;
  color: var(--k-color-text-disabled);
}
</style>
