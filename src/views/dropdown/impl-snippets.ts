/**
 * Dropdown 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/dropdown/index.tsx 保持一致。
 */

/** ① 定位完全交给 KPopper，Dropdown 只管「开关与触发」 */
export const codePopper = `/* 不自己算坐标：把 placement / teleported / zIndex / triggerRef 全交给 KPopper */
const popperProps = computed(() => ({
  visible: open.value,
  placement: props.placement,
  triggerRef: rootRef,          // 普通模式：以触发元素为锚点
  anchorRect: props.anchorRect, // contextmenu：以鼠标位置为锚点
  teleported: props.teleported,
}))

/* 这样 Dropdown 只需要关心「什么时候开、什么时候关」，
   12 方向、翻转、边界夹取、滚动重定位都是 Popper 的既有能力 */`

/** ② hover 触发的两个痛点：延迟关闭 + 面板侧保活 */
export const codeHover = `/* HOVER_CLOSE_DELAY：鼠标从 trigger 移到面板要经过一段"空白"，
   立刻关闭会导致「手还没到面板就没了」 */
const HOVER_CLOSE_DELAY = 100
let closeTimer: ReturnType<typeof setTimeout> | null = null

function onTriggerEnter() {
  if (props.trigger !== 'hover' || props.disabled) return
  if (closeTimer) { clearTimeout(closeTimer); closeTimer = null }  // 取消待执行的关闭
  setOpen(true)
}

function onTriggerLeave() {
  if (props.trigger !== 'hover') return
  closeTimer = setTimeout(() => setOpen(false), HOVER_CLOSE_DELAY)
}

/* 关键：面板自己也要挂 enter/leave —— 否则鼠标刚移进面板就被上面的定时器关掉，
   表现为「下拉菜单根本点不到里面的项」 */`

/** ③ contextmenu：锚点不是元素，而是鼠标坐标 */
export const codeContextMenu = `function onContextMenu(e: MouseEvent) {
  if (props.trigger !== 'contextmenu' || props.disabled) return
  e.preventDefault()          // 屏蔽浏览器原生右键菜单

  /* 关键差异：右键菜单要出现在"鼠标所在位置"，而不是触发元素的某个方向。
     所以这里构造一个「零尺寸的 rect」交给 Popper 当锚点 */
  anchorRect.value = { left: e.clientX, top: e.clientY, width: 0, height: 0, right: e.clientX, bottom: e.clientY }
  setOpen(true)
}

/* 不做 preventDefault 的话，浏览器原生菜单会盖在这上面，
   用户看到的是两层菜单叠在一起 */`

/** ④ 三种触发互斥：判断分散在各 handler 里 */
export const codeTrigger = `/* 没有把触发方式做成"策略对象"，而是每个 handler 自己判一次 trigger ——
   简单直接，但要注意每个入口都要判，漏一个就会出现
   「设了 click，悬浮却也能打开」这类串味 */
onClick={() => { if (props.trigger === 'click' && !props.disabled) setOpen(!open.value) }}
onMouseenter={onTriggerEnter}   // 内部判 trigger === 'hover'
onContextmenu={onContextMenu}   // 内部判 trigger === 'contextmenu'

/* disabled 也要在每个入口拦：只加样式拦不住事件 */`

/** ⑤ 关闭路径：每一条都要清定时器 */
export const codeClose = `/* 关闭有三条路径：选完菜单项 / 点外部 / 鼠标移出。
   每条都必须清掉 hover 的 closeTimer，否则会出现
   「已经选了项关闭了，100ms 后又被定时器 setOpen(false) 撞一次」——
   虽然结果一样，但如果有动画或副作用就会重复触发 */
function setOpen(v: boolean) {
  if (v === open.value) return
  open.value = v
  if (!v && closeTimer) { clearTimeout(closeTimer); closeTimer = null }
  emit('visible-change', v)
}`

/** 边界反转（flip）：判断依据与算法 —— 与 src/components/popper/index.tsx 一致 */
export const codeFlip = `/* 1. 先量出四个方向各自还能放多少 */
const space = {
  top: rect.top,                // 触发器上方到视口顶
  bottom: vh - rect.bottom,     // 触发器下方到视口底
  left: rect.left,
  right: vw - rect.right,
}

/* 2. 面板要占多少：面板尺寸 + 与触发器的间距 + 安全边距 */
const need = ph + gap + margin

/* 3. 三个分支的决策（flip 的核心） */
const pickDirection = (a, b) => {
  if (!placement.startsWith(a) && !placement.startsWith(b)) return
  const current  = placement.startsWith(a) ? a : b
  const opposite = current === a ? b : a
  const curSpace = space[current]
  const oppSpace = space[opposite]

  if (curSpace < need && oppSpace >= need) {
    // 分支 1：当前不够、对侧够 → 翻
    placement = placement.replace(current, opposite)
  } else if (curSpace < need && oppSpace > curSpace) {
    // 分支 2：两边都不够，但对侧更宽敞 → 翻到更宽敞的一侧
    placement = placement.replace(current, opposite)
  }
  // 分支 3：两边都够 → 保持不动（防抖关键）
}

pickDirection('bottom', 'top')
pickDirection('left', 'right')

/* 4. 翻转只改方向，不改对齐变体：
   bottom-start 翻成 top-start 而不是 top，否则面板会横向跳位 */`

/** 翻转之后仍可能放不下：靠边界夹取兜底 */
export const codeClamp = `/* flip 解决「方向」，clamp 解决「位置」，两者必须配合：
   只翻转不夹取，极窄屏下面板依然溢出视口 */
if (left < margin) left = margin
else if (left + pw > vw - margin) left = vw - margin - pw

/* 夹取会让面板偏离触发器中心，此时箭头要单独偏移补偿，
   保证「箭头仍然指着触发器」 */`
