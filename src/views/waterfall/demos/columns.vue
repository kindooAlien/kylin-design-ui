<script setup lang="ts">
import { ref } from 'vue'
import KWaterfall from '@/components/waterfall/index'
import KRadioGroup from '@/components/radio/group'
import KRadio from '@/components/radio/index'

const columns = ref(3)

const photos = [
  { id: 1015, w: 600, h: 400 },
  { id: 1016, w: 600, h: 800 },
  { id: 1018, w: 600, h: 450 },
  { id: 1039, w: 600, h: 900 },
  { id: 1043, w: 600, h: 600 },
  { id: 1050, w: 400, h: 600 },
  { id: 1060, w: 600, h: 750 },
  { id: 1062, w: 600, h: 400 },
]

const items = photos.map((p) => ({
  key: p.id,
  src: `https://picsum.photos/id/${p.id}/${p.w}/${p.h}`,
  width: p.w,
  height: p.h,
}))
</script>

<template>
  <div>
    <KRadioGroup v-model="columns">
      <KRadio :value="1">1 列</KRadio>
      <KRadio :value="2">2 列</KRadio>
      <KRadio :value="3">3 列</KRadio>
      <KRadio :value="4">4 列</KRadio>
    </KRadioGroup>

    <div class="columns-demo">
      <KWaterfall :items="items" :columns="columns" :gap="[12, 12]" />
    </div>
  </div>
</template>

<style scoped>
.columns-demo {
  margin-top: 16px;
}
</style>
