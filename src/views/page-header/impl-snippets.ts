/** PageHeader 实现原理片段 */

/** ① 返回：默认值 + 事件，不自己操作路由 */
export const codeBack = `/* 组件只 emit('back')，不自己 router.back()：
   有些场景需要「返回首页」而不是「返回上一页」，控制权交给业务 */
<button onClick={() => emit('back')}>
  {props.icon !== '' && <KIcon name={props.icon} />}
  {props.title}
</button>

/* title 默认值是"返回"，icon 默认 direction-left；
   传 icon="" 可以隐藏图标，只留文字 —— 用空串表示"不要"，比再加一个 showIcon 干净 */`

/** ② 三段布局：返回区 / 主内容 / 操作区 */
export const codeSlots = `/* 布局是「左返回 + 中间内容 + 右操作」三段：
   content 是简单文案的快捷入口，复杂内容走 #content 插槽，
   右侧操作固定走 #extra —— 这样业务不用自己拼 flex */
<div class={e('inner')}>
  <div class={e('back')}>…</div>
  <div class={e('content')}>{slots.content?.() ?? props.content}</div>
  {slots.extra && <div class={e('extra')}>{slots.extra()}</div>}
</div>

/* 中间段必须 flex: 1 并允许收缩（min-width: 0），
   否则长标题会把右侧操作挤出容器 —— 这是 flex 布局的经典坑 */`
