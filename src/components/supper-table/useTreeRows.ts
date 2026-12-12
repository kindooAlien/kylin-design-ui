import { ref, computed, watch } from 'vue'
import type { Column, ColumnType, FlatRow, RowNode } from './types'
import { BASE_COL_WIDTH } from './constants'
import { newRow, cloneRow, forEachNode } from './utils'

export interface TreeRowsOptions {
  defaultColumns: Column[]
  defaultRows: number
  /** 受控列定义：传了就覆盖内部状态，并随外部变化同步 */
  columns?: Column[]
  /** 受控行数据：同理 */
  data?: RowNode[]
  /** 只读：所有写操作（单元格、行列增删、填充）直接拒绝 */
  readonly?: boolean
  /** 禁用：与 readonly 一样拦写，但组件层还会拦选中/菜单/拖拽 */
  disabled?: boolean
  /** 任何结构变更后的回调（SupperTable 用它 emit update:data / update:columns） */
  onChange?: () => void
}

/**
 * Data layer: owns the row tree, columns, and all structural operations
 * (insert / copy / delete rows & columns, child rows). Pure data — it knows
 * nothing about selection, menus, or rendering.
 */
export function useTreeRows(options: TreeRowsOptions) {
  /* 受控优先：传了 columns / data 就以外部为准，否则用默认值初始化。
     这就是「受控 vs 非受控」的标准做法 —— 一个 prop 决定数据源，两个都支持 */
  const columns = ref<Column[]>(
    (options.columns ?? options.defaultColumns).map((c) => ({ ...c })),
  )
  const rows = ref<RowNode[]>(
    options.data
      ? (options.data as RowNode[])
      : Array.from({ length: options.defaultRows }, () =>
          newRow(options.defaultColumns.length),
        ),
  )

  /* external → internal：外部整体替换数据时同步进来。
     deep: false 是因为只关心「换了一棵树」，不关心深处单元格变化
     （单元格变化由组件自己 emit 出去，再进来会打架） */
  watch(
    () => options.columns,
    (val) => {
      if (val) columns.value = val.map((c) => ({ ...c }))
    },
  )
  watch(
    () => options.data,
    (val) => {
      if (val) rows.value = val as RowNode[]
    },
  )

  /** 内部 → external：每次结构/内容变更后通知一次（由组件负责 emit 与深拷贝） */
  const notify = () => options.onChange?.()

  /**
   * 只读守卫：放在数据层而不是每个 UI 入口 ——
   * 编辑可能来自单元格、填充柄、右键菜单、列弹窗、快捷键等多条路径，
   * 逐个拦必然漏；在「唯一的写入口」拦住最可靠。
   */
  const guard = () => !!(options.readonly || options.disabled)
  const columnWidths = ref<number[]>(
    options.defaultColumns.map(() => BASE_COL_WIDTH),
  )

  const colCount = computed(() => columns.value.length)

  const flatRows = computed<FlatRow[]>(() => {
    const out: FlatRow[] = []
    const walk = (list: RowNode[], depth: number, prefix: string) => {
      list.forEach((node, i) => {
        const label = prefix ? `${prefix}.${i + 1}` : `${i + 1}`
        out.push({ node, depth, label, siblings: list })
        if (node.children.length) walk(node.children, depth + 1, label)
      })
    }
    walk(rows.value, 0, '')
    return out
  })

  function setCell(node: RowNode, c: number, value: string) {
    if (guard()) return
    node.cells[c] = value
    notify()
  }

  // ---- row operations ----
  function insertAbove(fr: FlatRow) {
    if (guard()) return
    const idx = fr.siblings.indexOf(fr.node)
    fr.siblings.splice(idx, 0, newRow(colCount.value))
    notify()
  }
  function insertBelow(fr: FlatRow) {
    if (guard()) return
    const idx = fr.siblings.indexOf(fr.node)
    fr.siblings.splice(idx + 1, 0, newRow(colCount.value))
    notify()
  }
  function copyRow(fr: FlatRow) {
    if (guard()) return
    const idx = fr.siblings.indexOf(fr.node)
    fr.siblings.splice(idx + 1, 0, cloneRow(fr.node))
    notify()
  }
  function addChild(fr: FlatRow) {
    if (guard()) return
    fr.node.children.push(newRow(colCount.value))
    notify()
  }
  function deleteRow(fr: FlatRow) {
    if (guard()) return
    const idx = fr.siblings.indexOf(fr.node)
    fr.siblings.splice(idx, 1)
    notify()
  }
  function addRow() {
    if (guard()) return
    rows.value.push(newRow(colCount.value))
    notify()
  }
  function copyCheckedRows(checkedRows: Set<number>) {
    if (guard()) return
    const checked = flatRows.value.filter((fr) => checkedRows.has(fr.node.id))
    for (let i = checked.length - 1; i >= 0; i--) {
      const fr = checked[i]
      const idx = fr.siblings.indexOf(fr.node)
      fr.siblings.splice(idx + 1, 0, cloneRow(fr.node))
    }
    notify()
  }
  function deleteCheckedRows(checkedRows: Set<number>) {
    if (guard()) return
    const checked = flatRows.value.filter((fr) => checkedRows.has(fr.node.id))
    for (let i = checked.length - 1; i >= 0; i--) {
      const fr = checked[i]
      const idx = fr.siblings.indexOf(fr.node)
      fr.siblings.splice(idx, 1)
    }
    notify()
  }

  // ---- column operations ----
  function appendColumn(name: string, type: ColumnType) {
    if (guard()) return
    columns.value.push({ name, type })
    columnWidths.value.push(BASE_COL_WIDTH)
    forEachNode(rows.value, (n) => n.cells.push(''))
    notify()
  }
  function insertColumnAt(index: number, name: string, type: ColumnType) {
    if (guard()) return
    columns.value.splice(index, 0, { name, type })
    columnWidths.value.splice(index, 0, BASE_COL_WIDTH)
    forEachNode(rows.value, (n) => n.cells.splice(index, 0, ''))
    notify()
  }
  function copyColumn(c: number) {
    if (guard()) return
    columns.value.splice(c + 1, 0, { ...columns.value[c] })
    columnWidths.value.splice(c + 1, 0, columnWidths.value[c])
    forEachNode(rows.value, (n) => n.cells.splice(c + 1, 0, n.cells[c]))
    notify()
  }
  function deleteCol(c: number) {
    if (guard()) return
    if (columns.value.length <= 1) return
    columns.value.splice(c, 1)
    columnWidths.value.splice(c, 1)
    forEachNode(rows.value, (n) => n.cells.splice(c, 1))
    notify()
  }

  return {
    columns,
    columnWidths,
    rows,
    colCount,
    flatRows,
    setCell,
    insertAbove,
    insertBelow,
    copyRow,
    addChild,
    deleteRow,
    addRow,
    copyCheckedRows,
    deleteCheckedRows,
    appendColumn,
    insertColumnAt,
    copyColumn,
    deleteCol,
  }
}

export type TreeRows = ReturnType<typeof useTreeRows>
