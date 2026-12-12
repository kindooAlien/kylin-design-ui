/** Notice 实现原理片段 */

export const codeQueue = `/* 与 Message 同构：模块级队列 + 常驻渲染组件；
   区别是 Notice 有位置（四角）与更丰富的结构（标题 + 描述 + 自定义内容） */
const MAX = 5
const notices = ref<NoticeItem[]>([])
const timers = new Map<number, ReturnType<typeof setTimeout>>()

/* 超限时移除最早的一条（FIFO），并回收它的计时器 */
while (notices.value.length > MAX) dismiss(notices.value[0].id)`

export const codeTimer = `function startTimer(id: number) {
  const item = notices.value.find((n) => n.id === id)
  if (!item || item.duration <= 0) return   // duration: 0 → 常驻不自动关
  clearTimer(id)
  timers.set(id, setTimeout(() => dismiss(id), item.duration))
}

function dismiss(id: number) {
  const i = notices.value.findIndex((n) => n.id === id)
  if (i < 0) return              // 幂等：可能已被 FIFO 淘汰
  const item = notices.value[i]
  notices.value.splice(i, 1)
  clearTimer(id)                 // 必须 delete，否则 Map 越积越大
  item.onClose?.()
}`

export const codePosition = `/* 每条通知的 position 决定它进哪个堆叠容器：
   topLeft / topRight / bottomLeft / bottomRight
   渲染时按 position 分组，各自一个 TransitionGroup */
const byPosition = computed(() => groupBy(notices.value, (n) => n.position))

/* 分组渲染而不是一个大列表：
   四个角分别做独立堆叠，动画互不干扰，靠边距与层级自然堆叠 */`
