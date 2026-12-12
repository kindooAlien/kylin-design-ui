import { ref, computed, watch, onMounted, onUnmounted, type Ref } from 'vue'
import type { Column, RowNode } from './types'

interface Snapshot {
  rows: RowNode[]
  columns: Column[]
  columnWidths: number[]
}

function cloneSnapshot(s: Snapshot): Snapshot {
  return {
    rows: JSON.parse(JSON.stringify(s.rows)) as RowNode[],
    columns: s.columns.map((c) => ({ ...c })),
    columnWidths: [...s.columnWidths],
  }
}

/**
 * Undo history for the table data (rows tree, columns, column widths).
 *
 * Snapshots are taken debounced (~300ms after changes stop), so a burst of
 * edits (e.g. typing in a cell) collapses into one undo step. `undo()`
 * restores the previous snapshot. Covers structural ops (add/remove row/col,
 * fill, paste) as well as cell edits — unlike the browser's native
 * contentEditable undo, which only reverts text.
 */
export function useHistory(
  rows: Ref<RowNode[]>,
  columns: Ref<Column[]>,
  columnWidths: Ref<number[]>,
) {
  const stack = ref<Snapshot[]>([])
  /* 重做栈：撤销时把"撤销前"的状态推进来，redo 时弹出去还原。
     任何新的编辑动作都会清空它（历史分叉后不能再重做旧分支） */
  const future = ref<Snapshot[]>([])
  let recording = true
  let timer: ReturnType<typeof setTimeout> | null = null

  function current(): Snapshot {
    return {
      rows: rows.value,
      columns: columns.value,
      columnWidths: columnWidths.value,
    }
  }
  function push() {
    future.value = []      // 新动作产生后，旧的重做分支作废
    stack.value.push(cloneSnapshot(current()))
    if (stack.value.length > 200) stack.value.shift()
  }
  function flush() {
    if (timer) {
      clearTimeout(timer)
      timer = null
      push()
    }
  }

  onMounted(() => {
    stack.value = [cloneSnapshot(current())]
  })
  watch(
    [rows, columns, columnWidths],
    () => {
      if (!recording) return
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        push()
        timer = null
      }, 300)
    },
    { deep: true },
  )

  function undo() {
    flush()
    if (stack.value.length < 2) return
    /* 先把当前状态存入 future，redo 才能回来 */
    future.value.push(cloneSnapshot(current()))
    stack.value.pop()
    const prev = stack.value[stack.value.length - 1]
    recording = false
    rows.value = cloneSnapshot(prev).rows
    columns.value = prev.columns.map((c) => ({ ...c }))
    columnWidths.value = [...prev.columnWidths]
    recording = true
  }

  function redo() {
    if (!future.value.length) return
    const next = future.value.pop()!
    /* 重做也要能被撤销，所以把当前状态压回 stack */
    stack.value.push(cloneSnapshot(current()))
    recording = false
    rows.value = cloneSnapshot(next).rows
    columns.value = next.columns.map((c) => ({ ...c }))
    columnWidths.value = [...next.columnWidths]
    recording = true
  }

  onUnmounted(() => {
    if (timer) clearTimeout(timer)
  })

  return { undo, redo, canUndo: computed(() => stack.value.length > 1), canRedo: computed(() => future.value.length > 0) }
}
