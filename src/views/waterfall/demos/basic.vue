<script setup lang="ts">
import KWaterfall from '@/components/waterfall/index'

// 不同比例的图片：同时给 width / height，浏览器会按原始比例提前留白，
// 图片没下载完时卡片高度也是对的，不会出现「先塌陷、加载完再跳」。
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
  { id: 1084, w: 400, h: 700 },
  { id: 237, w: 600, h: 400 },
]

const items = photos.map((p) => ({
  key: p.id,
  src: `https://picsum.photos/id/${p.id}/${p.w}/${p.h}`,
  width: p.w,
  height: p.h,
  alt: `示例图片 ${p.id}`,
}))
</script>

<template>
  <KWaterfall :items="items" :columns="3" :gap="16" />
</template>
