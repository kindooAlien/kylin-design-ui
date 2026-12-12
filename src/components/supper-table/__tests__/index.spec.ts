import { describe, it, expect, vi, beforeEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import KSupTable from '../index'

/** jsdom 没有 ResizeObserver / scrollTo，组件里会用到，先打桩 */
beforeEach(() => {
  ;(globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Element.prototype.scrollTo = vi.fn()
  ;(window as unknown as { getSelection: () => unknown }).getSelection = () => ({
    rangeCount: 0,
    removeAllRanges: () => {},
    addRange: () => {},
  })
})

const mountTable = (props: Record<string, unknown> = {}) =>
  mount(KSupTable, { props, attachTo: document.body })

const bodyRows = (w: ReturnType<typeof mountTable>) =>
  w.element.querySelectorAll('tbody tr:not(.supper-table__empty-row)').length

describe('KSupTable 渲染', () => {
  it('默认渲染 7 行', () => {
    const w = mountTable()
    expect(bodyRows(w)).toBe(7)
  })

  it('defaultRows 控制初始行数', () => {
    const w = mountTable({ defaultRows: 3 })
    expect(bodyRows(w)).toBe(3)
  })

  it('defaultColumns 控制列数', () => {
    const w = mountTable({
      defaultRows: 2,
      defaultColumns: [
        { name: 'A', type: 'text' },
        { name: 'B', type: 'number' },
      ],
    })
    const thCount = w.element.querySelectorAll('thead th').length
    expect(thCount).toBeGreaterThanOrEqual(2)
    const firstRowCells = w.element
      .querySelectorAll('tbody tr')[0]
      .querySelectorAll('td').length
    expect(firstRowCells).toBeGreaterThanOrEqual(2)
  })
})

describe('KSupTable 受控', () => {
  it('传 data 时以外部数据为准', async () => {
    const data = [
      { id: 1, label: '1', children: [], cells: ['a', 'b'] },
      { id: 2, label: '2', children: [], cells: ['c', 'd'] },
    ]
    const w = mountTable({ data, defaultRows: 7 })
    await nextTick()
    expect(bodyRows(w)).toBe(2)
  })

  it('修改后派发 update:data 事件', async () => {
    const w = mountTable({ defaultRows: 2 })
    ;(w.vm as unknown as { addRow: () => void }).addRow()
    await nextTick()
    expect(w.emitted('update:data')).toBeTruthy()
  })
})

describe('KSupTable 三态', () => {
  it('readonly：根节点带 --readonly 类', async () => {
    const w = mountTable({ readonly: true, defaultRows: 2 })
    await nextTick()
    /* 组件根元素本身就是 .supper-table，所以直接读 element.className */
    expect(w.element.className).toContain('supper-table--readonly')
  })


  it('disabled：根节点带 --disabled 类', async () => {
    const w = mountTable({ disabled: true, defaultRows: 2 })
    await nextTick()
    expect(w.element.className).toContain('supper-table--disabled')
  })

  it('默认可编辑：不存在被置为 false 的节点', async () => {
    const w = mountTable({ defaultRows: 1 })
    await nextTick()
    expect(w.element.querySelectorAll('[contenteditable="false"]').length).toBe(0)
  })

  it('loading：渲染遮罩节点', async () => {
    const w = mountTable({ loading: true, defaultRows: 2 })
    await nextTick()
    expect(w.element.querySelector('.supper-table__loading')).not.toBeNull()
  })
})

describe('KSupTable 尺寸', () => {
  it('maxHeight 落到根节点 style', () => {
    const w = mountTable({ maxHeight: 220 })
    expect(w.element.style.cssText).toContain('220px')
    expect(w.element.style.cssText).toContain('overflow')
  })

  it('height 优先于 maxHeight', () => {
    const w = mountTable({ height: 300, maxHeight: 220 })
    /* height 优先：style 里应有 300px，且不再带 max-height */
    expect(w.element.style.cssText).toContain('300px')
    expect(w.element.style.cssText).not.toContain('max-height')
  })
})

describe('KSupTable 实例方法', () => {
  it('getData 返回快照（改它不影响表内）', async () => {
    const w = mountTable({ defaultRows: 2 })
    await nextTick()
    const vm = w.vm as unknown as { getData: () => { cells: string[] }[] }
    const data = vm.getData()
    expect(data.length).toBe(2)
    const before = JSON.stringify(vm.getData())
    data[0].cells[0] = 'CHANGED'
    expect(JSON.stringify(vm.getData())).toBe(before)
  })

  it('addRow 增加一行', async () => {
    const w = mountTable({ defaultRows: 2 })
    await nextTick()
    ;(w.vm as unknown as { addRow: () => void }).addRow()
    await nextTick()
    expect(bodyRows(w)).toBe(3)
  })

  it('readonly 下 addRow 不生效', async () => {
    const w = mountTable({ defaultRows: 2, readonly: true })
    await nextTick()
    ;(w.vm as unknown as { addRow: () => void }).addRow()
    await nextTick()
    expect(bodyRows(w)).toBe(2)
  })

  it('undo / redo 可往返', async () => {
    const w = mountTable({ defaultRows: 2 })
    await nextTick()
    const vm = w.vm as unknown as {
      addRow: () => void
      undo: () => void
      redo: () => void
      canUndo: () => boolean
    }
    vm.addRow()
    /* push 走 300ms 防抖，等它落栈 */
    await new Promise((r) => setTimeout(r, 400))
    expect(vm.canUndo()).toBe(true)
    vm.undo()
    await nextTick()
    expect(bodyRows(w)).toBe(2)
    vm.redo()
    await nextTick()
    expect(bodyRows(w)).toBe(3)
  })
})

describe('KSupTable 空态与清空', () => {
  it('无数据时渲染空态行，默认文案「暂无数据」', async () => {
    const w = mountTable({ data: [] })
    await nextTick()
    expect(w.element.querySelector('.supper-table__empty')).not.toBeNull()
    expect(w.element.textContent).toContain('暂无数据')
  })

  it('传入 #empty 插槽时替换默认文案', async () => {
    const w = mount(KSupTable, {
      props: { data: [] },
      slots: { empty: () => '这里空空如也' },
      attachTo: document.body,
    })
    await nextTick()
    expect(w.element.textContent).toContain('这里空空如也')
  })

  it('clear() 清空所有行并派发 update:data', async () => {
    const w = mountTable({ defaultRows: 3 })
    await nextTick()
    const vm = w.vm as unknown as { clear: () => void }
    vm.clear()
    await nextTick()
    expect(bodyRows(w)).toBe(0)
    expect(w.emitted('update:data')).toBeTruthy()
  })

  it('readonly 下 clear() 无效', async () => {
    const w = mountTable({ defaultRows: 3, readonly: true })
    await nextTick()
    ;(w.vm as unknown as { clear: () => void }).clear()
    await nextTick()
    expect(bodyRows(w)).toBe(3)
  })

  it('removeRow(index) 删除指定行，越界不报错', async () => {
    const w = mountTable({ defaultRows: 3 })
    await nextTick()
    const vm = w.vm as unknown as { removeRow: (i: number) => void }
    vm.removeRow(0)
    await nextTick()
    expect(bodyRows(w)).toBe(2)
    /* 越界索引应被忽略而不是抛错 */
    expect(() => vm.removeRow(99)).not.toThrow()
    expect(bodyRows(w)).toBe(2)
  })
})

describe('KSupTable 尺寸与显示开关', () => {
  it('bordered / size=small 生成对应修饰类', async () => {
    const w = mountTable({ bordered: true, size: 'small', defaultRows: 2 })
    await nextTick()
    expect(w.element.className).toContain('supper-table--bordered')
    expect(w.element.className).toContain('supper-table--small')
  })

  it('showRowNumber=false 时带 no-index 类', async () => {
    const w = mountTable({ showRowNumber: false, defaultRows: 2 })
    await nextTick()
    expect(w.element.className).toContain('supper-table--no-index')
  })
})
