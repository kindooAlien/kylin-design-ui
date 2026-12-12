/**
 * SupperTable 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/supper-table/ 下各 composable 保持一致。
 */

/** ① 填充柄的核心算法：等差数列检测 + 循环重复 */
export const codeFill = `/* Excel 的填充行为本质是"猜用户的意图"：
   1 3 5 往下拖 → 7 9 11（等差）
   张三 往下拖   → 张三 张三（单值复制）
   A B 往下拖    → A B A B（循环重复） */
function makeFillGenerator(source: string[]): () => string {
  if (source.length === 0) return () => ''

  const nums = source.map(Number)
  const allNumeric = nums.every((n) => !Number.isNaN(n))

  /* 至少两个值才能算出公差；单个数字只能复制 */
  if (allNumeric && source.length >= 2) {
    const step = nums[1] - nums[0]
    /* 关键判断：必须每一段的差都等于 step，才认定是等差数列 ——
       否则 1 3 4 会被误判成等差，填出 6 7 8 这种错误结果 */
    const arithmetic = nums.every((n, i) => i === 0 || n - nums[i - 1] === step)
    if (arithmetic) {
      let next = nums[nums.length - 1] + step
      return () => {
        const v = String(next)
        next += step          // 生成器持有游标，连续调用天然递增
        return v
      }
    }
  }

  /* 兜底：循环重复源序列（单值时等价于复制） */
  let i = 0
  return () => {
    const v = source[i % source.length]
    i++
    return v
  }
}`

/** ② 拖拽过程只预览，松手才落数据 */
export const codeFillDrag = `/* 两个状态分开：
     selection —— 源区域（用户按住拖出来的）
     fillTarget —— 拖拽中"将要填充"的区域（预览，浅色边框）
   只有 mouseup 时才真正写数据，这样拖错了松手前可以撤销动作 */
const fillTarget = ref<CellRange | null>(null)

/* 拖拽方向决定扩展范围：
   只能沿一个轴扩展（要么向下要么向右），因为二维斜向填充的语义不清晰 */
function extendOnDrag(row: number, col: number) {
  const s = selection.value!
  /* 以源区域为基准，把拖到的位置作为对边，得到目标矩形 */
  fillTarget.value = normalizeRange(s, { row, col })
}

function onMouseUp() {
  if (!fillTarget.value) return
  /* 生成器按「列优先」逐个产出值：先纵向填满一列再下一列，
     与 Excel 一致 */
  applyFill(selection.value!, fillTarget.value)
  selection.value = fillTarget.value      // 选区随数据一起移动
  fillTarget.value = null
}`

/** ③ 选区建模：四类状态互斥 */
export const codeSelection = `/* 表格里有四种"选中"语义，必须互斥，否则会出现
   "选中了行、又高亮了某列"这种矛盾状态 */
const checkedRows = ref<Set<number>>(new Set())  // 复选框（可多选，跨行）
const selectedRow = ref<number | null>(null)     // 整行选中（单选）
const selectedCol = ref<number | null>(null)     // 整列选中（单选）
const activeCell = ref<ActiveCell | null>(null)  // 活动单元格（带边框的当前格）

function selectColumn(c: number) {
  selectedCol.value = c
  selectedRow.value = null      // 列/行互斥：选列就清掉行选中
  /* 选列时把活动单元格落到第一行，键盘操作才有起点 */
  const first = flatRows.value[0]
  activeCell.value = first ? { rowId: first.node.id, col: c } : null
}

/* 用 Set 存复选而不是数组：勾选/取消是 O(1)，且天然去重；
   全选状态由 allChecked / someChecked 两个 computed 派生，不额外存布尔值 */`

/** ④ 撤销栈：快照 + 上限 + 输入合并 */
export const codeHistory = `/* 不用 contentEditable 的原生 undo（它只回滚文本、不认表格结构），
   改用「整表快照」：
     push() 前把当前数据深拷贝压栈，
     撤销就是取栈顶还原。
   代价是内存，所以限制 200 步，超出丢最早的 */
const stack = ref<Snapshot[]>([])
const MAX = 200

function push() {
  stack.value.push(cloneSnapshot(current()))
  if (stack.value.length > MAX) stack.value.shift()
}

/* 关键的体验细节：连续在同一个单元格里打字，不能每个字符一个 undo 步，
   否则撤销一次只退一个字母。所以按「编辑会话」合并：
   开始编辑时 push 一次，编辑过程中的输入不再 push */`

/** ⑤ 列宽自适应：为什么必须实测 */
export const codeAutoFit = `/* 列宽自适应不能靠字符数估算：中文/英文/数字/图标宽度差异巨大，
   字号、字重、内边距都会影响。只能把真实内容塞进隐藏容器量一次 */
function measureWidth(text: string, style: CSSStyleDeclaration) {
  const probe = document.createElement('span')
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap'
  probe.style.font = style.font
  probe.textContent = text
  document.body.appendChild(probe)
  const w = probe.getBoundingClientRect().width
  probe.remove()                 // 必须移除，否则每次测量都往 body 里堆节点
  return w
}

/* 实践里会把"最长内容"先算出来再统一测量，
   而不是每列每行各建一个探针 —— 那是 O(行×列) 次回流 */`

/** ⑥ 受控 vs 非受控：一个 prop 决定数据源 */
export const codeControlled = `/* 同一套数据，两种用法：
     非受控 —— 只给 defaultColumns / defaultRows，组件自己持有数据
     受控   —— 给 columns / data，外部持有，组件只负责改完通知
   决定权在「有没有传受控 prop」上，和 v-model 的判断方式一致 */
const columns = ref((options.columns ?? options.defaultColumns).map((c) => ({ ...c })))
const rows = ref(
  options.data ?? Array.from({ length: options.defaultRows }, () => newRow(cols))
)

/* external → internal：外部整体换数据时同步进来 */
watch(() => options.data, (val) => { if (val) rows.value = val })

/* internal → external：任何变更后抛一份深拷贝出去 */
const onChange = () => {
  emit('update:data', snapshot(rows.value))
  emit('update:columns', snapshot(columns.value))
  emit('change', { rows: snapshot(rows.value), columns: snapshot(columns.value) })
}

/* 为什么抛深拷贝而不是引用：
   外部若直接改传进来的对象，会绕过 watch，出现「界面和数据不一致」，
   而且内部快照式的撤销栈也会被污染 */`

/** ⑦ 只读：守卫放在数据层，不是每个 UI 入口 */
export const codeReadonly = `/* 写操作有五条入口：单元格编辑、填充柄、右键菜单、列弹窗、键盘快捷键。
   逐个在 UI 上禁用不仅麻烦，而且一定会漏 ——
   所以把守卫下沉到「唯一的写入口」（数据层） */
const guard = () => !!options.readonly

function setCell(node, c, value) {
  if (guard()) return          // 13 个写操作全部这样拦住
  node.cells[c] = value
  notify()
}

/* 这是「兜底式权限」的常见做法：
   UI 负责「看起来不能点」，数据层负责「真的改不了」，
   即使将来新增一个入口忘了禁用，也不会写出脏数据 */`

/** ⑧ 编辑态：contentEditable 的两种模式 */
export const codeEditable = `/* 普通列用 contentEditable="plaintext-only"，富文本列才用 "true"：
   plaintext-only 会让浏览器在粘贴时自动剥离 HTML 标签，
   从源头避免「粘进一段带样式的网页」污染表格 */
node.contentEditable = props.richText ? 'true' : 'plaintext-only'

/* 编辑态是显式状态机：聚焦进入 editing，Enter 提交并向下移动，
   Esc 取消（回滚到进入前的值），失焦提交 */
const editing = ref(false)

/* 用 contentEditable 而不是 input 的原因：
   要支持单元格内换行与富文本；代价是粘贴、光标、撤销都得自己处理
   （所以历史栈是自己实现的快照式，而不是依赖浏览器原生 undo） */`

/** ⑨ 列宽拖拽：起点快照 + 增量 + 下限 */
export const codeResize = `/* 拖拽列宽不能每帧「宽度 += 1」，那样会累积误差且松手后难以回滚。
   正确做法是记录按下时的起点，之后每帧都按「起点 + 总位移」重算 */
let resizing = null

function startResize(c, e) {
  resizing = { c, startX: e.clientX, startW: widths.value[c] ?? 120 }
}

function onMove(e) {
  if (!resizing) return
  const w = Math.max(
    MIN_COL_WIDTH,                                  // 下限：再窄就点不到内容了
    resizing.startW + (e.clientX - resizing.startX)  // 始终基于起点，无累积误差
  )
  widths.value[resizing.c] = w
}

/* 另外还有一条「辅助线」guideX：相对表格容器的 x 坐标，
   拖动时画一条全高竖线让用户知道落到哪 —— 比只看光标更准 */`

/** ⑩ 键盘导航：Enter 提交并向下 = 表格的操作直觉 */
export const codeKeyboard = `/* 表格的键盘行为要对齐 Excel 的直觉：
     方向键在单元格之间移动（不是移动光标）
     Enter 提交当前单元格并向下走
     Esc 取消编辑
   Tab 交给浏览器默认行为（在 contentEditable 之间跳焦点）
*/
<EditableText onEnter={() => onNavigate('down')} />

/* 难点：contentEditable 里方向键默认是移动光标，
   要「有内容时先编辑、空单元格时才导航」，否则用户没法用方向键选格 */`
