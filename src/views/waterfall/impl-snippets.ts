/**
 * Waterfall 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/waterfall/index.tsx 保持一致，组件改动时请同步这里。
 */

/** ① 列数解析与列宽计算 */
export const codeColumns = `/** 按容器宽度解析出实际列数：columns 是数组时按断点取 */
const resolveColumns = (width: number) => {
  if (typeof props.columns === 'number') return Math.max(1, Math.floor(props.columns))
  const list = props.columns.length ? props.columns : [1]
  let count = list[0]
  for (let i = 0; i < list.length; i++) {
    if (width >= (props.breakpoints[i] ?? 0)) count = list[i]
  }
  return Math.max(1, Math.floor(count))
}

// 列宽：总宽减去所有列间距，再均分
const columnCount = resolveColumns(totalWidth)
const columnWidth = (totalWidth - gapX * (columnCount - 1)) / columnCount`

/** ② 最短列优先：把每一项放进当前最矮的那一列 */
export const codePlace = `// heights[i] 记录第 i 列当前的总高度
const heights: number[] = new Array(columnCount).fill(0)
const next: WaterfallPosition[] = []

for (let i = 0; i < measured.length; i++) {
  // 找出当前最矮的列（O(列数)）
  let target = 0
  for (let c = 1; c < columnCount; c++) {
    if (heights[c] < heights[target]) target = c
  }
  // 落到该列的「队尾」：x 由列号算，y 就是该列当前高度
  next.push({
    x: target * (columnWidth + gapX),
    y: heights[target],
    width: columnWidth,
    height: measured[i],
  })
  heights[target] += measured[i] + gapY
}

// 容器高度 = 最高的一列；空列表为 0（每列末尾多加了一个 gapY，这里减掉）
containerHeight.value = next.length ? Math.max(...heights) - gapY : 0`

/** ③ 读写分离：一次写 → 一次读 → 一次写 */
export const codeReadWrite = `// ---- A 写：列宽通过 CSS 变量写到容器上，只写一次 ----
el.style.setProperty('--k-waterfall-col-width', \`\${columnWidth}px\`)

// ---- B 读：一次性读完所有卡片高度，中间不夹杂任何写操作 ----
const measured: number[] = []
for (let i = 0; i < props.items.length; i++) {
  const card = cardEls[i]
  measured.push(card ? card.offsetHeight : columnWidth / (props.estimateRatio || 0.75))
}

// ---- C 算 / D 写：算完一次性提交位置，由 Vue 批量更新 DOM ----
positions.value = next
containerHeight.value = maxHeight`

/** ④ 高度从哪来：复用 KImage，把原始比例交给它的 ratio */
export const codeImg = `const renderDefaultCard = (item: WaterfallItem) => (
  <>
    <KImage
      class={e('img')}
      src={String(item.src)}
      /* 卡片宽度由瀑布流控制，高度交给 ratio 按原始比例撑开 */
      width="100%"
      ratio={Number(item.width) / Number(item.height)}
      /* 懒加载 / 占位微光 / 失败兜底都在 KImage 内部，这里不重复实现 */
      lazy={props.lazy}
      onLoad={scheduleLayout}
      onError={scheduleLayout}
    />
    {item.title ? <div class={e('title')}>{item.title}</div> : null}
  </>
)`

/** ④-2 为复用 KImage 补的能力：没给 height 时用 aspect-ratio 撑开容器 */
export const codeRatio = `/* src/components/image/index.tsx —— 新增 ratio prop（向后兼容） */
const containerStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.width != null) {
    style.width = typeof props.width === 'number' ? \`\${props.width}px\` : props.width
  }
  if (props.height != null) {
    style.height = typeof props.height === 'number' ? \`\${props.height}px\` : props.height
  } else if (props.ratio && props.ratio > 0) {
    /* 没给高度时用 aspect-ratio 撑开：图片没下载完，容器就已经是正确尺寸 */
    style.aspectRatio = String(props.ratio)
  }
  return style
})`

/** ⑤ 尺寸监听：ResizeObserver + 签名短路 + rAF 合并 */
export const codeObserver = `// 容器宽度变 → 列数列宽要变；卡片高度变 → 后面所有项的位置都要变
resizeObserver = new ResizeObserver(scheduleLayout)
resizeObserver.observe(containerRef.value)
for (const card of cardEls) resizeObserver.observe(card)

// 同一帧内多次触发只算一次
let rafId = 0
const scheduleLayout = () => {
  if (rafId) return
  rafId = requestAnimationFrame(() => {
    rafId = 0
    layout()
  })
}

// 防死循环：容器高度是我们自己写的，会再次触发 RO 回调。
// 用「宽度 + 每张卡片高度」做签名，没变化就直接返回。
const signature = \`\${totalWidth}|\${measured.join(',')}\`
if (signature === lastSignature) return
lastSignature = signature`
