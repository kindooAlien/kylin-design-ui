/**
 * Cascader 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/cascader/index.tsx 保持一致。
 */

/** ① 多列面板的本质：列由「路径」推导，不预先建好 */
export const codeColumns = `/* path 记录每一级选中的 value，例如 ['zhejiang', 'hangzhou'] */
const path = ref<Val[]>([])

/**
 * 面板有几列是「算出来的」，不是写死的：
 * 第 1 列永远是根节点，之后每一列 = 上一列选中项的 children。
 * 断在某一级没有 children，列就到此为止。
 */
const columns = computed<RawOption[][]>(() => {
  const cols: RawOption[][] = [props.options]
  let cur = props.options
  for (const v of path.value) {
    const hit = cur.find((o) => valueOf(o) === v)
    const next = hit && childrenOf(hit)
    if (!next?.length) break        // 没有下一级 → 这一级就是叶子
    cols.push(next)
    cur = next
  }
  return cols
})

/* 所以「重新选上级」不需要清空所有状态，只需要截断 path：
   下面的列会自动消失 */`

/** ② 切换某一级：截断 path 再追加 */
export const codeExpand = `function expandTo(level: number, option: RawOption) {
  /* slice(0, level) 丢掉这一级之后的旧选择，
     再接上当前选项 —— 等同于「从这一级重新分叉」 */
  path.value = [...path.value.slice(0, level), valueOf(option)]
}

/* 如果只在末尾 push，改选上级时后面几列会残留旧数据，
   出现「父级换了、子级还是上一个父级的城市」这种错位 */`

/** ③ 打开时回显到「上一级」 */
export const codeEcho = `function setVisible(v: boolean) {
  visible.value = v
  if (v) {
    /* 注意这里是 slice(0, -1)：回显到「父级」这一层，
       让用户能继续在同一级里换兄弟节点。
       如果回显到完整路径，用户打开时只能看到最后一级，
       想换城市还得先点回上一级 —— 这一步是体验上的关键差异。 */
    path.value = selectedPath.value.slice(0, -1).map(valueOf)
    query.value = ''
  }
}`

/** ④ 提交：值 + 完整路径都要给出去 */
export const codeCommit = `function commit(level: number, node: RawOption) {
  /* value 用于 v-model；但业务经常需要「省/市/区」这样的完整路径，
     所以 select 事件单独把路径上的原始 option 一起抛出去 */
  emit('update:modelValue', valueOf(node))
  emit('change', valueOf(node))
  emit('select', resolvePathOptions(level, node))
}

function finish(level, node) {
  commit(level, node)
  close()          // 叶子节点才会走到这里
}`

/** ⑤ 交互分支：hover 展开 / changeOnSelect / 叶子提交 */
export const codeInteract = `function handleOption(level: number, option: RawOption, byHover: boolean) {
  if (disabledOf(option)) return

  const kids = childrenOf(option)

  if (kids?.length) {
    /* 有子级：展开下一列。
       expandByHover 为 true 时连 hover 也展开（鼠标划过即下钻，适合层级浅的场景），
       否则只在点击时展开，避免鼠标滑过一路炸开 */
    if (!byHover || expandByHover) expandTo(level, option)

    /* changeOnSelect：选中非叶子也算提交（比如「选了省就够了」） */
    if (changeOnSelect) commit(level, option)
    return
  }

  /* 没有子级 = 叶子，提交并收起 */
  finish(level, option)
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
