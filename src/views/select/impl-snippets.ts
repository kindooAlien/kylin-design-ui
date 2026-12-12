/**
 * Select 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/select/index.tsx 保持一致。
 */

/** ① labelCache：只有 value 的时候，label 从哪来 */
export const codeLabelCache = `/* v-model 里只有 value，但输入框里要显示 label。
   正常情况下从 options 里能找到；找不到时（异步 options 还没回来、
   或者初始值不在候选列表里）必须有兜底，否则输入框会「显示一个 id」或空白 */
const labelCache = ref<Record<string | number, string>>({})

const displayLabel = computed(() => {
  if (props.multiple) return ''            // 多选是标签展示，不走这里
  const option = findOption(props.modelValue)
  return option?.label ?? labelCache.value[props.modelValue] ?? ''
})

/* 选中/回显时把 label 写进缓存；options 变化后也不会突然「丢标签」 */`

/** ② 输入法：清理零宽字符，且绕开 debounce */
export const codeComposition = `const composing = ref(false)

const normalizeValue = (v: string) =>
  v.normalize('NFKC')                       // 全角转半角
    .replace(/[\\u200B-\\u200D\\uFEFF]/g, '')  // 中文输入法偶尔带零宽字符
    .trim()

const handleCompositionEnd = (e: CompositionEvent) => {
  composing.value = false
  const value = normalizeValue((e.target as HTMLInputElement).value)
  query.value = value

  /* 关键：组合结束后「直接」发起远程搜索，不走 debounce。
     debounce 的计时窗口在输入法组合期间被反复重置，
     最后一次输入可能永远等不到触发，表现为「打完字结果不出来」 */
  if (props.remote && props.filterable) callRemoteMethod(value)
}`

/** ③ 远程搜索：debounce + 竞态处理 */
export const codeRemote = `const debouncedRemoteSearch = debounce((term: string) => callRemoteMethod(term), 300)

function callRemoteMethod(searchTerm: string) {
  if (!props.remote || !props.remoteMethod) return
  /* reserveKeyword=false 时，清空关键词就清空结果，避免「删完了还留着上次的列表」 */
  if (!searchTerm.trim() && !props.reserveKeyword) {
    remoteResults.value = []
    return
  }
  remoteLoading.value = true
  const result = props.remoteMethod(searchTerm)
  /* remoteMethod 允许两种写法：直接返回数组，或返回 Promise<数组> */
  if (result && typeof result.then === 'function') {
    result.then((list) => { if (Array.isArray(list)) remoteResults.value = list }).finally(...)
  } else if (Array.isArray(result)) {
    remoteResults.value = result
  }
}`

/** ④ 键盘导航：首尾环绕 + 高亮索引 */
export const codeKeyboard = `function handleKeydown(e: KeyboardEvent) {
  if (visible.value && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault()                       // 阻止光标在输入框里跳
    const list = flatOptions.value           // 拍平后的可见项（含分组子项）
    if (!list.length) return
    const step = e.key === 'ArrowDown' ? 1 : -1
    let next = highlightIndex.value + step
    /* 首尾环绕：到底再按向下回到第一条，比「卡住不动」好用 */
    if (next < 0) next = list.length - 1
    if (next >= list.length) next = 0
    highlightIndex.value = next
    return
  }

  if (e.key === 'Enter') {
    if (visible.value && highlightIndex.value > -1) {
      e.preventDefault()                     // 避免触发表单提交
      handleSelect(flatOptions.value[highlightIndex.value])
    }
  }

  if (e.key === 'Escape') visible.value = false
}`

/** ⑤ 多选标签：折叠与溢出 */
export const codeTags = `/* 多选时输入框里是标签列表，需要处理三件事：
 *  1. maxTags      最多展示几个（其余不渲染）
 *  2. collapseTags 超出的折叠成「+N」（配 collapseTooltip 悬浮看全量）
 *  3. 每个标签的关闭按钮要 stopPropagation，否则会冒泡到「打开下拉」
 */
const visibleTags = computed(() =>
  props.collapseTags ? selected.value.slice(0, 1) : selected.value
)
const overflowCount = computed(() =>
  props.collapseTags ? Math.max(selected.value.length - visibleTags.value.length, 0) : 0
)

<KTag closable onClose={(e) => { e.stopPropagation(); removeTag(value) }}>{label}</KTag>
{overflowCount.value > 0 && <span class="k-select__tags-overflow">+{overflowCount.value}</span>}`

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
