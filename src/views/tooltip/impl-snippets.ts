/**
 * Tooltip 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/tooltip/index.tsx、src/components/popper/index.tsx 保持一致，
 * 组件改动时请同步这里（部分片段为便于阅读做了精简，注释里会标出）。
 */

/** ① 可见性状态机：所有输入合成一个 shouldShow */
export const codeVisibility = `const shouldShow = computed(() => {
  if (props.disabled) return false                  // 1. 禁用最优先
  if (closed.value) return false                    // 2. 用户点过关闭按钮
  if (props.always) return anchorVisible.value      // 3. 常驻（锚点滚出视口时收起）
  if (props.trigger === 'hover') return isHovering.value
  if (props.trigger === 'click') return isClickVisible.value
  return props.visible                              // 4. manual：完全由外部控制
})

/**
 * hover 的 80ms 延迟：鼠标从触发器往面板移动时会短暂离开触发器，
 * 立刻隐藏会「闪一下」，所以延迟关闭而不是直接置 false。
 */
function onLeave() {
  clearHideTimer()
  hideTimer = setTimeout(() => {
    isHovering.value = false
  }, 80)
}

/**
 * 面板自己也要挂 enter / leave。
 * 没有这一步，hover 模式下鼠标移向面板的途中就会触发上门的 onLeave，
 * 80ms 后面板已经消失 —— closable 的 × 永远点不到。
 */
function onPanelEnter() {
  clearHideTimer()
  isHovering.value = true
}`

/** ② 定位核心：取 rect → 翻转 → 12 方向公式 → 边界夹取 */
export const codePosition = `const calcPosition = () => {
  const panel = panelRef.value
  if (!panel) return

  // 1. 触发元素的视口坐标（manual 模式直接用外部传入的 rect）
  const rect = props.anchorRect ?? resolveTrigger()?.getBoundingClientRect()
  if (!rect) return

  const pw = panel.offsetWidth
  const ph = panel.offsetHeight
  const vw = document.documentElement.clientWidth
  const vh = document.documentElement.clientHeight

  // 2. 自动翻转：当前方向放不下，就换到空间更大的对侧（两边都够则不翻，避免抖动）
  let placement = props.placement
  if (props.autoFlip) {
    const need = ph + props.gap + props.margin
    const space = { top: rect.top, bottom: vh - rect.bottom }
    if (placement.startsWith('bottom') && space.bottom < need && space.bottom < space.top) {
      placement = placement.replace('bottom', 'top')
    }
    // top ←→ bottom、left ←→ right 同理（完整实现见 popper 的 pickDirection）
  }

  // 3. 12 方向定位：以 top 系为例，另外三组同构
  let top = 0
  let left = 0
  if (placement === 'top') {
    top = rect.top - ph - props.gap
    left = rect.left + rect.width / 2 - pw / 2   // 居中：两个中心对齐
  } else if (placement === 'top-start') {
    top = rect.top - ph - props.gap
    left = rect.left                              // 左对齐
  } else if (placement === 'top-end') {
    top = rect.top - ph - props.gap
    left = rect.right - pw                        // 右对齐
  }

  // 4. 视口边界保护：把面板「夹」回可视区，而不是让它跑出屏幕
  if (left < props.margin) left = props.margin
  else if (left + pw > vw - props.margin) left = vw - props.margin - pw

  position.value = { top, left }
  positioned.value = true   // 标记已定位 → 取消 visibility: hidden
}`

/** ③ Teleport + fixed：为什么面板要"逃出"父级 */
export const codeTeleport = `<Teleport to="body" disabled={!props.teleported}>
  <Transition name="k-popper-zoom-fade" appear>
    {props.visible ? panel : null}
  </Transition>
</Teleport>

/* 面板本体：position: fixed（写在 .k-popper 里），坐标直接用视口坐标 */
const panelStyle = computed(() => ({
  top: \`\${position.value.top}px\`,
  left: \`\${position.value.left}px\`,
  zIndex: props.zIndex,
  /* 首帧还没算好位置时先不可见，避免面板从 (0,0) 闪一下再跳过去 */
  ...(positioned.value ? {} : { visibility: 'hidden' }),
}))`

/** ④ 生命周期：什么时候重算位置、事件为什么挂捕获阶段 */
export const codeLifecycle = `// 面板是 v-if 的：必须等它渲染出来才有宽高可量
watch(() => props.visible, (v) => {
  if (v) {
    positioned.value = false      // 先藏住
    nextTick(calcPosition)        // DOM 就绪后再量
  }
})

// 面板内容异步变化（图撑开、文案换行、子组件渲染完成）→ 位置要跟着变
observer = new MutationObserver(() => {
  if (props.visible) nextTick(calcPosition)
})
// 只在可见期间观察：Transition 的 onEnter 里 observe，onAfterLeave 里 disconnect

/**
 * click outside 用 pointerdown + 捕获阶段。
 * Dialog / Drawer 会在冒泡阶段 stopPropagation（防止误触遮罩），
 * 冒泡阶段监听会收不到这些弹层内部的事件，捕获阶段不受拦截。
 */
document.addEventListener('pointerdown', handlePointerDown, true)

/**
 * 滚动跟随：scroll 事件「不冒泡」，但会在 document 上「捕获」到，
 * 所以必须 capture: true，才能收到页面里任意滚动容器（不是 window）的滚动。
 */
document.addEventListener('scroll', handleViewportChange, { capture: true, passive: true })

// 滚动一帧内会触发很多次 → rAF 合并成一次重算，避免反复强制布局
const handleViewportChange = () => {
  if (!props.visible || viewportRaf) return
  viewportRaf = requestAnimationFrame(() => {
    viewportRaf = 0
    if (props.visible) calcPosition()
  })
}`

/** ⑤ 箭头偏移：只移动箭头，不移动面板 */
export const codeArrow = `if (props.arrow) {
  if (placement.includes('top') || placement.includes('bottom')) {
    // 箭头应该指向触发器中心：偏移量 = 触发器中心 - 面板中心
    let ax = rect.left + rect.width / 2 - (left + pw / 2)
    // 夹住，别让箭头跑出面板边缘（那里是圆角，箭头会露在缝里）
    ax = Math.max(-pw / 2 + props.arrowSize, Math.min(pw / 2 - props.arrowSize, ax))
    arrowOffsetX.value = ax
  }
}

/* 通过 CSS 变量交给样式层，箭头用 calc 跟着走 */
&--top &__arrow {
  left: calc(50% + var(--popper-arrow-offset-x, 0px) - var(--popper-arrow-size) / 2);
}`

/** ⑥ always / closable：本次新增的两个能力 */
export const codeAlwaysClosable = `/* ---------- always + 锚点可见性 ---------- */
// 常驻面板会跟着滚动走，但锚点滚出视口后它会被 clamp 在屏幕边缘「飘」着，
// 所以用 IntersectionObserver 观察锚点：不可见就把提示一起收起来
onMounted(() => {
  if (!props.always || typeof IntersectionObserver === 'undefined') return
  anchorObserver = new IntersectionObserver((entries) => {
    anchorVisible.value = entries.some((entry) => entry.isIntersecting)
  })
  anchorObserver.observe(rootRef.value)
})

/* ---------- closable：关闭 + 按触发方式重置 ---------- */
function close() {
  closed.value = true                       // 本次展示周期内隐藏
  emit('close')
  if (props.trigger === 'click' || props.trigger === 'manual') {
    isClickVisible.value = false
    emit('update:visible', false)
  }
}

// 什么时候允许再次展示：
//  hover  → onEnter 时重置（移出再移入是一轮新的展示周期）
//  click  → 下一次点击直接「重新打开」，而不是又 toggle 成关
//  manual → 外部把 visible 重新置 true 时重置
//  always → 保持关闭，直到 open() 或 always 重新置 true
onClick() {
  const next = closed.value ? true : !isClickVisible.value
  closed.value = false
  isClickVisible.value = next
}`

/** ⑦ 动画：transform-origin 跟着方向走 */
export const codeTransition = `// 缩放淡入，但"从哪个点缩放"要跟着方位变，看起来才是从触发器长出来的
const originStyle = computed(() => {
  const p = effectivePlacement.value
  if (p.startsWith('bottom')) return { '--popper-origin': 'top center' }
  if (p.startsWith('top')) return { '--popper-origin': 'bottom center' }
  if (p.startsWith('left')) return { '--popper-origin': 'right center' }
  if (p.startsWith('right')) return { '--popper-origin': 'left center' }
})

.k-popper-zoom-fade-enter-from {
  opacity: 0;
  transform: scale(0.92);
  transform-origin: var(--popper-origin, center);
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
