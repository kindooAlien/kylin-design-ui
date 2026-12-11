/**
 * Table 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/table/{base-table,virtual-table,composables} 保持一致。
 */

/** ① 虚拟滚动：只渲染可视窗口 + 上下缓冲 */
export const codeVirtual = `const scrollTop = ref(0)
const totalHeight = computed(() => props.data.length * props.rowHeight)

/* 上方多渲染 5 行做缓冲：快速滚动时避免出现「白边」 */
const start = computed(() => Math.max(0, Math.floor(scrollTop.value / props.rowHeight) - 5))
/* 可视行数 + 上下各 5 行 */
const visibleCount = computed(() => Math.ceil(props.height / props.rowHeight) + 10)
const end = computed(() => Math.min(props.data.length, start.value + visibleCount.value))

const visibleData = computed(() => props.data.slice(start.value, end.value))

/* 关键：用两个 spacer 撑出「没渲染的部分」的高度，
   否则滚动条总高度只有可视区那么长，根本滚不动 */
const topPad = computed(() => start.value * props.rowHeight)
const bottomPad = computed(() => Math.max(0, totalHeight.value - end.value * props.rowHeight))`

/** ② 固定列：sticky + 累计宽度 + 边界类 */
export const codeFixed = `/* 列配置里 fixed: 'left' | 'right'，渲染时用 position: sticky 贴边 */
const fixedLeftWidth = computed(() =>
  columns.value.filter((c) => c.fixed === 'left').reduce((sum, c) => sum + widthOf(c), 0)
)

/* 累计宽度用来给 sticky 的 left 值定位：
   第二列固定列的 left = 第一列宽度，依此类推（不能写死 0） */
const stickyStyle = (col, index) => ({ left: offsetOf(col, index) })

/* 为什么要额外打「固定区边界」标记：
   最后一列左固定 / 第一列右固定需要一层阴影，提示"这边还有内容被挡住了"，
   否则内容滚到固定列下面时会像贴在一起 */
[_m('fixed-left-last', true)]: index === lastLeftFixedIndex
[_m('fixed-right-first', true)]: index === firstRightFixedIndex`

/** ③ 列宽策略：能手算就手算，不能就交给 flex */
export const codeWidth = `const cellStyle = (col) => col.width
  ? { width: \`\${col.width}px\`, flex: \`0 0 \${col.width}px\` }   // 固定宽：不许被压缩
  : { flex: '1' }                                              // 未给宽：平分剩余空间

/* 注意 flex 的两个值：
   0 0 <width>  → 不放大不收缩，严格占这么宽；
   只写 width 而不写 flex，在 flex 容器里会被其他列挤扁。 */

/* 另外还有一种运行时测量：临时渲染后读 getBoundingClientRect，
   把实测宽度写进 widthByField —— 用于「按内容自适应」的场景，
   代价是测量会触发一次布局（所以不能每帧做）。 */`

/** ④ 拆 composable：842 行主文件是怎么控制住的 */
export const codeCompose = `/* 表格的复杂度天然分散在几件互不相干的事上，所以按能力拆成 composable：
 *   useTableColumns —— 列配置归一化、固定列偏移、宽度
 *   useTableSort    —— 排序状态、单列/多列、受控与非受控
 *   useSelection    —— 选中集合、全选/半选、禁用行、跨页保留
 * 主组件只负责：把数据、列、状态拼成 DOM。
 *
 * 入口也按用途分了四个：
 *   base-table / virtual-table / tree-table / selection-table，
 * 而不是在一个组件里用 if 判断「是不是树、要不要虚拟滚动」——
 * 否则 render 里会出现大量互斥分支，改一个功能要读完整份文件。 */`

/** ⑤ 排序与选择的受控约定 */
export const codeSort = `/* 排序状态可以受控（外部传入）也可以非受控（内部自增），
   判断方式与 v-model 一致：只要外部传了对应 prop 就视为受控 */
const isControlled = computed(() => props.sortField !== undefined)

function toggleSort(field) {
  const next = nextSortState(current.value, field)
  /* 先 emit，再决定是否改内部状态：
     受控时由父组件回传值，非受控时自己更新，两条路径都只维护一份真相 */
  emit('sort-change', next)
  if (!isControlled.value) innerSort.value = next
}`
