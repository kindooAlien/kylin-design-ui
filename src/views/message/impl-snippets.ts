/**
 * Message 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/message/useMessage.ts、index.tsx 保持一致。
 */

/** ① 命令式 API：模块级单例队列 */
export const codeQueue = `/* 队列存在模块顶层：任何地方 import 到的都是同一个实例，不需要 provide / inject */
const messages = ref<MessageItem[]>([])
let seq = 0
const MAX = 5

export const message = {
  success: (content, options) => open('success', content, options),
  error: (content, options) => open('error', content, options),
  // warning / info / loading 同理
}

function open(type, content, options) {
  const id = ++seq
  messages.value.push({ id, type, content, duration: DEFAULT_DURATION, ...options })
  /* 超过上限移除最早那条，同样走 dismiss（保证 onClose 与计时器都被处理） */
  if (messages.value.length > MAX) dismiss(messages.value[0].id)
  startTimer(id)
  return () => dismiss(id)      // 返回值可以编程关闭
}

/**
 * 为什么是「队列 + 一个常驻渲染组件」，而不是每次 createVNode 挂个新实例？
 * 1. DOM 与动画统一，不会每个 toast 各挂一个根节点；
 * 2. 超限淘汰、批量关闭、全局配置都只操作数组；
 * 3. 逐实例挂载要自己管容器创建、卸载与内存。
 */`

/** ② 定时器：每条独立计时，关闭必须清理 */
export const codeTimer = `const timers = new Map<number, ReturnType<typeof setTimeout>>()

function startTimer(id: number) {
  const item = messages.value.find((n) => n.id === id)
  if (!item || item.duration <= 0) return   // duration: 0 表示不自动关闭
  clearTimer(id)                            // 先清旧的，避免重复计时
  timers.set(id, setTimeout(() => dismiss(id), item.duration))
}

function clearTimer(id: number) {
  const t = timers.get(id)
  if (t) {
    clearTimeout(t)
    timers.delete(id)                       // 只 clear 不 delete，Map 会越积越大
  }
}

function dismiss(id: number) {
  const idx = messages.value.findIndex((n) => n.id === id)
  if (idx < 0) return                       // 已被移除过（幂等）
  const item = messages.value[idx]
  messages.value.splice(idx, 1)
  clearTimer(id)
  item.onClose?.()                          // 手动 / 自动 / 超限移除 都走这里
}`

/** ③ 渲染侧：只负责把队列画出来 */
export const codeRender = `<Teleport to="body">
  <TransitionGroup name="k-message-fade" tag="div" class="k-message">
    {messages.value.map((item) => (
      <div key={item.id} class={[e('item'), m(item.type)]}>
        {/* content 支持纯文本或 VNode：VNode 直接渲染，无需特殊处理 */}
        <span class={e('content')}>{item.content}</span>
        {item.closable && <KIcon name="close-bold" onClick={() => dismiss(item.id)} />}
      </div>
    ))}
  </TransitionGroup>
</Teleport>

/* TransitionGroup + key：新增/删除/剩余项重排（FLIP）全自动，不用手写动画 */`

/** ④ 三条关闭路径收敛到同一个 dismiss */
export const codeDismiss = `/* 1. 自动关闭：setTimeout(duration) → dismiss */
/* 2. 手动关闭：关闭按钮 onClick → dismiss */
/* 3. 超限淘汰：push 后 length > MAX → dismiss(最早那条) */

/* 三条路径都走同一个 dismiss，于是：
   - onClose 只会触发一次（findIndex < 0 直接 return，天然幂等）
   - 定时器一定被清掉，不会「已关闭的消息又弹一次回调」
   - 业务不用关心这条是怎么消失的，只在 onClose 里收尾 */`
