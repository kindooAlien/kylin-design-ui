/**
 * Alert 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/alert/index.tsx 保持一致。
 */

/** ① 语义与视觉分离：type 管语义，effect 管强度 */
export const codeTypeEffect = `/* 两个正交维度，不要合成一个枚举：
 *   type   语义：primary / info / warning / success / error
 *   effect 呈现：light（浅底）/ plain（描边）/ dark（深底）/ custom（完全自定义）
 *
 * 拆开的好处是 5 × 4 的组合不需要 20 个枚举值，
 * 并且新增一种语义色时不需要再为四种呈现各写一遍样式 */
props: {
  type: { type: String as PropType<AlertType>, default: 'primary' },
  effect: { type: String as PropType<AlertEffect>, default: 'light' },
}

/* 样式层用「语义 token + 呈现类」两层组合：
   .k-alert--warning（决定色相）+ .k-alert--effect-plain（决定怎么用这个色相） */`

/** ② 语义到图标：映射表而不是 if 分支 */
export const codeIconMap = `/* 图标名只跟 type 有关，与 effect/size 无关 —— 所以是一张静态表 */
const TYPE_ICON: Record<AlertType, string> = {
  primary: 'info-filling',
  info: 'info-filling',
  warning: 'warning-filling',
  success: 'success-filling',
  error: 'error-filling',
}

/* 业务可以用 icon 属性整体覆盖（比如换成 check-item-filling），
   此时保留 type 的配色、只换图形 —— 语义和表现仍然分离 */`

/** ③ closable：只通知，不自己消失 */
export const codeClosable = `/* 组件不维护"我是否可见"，点关闭只 emit，由业务决定移除还是保留：
   v-if / v-show / 从数组里删掉，三种控制方式都能用 */
function onClose() {
  emit('close')
}

/* 为什么不内置一个内部 visible？
   内置后组件会"自己消失"，业务无法实现"关闭前二次确认"或
   "关闭后仍保留占位/可恢复"这类需求，控制权应当留在外部 */`

/** ④ 布局：icon / 内容 / action 三段 flex */
export const codeLayout = `/* 主体是三段式 flex：图标（可选）→ 内容（flex: 1 撑开）→ 操作区（可选）
   内容必须 flex: 1，否则多行文案会把 action 挤到奇怪的位置 */
<div class={[b(), m(props.type), m('effect-' + props.effect), props.center && m('center')]}>
  {props.showIcon && <KIcon name={iconName} class={e('icon')} />}
  <div class={e('content')}>{slots.default?.()}</div>
  {slots.action && <div class={e('action')}>{slots.action()}</div>}
  {props.closable && <KIcon name="close-bold" class={e('close')} onClick={onClose} />}
</div>

/* center 只是把 align-items 改成 center、text-align 居中，
   不影响三段结构 —— 所以它是个展示修饰符，不该引入新的 DOM 层级 */`
