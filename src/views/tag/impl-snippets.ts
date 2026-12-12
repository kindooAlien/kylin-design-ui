/**
 * Tag 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/tag/index.tsx 保持一致。
 */

/** ① 属性拆分：语义 / 强度 / 尺寸 三层正交 */
export const codeLayer = `/* 四组属性各管一件事，互不干扰：
 *   type        语义色（default / primary / success / info / warning / error）
 *   dark/plain  强度（默认浅底 -> dark 深底 -> plain 描边）
 *   size        尺寸（small / default / large）
 *   sizeNum     任意像素字号（覆盖 size）
 * 拆开的好处：6 种语义 × 3 种强度 × 3 种尺寸不需要 54 个枚举 */
props: {
  type: { type: String, default: 'default' },
  size: { type: String, default: 'default' },
  sizeNum: { type: Number, default: 0 },
  dark: { type: Boolean, default: false },
  plain: { type: Boolean, default: false },
}

/* sizeNum 优先于 size：业务常需要「字号跟父级一致」的精细控制，
   而枚举只能给三档 */`

/** ② 三种强度是怎么落的 */
export const codeIntensity = `/* 同一套语义色，通过不同的「取色位置」得到三种观感：
 *   默认：浅底 + 深字（背景取 *-light token，文字取语义色）
 *   dark：深底 + 白字（背景取语义色本身）
 *   plain：透明底 + 语义色描边 + 语义色文字
 * 所以样式层是「语义类 + 强度类」的组合，而不是给每种组合各写一条 */
.k-tag--warning            { background: var(--k-color-warning-light); color: var(--k-color-warning); }
.k-tag--warning.is-dark    { background: var(--k-color-warning);        color: #fff; }
.k-tag--warning.is-plain   { background: transparent; color: var(--k-color-warning);
                             border-color: var(--k-color-warning); }`

/** ③ 自定义颜色：三色分开传，不要一个 color 全包 */
export const codeColors = `/* 三个独立属性而不是一个 color 包打天下：
 *   color           文字色
 *   backgroundColor 背景色
 *   borderColor     边框色
 * 因为「只改背景不改文字」和「只改描边」都是常见需求，
 * 一个 color 属性无法表达，业务就只能写内联样式绕开组件 —— 那组件就白封装了 */
const style = {
  color: props.color,
  backgroundColor: props.backgroundColor,
  borderColor: props.borderColor,
  ...(props.sizeNum ? { fontSize: \`\${props.sizeNum}px\` } : {}),
}

/* 注意：自定义色不参与 dark/plain 的推导，属于"完全接管"，
   否则会出现「传了 background 又被 dark 覆盖」的猜测游戏 */`

/** ④ closable：关闭按钮必须阻断冒泡 */
export const codeClose = `/* 标签常被点击（比如点击筛选某类数据），而关闭按钮在标签内部 ——
   不 stopPropagation 的话，点 × 会同时触发「关闭」和「点击标签」两个动作 */
function onClose(e: MouseEvent) {
  e.stopPropagation()
  if (props.disabled) return      // 样式拦不住事件，disabled 要在 handler 里再拦一次
  emit('close', e)
}

/* 与 Alert 一样：组件不自己隐藏，只通知外部，
   由业务决定从数组里删除还是保留 */`
