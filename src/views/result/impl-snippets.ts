/**
 * Result 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/result/index.tsx、index.scss 保持一致。
 */

/** ① 四段结构：每段都是「插槽优先、prop 兜底」 */
export const codeSlots = `/* 结构固定四段：icon → title → subTitle → extra，
   每段的取值顺序一致：同名插槽优先，其次 prop，都没有就不渲染 */
const renderTitle = () => {
  const content = slots.title ? slots.title() : props.title
  if (content == null) return null      // 空值直接不渲染，避免留白
  return <div class={e('title')}>{content}</div>
}

const renderSubTitle = () => {
  const content = slots['sub-title'] ? slots['sub-title']() : props.subTitle
  if (content == null) return null
  return <div class={e('subtitle')}>{content}</div>
}

/* 「插槽优先」是这类展示组件的通用约定：
   prop 负责 90% 的简单场景，插槽兜住富内容（带链接、带标签的副标题等） */`

/** ② 语义与图形分离：primary 与 info 同图标不同色 */
export const codeSemantic = `/* 语义 → 图标是一张表，颜色则走 class 修饰符（currentColor 继承） */
const ICON_MAP = {
  success: 'success-filling',
  warning: 'warning-filling',
  info: 'prompt-filling',
  error: 'error',
  primary: 'prompt-filling',   // 与 info 同一个图形，语义不同
  loading: 'prompt-filling',   // 占位，实际渲染走 KLoading 分支
}

/* 图标只吃 currentColor，所以换色只需换修饰符：
   .k-result__icon.is-success { color: var(--k-color-success) }
   这样新增一种语义色 = 加一个映射 + 一条颜色规则，不用改图形 */`

/** ③ 难点：loading 状态的定位陷阱（真踩过） */
export const codeLoadingTrap = `/* KLoading 的 local 模式是 position: absolute; inset: 0，
   它会去找「最近的定位祖先」铺满它。而图标的容器一开始没有 position，
   于是菊花就近找了外层容器 —— 表现为「整块区域被菊花盖住、还错位到别的项上」 */

/* 修法：给图标容器建立定位上下文，并给固定尺寸与它对齐 */
.k-result__icon {
  position: relative;        /* 关键：把 absolute 圈在 56×56 里 */
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;              /* 与语义图标的 56px 对齐，视觉才一致 */
}

/* 渲染侧只负责「换成菊花」，尺寸交给样式层：
   <KLoading local modelValue type="primary" size={40} background="transparent" /> */`

/** ④ 为什么 loading 不自己画菊花 */
export const codeReuse = `/* 自己写一个 spinner 只需要十几行 CSS，但代价是：
   - 旋转动画的节奏、颜色、尺寸会与 KLoading 不一致；
   - 业务想统一改「所有加载态」时，要改两处；
   - 无障碍（aria-busy 等）也要各写一遍。
   所以这里直接复用 KLoading，KResult 只提供「放菊花的位置」 */`
