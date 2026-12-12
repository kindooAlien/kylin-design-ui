/**
 * InfoPopover 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/info-popover/index.tsx 保持一致。
 */

/** ① 定位层完全委托 KPopper */
export const codeDelegate = `/* 组件自己不碰坐标：position / Teleport / click outside / 视口保护
   全部交给 KPopper，它只负责「什么时候开」和「面板里放什么」 */
<KPopper
  visible={open.value}
  placement={popperPlacement.value}
  triggerRef={rootRef}
  teleported
>
  <div class={b()}>{slots.content?.() ?? props.content}</div>
</KPopper>

/* 这样 popper 的翻转、夹取、滚动重定位、rAF 合并都自动获得，
   不需要在 popover 里重复实现一遍（重复实现 = 两套行为不一致） */`

/** ② 把「对齐感」翻译成 placement */
export const codePlacement = `/* 业务理解的是「贴着左边/中间/右边」，而 Popper 需要的是
   bottom-start / bottom / bottom-end 这类方位词，
   中间做一层映射，避免把 Popper 的术语泄漏到业务 API 里 */
const popperPlacement = computed<PopperPlacement>(() => {
  if (props.placement === 'left') return 'bottom-start'
  if (props.placement === 'right') return 'bottom-end'
  return 'bottom'
})

/* 这层映射的意义：业务只关心「对齐方式」，
   将来换定位库（或 Popper 的术语变了）也只需要改这里 */`

/** ③ hover 触发：延迟关闭 + 面板保活 */
export const codeHover = `/* 与 Dropdown / Tooltip 同款问题：鼠标从触发器移到面板要跨过空隙，
   立即关闭就够不到面板里的内容（比如面板里的链接） */
function onLeave() {
  if (props.trigger !== 'hover') return
  closeTimer = setTimeout(() => { open.value = false }, 100)
}

/* 面板自身还要挂 enter/leave：进入面板取消定时器、离开重新计时，
   否则 popover 里的内容永远点不到 */`
