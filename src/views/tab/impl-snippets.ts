/**
 * Tab 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/tab/index.tsx 保持一致。
 */

/** ① 子节点收集：父组件直接读取子 vnode */
export const codeCollect = `/* 页签是「声明式」写的：<KTab><KTabPane k="a" label="A" />…</KTab>
   父组件不靠子组件注册，而是直接遍历自己的默认插槽 vnode 树，把 KTabPane 摘出来 */
function flattenPanes(nodes: VNode[]): TabPaneInfo[] {
  const out: TabPaneInfo[] = []
  nodes.forEach((node) => {
    if (Array.isArray(node.children)) out.push(...flattenPanes(node.children))  // 递归穿透 Fragment
    if (node.type && (node.type as { name?: string }).name === 'KTabPane') {
      out.push({ key: node.props?.k, label: node.props?.label, disabled: node.props?.disabled })
    }
  })
  return out
}

const panes = computed(() => flattenPanes(slots.default?.() ?? []))

/**
 * 为什么用「读 vnode」而不是 provide/inject？
 * 1. 页签顺序、标签文字必须在「渲染前」就知道 —— 要先画 tab 头，再决定哪个面板显示；
 *    inject 只能拿到子组件实例，顺序由挂载时间决定，和书写顺序不一致；
 * 2. 读 vnode 是同步的，首帧就能算出 activeKey 与指示条位置，不会闪。
 */`

/** ② 指示条：位置必须实测，算不出来 */
export const codeIndicator = `/* 指示条（那条下划线）的位置和宽度只能实测：
   标签文字宽度、图标、内边距、字号都会影响，纯计算必然对不齐 */
function updateIndicator() {
  const item = activeItemRef.value          // 当前激活 tab 的 DOM
  if (!item) return

  if (props.indicator === 'label') {
    /* label 模式：只盖住文字宽度，需要再减掉左右 padding */
    indicatorStyle.value = {
      left: \`\${item.offsetLeft + paddingLeft}px\`,
      width: \`\${item.offsetWidth - paddingLeft - paddingRight}px\`,
    }
  } else {
    /* 默认模式：整块盖子对齐 tab 项本身 */
    indicatorStyle.value = { left: \`\${item.offsetLeft}px\`, width: \`\${item.offsetWidth}px\` }
  }
}`

/** ③ 重算时机：必须等 DOM 更新完 */
export const codeTiming = `/* 三个时机都要重算，且必须包在 nextTick 里 ——
   否则量到的是「上一次」的布局，指示条会慢一帧、看起来在追赶 */
watch(activeKey, () => nextTick(updateIndicator))

/* ① 尺寸相关 props 变化（stretch / itemPadding / itemMargin / 可滚动） */
watch(
  () => [props.stretch, props.itemPadding, props.itemMargin, props.indicator, props.scrollable],
  () => nextTick(updateIndicator)
)

/* ② 页签增删（关闭一个 tab 后，后面所有 tab 都会左移） */
watch(() => panes.value.length, () => nextTick(updateIndicator))

/* 没写 nextTick 时的现象：切换后指示条停在旧位置，下一帧才跳过去 —— 像动画卡了一拍 */`

/** ④ activeKey 兜底：选中项被移除之后 */
export const codeFallback = `const hasModel = computed(() => props.modelValue !== undefined)
const currentKey = computed(() => {
  if (hasModel.value) return props.modelValue

  /* 非受控模式下的兜底：如果当前 activeKey 已经不在 panes 里
     （比如那一页被关闭了），回落到第一个可用页签，避免出现「所有面板都不显示」的空态 */
  const keys = panes.value.map((p) => p.key)
  if (innerKey.value && keys.includes(innerKey.value)) return innerKey.value
  return panes.value[0]?.key ?? ''
})

/* 受控模式不做兜底：外部传什么就显示什么，
   否则组件会"擅自"改外部状态，出现两套真相 */`
