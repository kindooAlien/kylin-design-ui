/**
 * Badge 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/badge/index.tsx 保持一致。
 */

/** ① 可见性：三种形态各自的判定条件 */
export const codeVisible = `/* 徽标是否可见的判定，按形态分三条路 —— 混在一起写必然出错 */
const isVisible = computed(() => {
  if (props.status) return true                    // 状态点：恒显
  if (props.dot) {
    /* 红点：没传 count 恒显；传了就看是否 > 0（showZero 强制显示） */
    return props.count === undefined || props.count > 0 || props.showZero
  }
  /* 数字：0 默认隐藏，否则总是显示（包括超过 overflowCount） */
  return props.count > 0 || props.showZero
})

/* 为什么 0 要默认隐藏？
   未读消息 0 条时还挂个"0"角标是最常见的视觉噪音，
   而 showZero 给了需要明确表达"确实是 0"的场景一个开关 */`

/** ② 溢出截断：显示 99+ 而不是真实数字 */
export const codeOverflow = `/* 超长数字会把角标撑得很宽、盖住内容，所以要封顶 */
const displayCount = computed(() =>
  props.count > props.overflowCount
    ? \`\${props.overflowCount}+\`     // 99+ / 999+
    : String(props.count)
)

/* overflowCount 默认 99，可配置；这是纯展示层的截断，
   props.count 本身不截断 —— 业务拿到的仍是真实数值 */

/* 细节：判断用 > 而不是 >=，
   即 overflowCount=99 时 99 显示 "99"、100 才显示 "99+" */`

/** ③ 独立使用 vs 包裹内容 */
export const codeStandalone = `/* 两种用法：包在内容外面（相对定位 + 绝对定位角标），
   或者单独使用（没有内容时只渲染徽标本身） */
const hasContent = computed(() => (slots.default?.() ?? []).length > 0)

/* 有内容：容器 position: relative，角标 position: absolute 贴右上
   无内容：不加定位，徽标按正常流排版 */

/* 不做这个判断的后果：单独用的时候角标会绝对定位到"最近的非 static 祖先"，
   可能跑到页面角落去 —— 这是绝对定位最常见的坑 */`

/** ④ status 与 count 的语义差别 */
export const codeStatus = `/* status 是"状态点 + 文字"（如"运行中"），与 count（数字角标）是两套语义，
   所以 isStatus 要单独判断，样式也不共用 */
if (props.status) {
  return (
    <span class={[e('status'), m(props.status)]}>
      <i class={e('status-dot')} />        {/* processing 带扩散光环动画 */}
      {props.text && <span class={e('status-text')}>{props.text}</span>}
    </span>
  )
}

/* processing 的光环是 ::after + scale + opacity 的无限动画，
   走 transform 而非改宽高，避免每帧触发重排 */`
