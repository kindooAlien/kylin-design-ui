/**
 * MessageBox 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/message-box/useMessageBox.ts 保持一致。
 */

/** ① 动态实例：createApp + 挂到 body */
export const codeMount = `function show(options, base) {
  return new Promise((resolve, reject) => {
    /* 单实例：新调用先关掉上一个（旧的那个会 reject('close')） */
    if (activeClose) activeClose()

    const container = document.createElement('div')
    document.body.appendChild(container)

    const app = createApp({
      setup() {
        const visible = ref(true)
        return () => h(KMessageBox, { modelValue: visible.value, ...transform(options) })
      },
    })
    app.mount(container)
  })
}

/**
 * 为什么这里用「每次 createApp」，而 Message 用「队列 + 常驻组件」？
 * - Message 是通知：可以并存多条、位置固定、无需返回值；
 * - MessageBox 是模态交互：同一时刻只该有一个、需要 Promise 结果、
 *   还要跟随每个实例的 options（标题/按钮文案/输入框类型）。
 * 用独立实例最直接：状态、动画、卸载都是局部的。
 */`

/** ② Promise 语义：确认 / 取消 / 关闭三态 */
export const codePromise = `/**
 * 三种结果对应三种交互动因，必须区分开 —— 业务常常需要
 * 「点了取消」和「点右上角关掉」做不同处理：
 *
 *   确定          → resolve({ action: 'confirm', value })   // prompt 带出输入值
 *   取消按钮      → reject('cancel')
 *   关闭 / ESC / 遮罩 → reject('close')
 */
const settle = (action, value) => {
  if (action === 'confirm') resolve({ action, value })
  else reject(action)          // 'cancel' | 'close'
  visible.value = false
}`

/** ③ 幂等：多条路径只结算一次 */
export const codeSettled = `let settled = false

const settle = (action, value) => {
  /* 点确定之后遮罩的点击、ESC、close() 都可能再来一次，
     没有这个标志就会出现「resolve 之后又 reject」——
     Promise 只认第一次，但 unmount 会被执行两次 */
  if (settled) return
  settled = true
  activeClose = null
  ...
}

/* 单实例的关闭句柄：messageBox.close() 与「新弹框替换旧弹框」都走它 */
activeClose = () => settle('close')`

/** ④ 卸载时机：等离场动画结束 */
export const codeUnmount = `h(KMessageBox, {
  modelValue: visible.value,
  /* closed 是「离场动画播完」的事件，而不是「开始关闭」 */
  onClosed: () => {
    app.unmount()
    container.remove()          // 不 remove 会留下空 div
  },
})

/* 常见 bug：visible=false 之后立刻 unmount，
   弹框的过渡动画会被直接吃掉（用户看到「闪一下消失」） */`

/** ⑤ prompt 的实时校验 */
export const codeValidator = `/* inputValidator 的返回值语义：
 *   true / undefined  → 合法
 *   string            → 不合法，字符串就是错误文案，同时禁用「确定」按钮
 * 这样业务不用自己维护错误状态，只描述规则 */
const valid = props.inputValidator ? props.inputValidator(inputValue.value) : true
const errorText = typeof valid === 'string' ? valid : ''
const confirmDisabled = !!errorText
`
