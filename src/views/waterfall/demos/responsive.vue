<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import KWaterfall from '@/components/waterfall/index'

// 响应式列数：columns 传数组、breakpoints 传断点，容器宽度穿过断点就自动换列
const breakpoints = [0, 600, 900, 1200]
const columns = [1, 2, 3, 4]

const boxRef = ref<HTMLElement>()
const width = ref(0)
let observer: ResizeObserver | null = null

onMounted(() => {
  observer = new ResizeObserver(() => {
    width.value = Math.round(boxRef.value?.clientWidth ?? 0)
  })
  if (boxRef.value) observer.observe(boxRef.value)
})

onBeforeUnmount(() => observer?.disconnect())

const currentColumns = () => {
  let count = columns[0]
  breakpoints.forEach((bp, i) => {
    if (width.value >= bp) count = columns[i]
  })
  return count
}

const photos = [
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
]

const items = photos.map((p) => ({
  key: p.id,
  src: `https://picsum.photos/id/${p.id}/${p.w}/${p.h}`,
  width: p.w,
  height: p.h,
}))
</script>

<template>
  <div ref="boxRef">
    <p class="tip">
      容器宽度 {{ width }}px → 当前 {{ currentColumns() }} 列（断点 0 / 600 / 900 / 1200）
    </p>
    <KWaterfall :items="items" :columns="columns" :breakpoints="breakpoints" :gap="12" />
  </div>
</template>

<style scoped>
.tip {
  margin: 0 0 12px;
  font-size: 13px;
  color: var(--k-color-text-secondary);
}
</style>
