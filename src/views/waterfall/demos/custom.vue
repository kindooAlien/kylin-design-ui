<script setup lang="ts">
import KWaterfall from '@/components/waterfall/index'
import KImage from '@/components/image/index'
import KTag from '@/components/tag/index'
import { message } from '@/components/message/useMessage'

// 自定义插槽：卡片结构完全自己定，组件测量的是渲染后的真实高度，
// 所以「图片 + 标题 + 多行描述 + 标签」这种高度不固定的卡片也能正确排布。
const items = [
  {
    key: 1,
    src: 'https://picsum.photos/id/1015/600/400',
    width: 600,
    height: 400,
    title: '川西的清晨',
    desc: '海拔 4000 米的垭口，云海刚好漫过山脊，光线在十分钟内换了好几种颜色。',
    tags: ['风光', '川西'],
  },
  {
    key: 2,
    src: 'https://picsum.photos/id/1016/600/800',
    width: 600,
    height: 800,
    title: '峡谷',
    desc: '竖构图更适合表现纵深。',
    tags: ['风光'],
  },
  {
    key: 3,
    src: 'https://picsum.photos/id/1039/600/900',
    width: 600,
    height: 900,
    title: '瀑布',
    desc: '长曝光下的水流会变成丝绸质感，代价是要带上三脚架和 ND 滤镜。',
    tags: ['长曝光', '水景'],
  },
  {
    key: 4,
    src: 'https://picsum.photos/id/1043/600/600',
    width: 600,
    height: 600,
    title: '方构图',
    desc: '正方形裁切。',
    tags: ['构图'],
  },
  {
    key: 5,
    src: 'https://picsum.photos/id/1060/600/750',
    width: 600,
    height: 750,
    title: '雾中的树',
    desc: '大雾天是最容易出片的天气，因为天然把背景都虚化掉了。',
    tags: ['雾', '树木'],
  },
  {
    key: 6,
    src: 'https://picsum.photos/id/1084/400/700',
    width: 400,
    height: 700,
    title: '海边',
    desc: '竖幅。',
    tags: ['海'],
  },
]

const onItemClick = (item: Record<string, unknown>) => {
  message.info(`点击了「${String(item.title)}」`)
}
</script>

<template>
  <KWaterfall :items="items" :columns="[2, 3, 4]" :breakpoints="[0, 700, 1100]" :gap="[16, 16]" @item-click="onItemClick">
    <template #item="{ item }">
      <KImage
        class="card-img"
        :src="String(item.src)"
        width="100%"
        :ratio="Number(item.width) / Number(item.height)"
        lazy
        :alt="String(item.title)"
      />
      <div class="card-body">
        <h4 class="card-title">{{ item.title }}</h4>
        <p class="card-desc">{{ item.desc }}</p>
        <div class="card-tags">
          <KTag v-for="tag in (item.tags as string[])" :key="tag" size="small" type="primary" plain>{{ tag }}</KTag>
        </div>
      </div>
    </template>
  </KWaterfall>
</template>

<style scoped>
.card-img {
  display: block;
  width: 100%;
}

.card-body {
  padding: 10px 12px 12px;
}

.card-title {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 600;
  color: var(--k-color-text);
}

.card-desc {
  margin: 0 0 8px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--k-color-text-secondary);
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
</style>
