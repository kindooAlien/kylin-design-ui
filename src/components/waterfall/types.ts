/** 瀑布流数据项 */
export interface WaterfallItem {
  /** 唯一标识，缺省时用数组下标 */
  key?: string | number
  /** 图片地址 */
  src?: string
  /** 图片原始宽度，与 height 同时提供时浏览器会提前按比例留白（不抖动） */
  width?: number
  /** 图片原始高度 */
  height?: number
  /** 图片描述（同时作为 img 的 alt） */
  alt?: string
  /** 默认卡片里图片下方的标题，传了才渲染 */
  title?: string
  /** 业务自定义字段，会被原样透传给 #item 插槽 */
  [key: string]: unknown
}

/** 单个条目在瀑布流里的最终位置（相对容器左上角，单位 px） */
export interface WaterfallPosition {
  /** 列内横向偏移 */
  x: number
  /** 纵向偏移 */
  y: number
  /** 列宽 */
  width: number
  /** 实测高度 */
  height: number
}
