/**
 * Card 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/card/index.tsx 保持一致。
 */

/** ① 三段式结构：有没有 header/footer 决定渲染哪些段 */
export const codeStructure = `/* 卡片只有三段：header / body / footer。
   header 与 footer 都是「可选的」，所以先算存在性，再决定是否渲染 ——
   否则会出现空的高度、多余的边框线 */
const hasHeader = !!props.header || !!slots.header
const hasFooter = !!props.footer || !!slots.footer

<div class={[b(), m('shadow-' + props.shadow)]}>
  {hasHeader && <div class={e('header')}>{slots.header?.() ?? props.header}</div>}
  <div class={e('body')} style={props.bodyStyle}>{slots.default?.()}</div>
  {hasFooter && <div class={e('footer')}>{slots.footer?.() ?? props.footer}</div>}
</div>

/* 注意 header 的判定要「slot 优先、prop 兜底」：
   槽函数存在但返回空节点（v-if 全 false）时，仍会渲染一条空 header，
   这种边界通常由业务自己避免，组件不做额外探测（探测成本高于收益） */`

/** ② shadow 三档：用修饰符而不是内联样式 */
export const codeShadow = `/* shadow 只有三档语义：always 常显 / hover 悬停显 / never 不显。
   做成修饰符（is-shadow-hover 之类）而不是内联 box-shadow，
   好处是：主题换肤时可以整体调整投影强度，业务不用改代码 */
.k-card.is-shadow-always { box-shadow: var(--k-shadow-subtle); }
.k-card.is-shadow-hover:hover { box-shadow: var(--k-shadow-subtle); }
.k-card.is-shadow-never { box-shadow: none; }

/* 把 box-shadow 交给 token，暗色模式下投影需要更弱（否则像发光的边），
   内联死值就做不到这种适配 */`

/** ③ bodyStyle：只开放 body 的内联样式 */
export const codeBodyStyle = `/* 只给 body 开放内联样式（bodyStyle），而不是整个卡片的 style：
   卡片的外框、圆角、边框属于设计规范，不该被业务随手改；
   而 body 的内边距/背景是"内容区"的事，业务经常需要调整 */
<div class={e('body')} style={props.bodyStyle}>{slots.default?.()}</div>

/* 需要整体改样式时，业务仍然可以给 <KCard class="my-card"> 加类名覆盖，
   这比开放任意内联样式更可控（也更容易被 code review 看到） */`
