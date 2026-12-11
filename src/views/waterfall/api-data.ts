import type { ApiPropRow, ApiEventRow, ApiSlotRow } from '@/components/api-table/types'

export const apiProps: ApiPropRow[] = [
  {
    name: 'items',
    type: 'WaterfallItem[]',
    default: '[]',
    required: true,
    desc: '数据源，元素字段见下方 items[].xxx。',
  },
  {
    name: 'columns',
    type: 'number | number[]',
    default: '3',
    required: false,
    desc: '列数。传数字为固定列数；传数组（如 [1,2,3,4]）则配合 breakpoints 做响应式列数。',
  },
  {
    name: 'breakpoints',
    type: 'number[]',
    default: '[0, 768, 1200]',
    required: false,
    desc: '列数切换的容器宽度断点（px，升序），与 columns 数组一一对应。',
  },
  {
    name: 'gap',
    type: 'number | [number, number]',
    default: '16',
    required: false,
    desc: '间距。数字表示横纵一致；数组为 [横向, 纵向]。',
  },
  {
    name: 'lazy',
    type: 'boolean',
    default: 'true',
    required: false,
    desc: '默认卡片里的 KImage 是否懒加载（IntersectionObserver，进入视口才请求）。',
  },
  {
    name: 'duration',
    type: 'number',
    default: '300',
    required: false,
    desc: '位置变化的过渡时长（ms），0 表示关闭动画。',
  },
  {
    name: 'estimate-ratio',
    type: 'number',
    default: '0.75',
    required: false,
    desc: '数据项没给宽高时的预估宽高比（宽 / 高），只用于首屏占位。',
  },
  {
    name: 'items[].key',
    type: 'string | number',
    default: '下标',
    required: false,
    desc: '唯一标识，用于列表 diff。',
  },
  {
    name: 'items[].src',
    type: 'string',
    default: "''",
    required: false,
    desc: '图片地址。',
  },
  {
    name: 'items[].width / height',
    type: 'number',
    default: 'undefined',
    required: false,
    desc: '图片原始宽高。用于算出比值传给 KImage 的 ratio，让卡片在图片加载前就按比例占位；不传会多一次位置纠正。',
  },
  {
    name: 'items[].alt',
    type: 'string',
    default: "''",
    required: false,
    desc: '图片描述，同时作为 img 的 alt。',
  },
  {
    name: 'items[].title',
    type: 'string',
    default: "''",
    required: false,
    desc: '默认卡片里图片下方的标题，传了才渲染。',
  },
]

export const apiEmits: ApiEventRow[] = [
  { name: 'item-click', desc: '点击卡片时触发，参数为 (item, index)。' },
]

export const apiSlots: ApiSlotRow[] = [
  {
    name: 'item',
    desc: '自定义卡片内容，作用域参数 { item, index }。用了之后卡片高度完全由你的内容决定，组件按实测高度排布。',
  },
]
