import { describe, it, expect, afterEach } from 'vitest'
import { h, nextTick } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import KTooltip from '../index'

/**
 * 面板被 KPopper Teleport 到 body，所以断言都走 document 查询，
 * 而不是 wrapper.find(...)。
 */
const panel = () => document.body.querySelector('.tooltip__panel') as HTMLElement | null
const closeBtn = () => document.body.querySelector('.tooltip__close') as HTMLElement | null

/** 等 Vue 更新 + 一帧，让 Teleport / Transition 落地 */
async function flush(times = 2) {
  for (let i = 0; i < times; i++) {
    await nextTick()
    await new Promise((r) => setTimeout(r, 0))
  }
}

const mounted: VueWrapper[] = []

function mountTooltip(options: { props?: Record<string, unknown> } = {}) {
  const wrapper = mount(KTooltip, {
    attachTo: document.body,
    slots: { default: () => h('button', { class: 'trigger' }, '触发') },
    ...options,
    /* 放在最后：options 里也有 props，不能把它整体覆盖掉 content */
    props: { content: '提示内容', ...(options.props ?? {}) },
  })
  mounted.push(wrapper as VueWrapper)
  return wrapper
}

/* 卸载后等 Teleport 里的面板移出 DOM，避免影响下一个用例的查询 */
afterEach(async () => {
  mounted.splice(0).forEach((w) => w.unmount())
  await flush()
})

describe('KTooltip 默认 hover 触发', () => {
  it('初始不展示，鼠标移入展示、移出后隐藏', async () => {
    const wrapper = mountTooltip()
    await flush()
    expect(panel()).toBeNull()

    await wrapper.find('.tooltip').trigger('mouseenter')
    await flush()
    expect(panel()?.textContent).toContain('提示内容')

    await wrapper.find('.tooltip').trigger('mouseleave')
    /* onLeave 有 80ms 延迟，等它跑完 */
    await new Promise((r) => setTimeout(r, 120))
    await flush()
    expect(panel()).toBeNull()
  })
})

describe('KTooltip always 始终展示', () => {
  it('挂载即展示，且移出后不会隐藏', async () => {
    const wrapper = mountTooltip({ props: { always: true } })
    await flush()
    expect(panel()).not.toBeNull()
    expect(panel()?.textContent).toContain('提示内容')

    await wrapper.find('.tooltip').trigger('mouseleave')
    await new Promise((r) => setTimeout(r, 120))
    await flush()
    expect(panel()).not.toBeNull()
  })

  it('disabled 优先级高于 always', async () => {
    mountTooltip({ props: { always: true, disabled: true } })
    await flush()
    expect(panel()).toBeNull()
  })

  it('always 由 false 切到 true 后开始展示', async () => {
    const wrapper = mountTooltip({ props: { always: false } })
    await flush()
    expect(panel()).toBeNull()

    await wrapper.setProps({ always: true })
    await flush()
    expect(panel()).not.toBeNull()
  })
})

describe('KTooltip closable 可关闭', () => {
  it('开启 closable 后渲染关闭按钮，未开启时不渲染', async () => {
    mountTooltip({ props: { always: true } })
    await flush()
    expect(panel()).not.toBeNull()
    expect(closeBtn()).toBeNull()

    mountTooltip({ props: { always: true, closable: true } })
    await flush()
    expect(document.body.querySelectorAll('.tooltip__close').length).toBe(1)
  })

  it('点击关闭按钮隐藏面板并触发 close 事件', async () => {
    const wrapper = mountTooltip({ props: { always: true, closable: true } })
    await flush()
    expect(panel()).not.toBeNull()

    closeBtn()?.click()
    await flush()
    expect(panel()).toBeNull()
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('hover 模式下关闭后，移出再移入会重新展示', async () => {
    const wrapper = mountTooltip({ props: { closable: true } })

    await wrapper.find('.tooltip').trigger('mouseenter')
    await flush()
    expect(panel()).not.toBeNull()

    closeBtn()?.click()
    await flush()
    expect(panel()).toBeNull()

    await wrapper.find('.tooltip').trigger('mouseleave')
    await new Promise((r) => setTimeout(r, 120))
    await wrapper.find('.tooltip').trigger('mouseenter')
    await flush()
    expect(panel()).not.toBeNull()
  })

  it('鼠标从触发元素移进面板时不会消失，移出面板后才隐藏', async () => {
    const wrapper = mountTooltip({ props: { closable: true } })

    await wrapper.find('.tooltip').trigger('mouseenter')
    await flush()
    expect(panel()).not.toBeNull()

    /* 移出触发元素，但在 80ms 内移进面板（真机上要去点 × 的必经路径） */
    await wrapper.find('.tooltip').trigger('mouseleave')
    const body = document.body.querySelector('.tooltip__body') as HTMLElement
    body.dispatchEvent(new MouseEvent('mouseenter'))
    await new Promise((r) => setTimeout(r, 140))
    await flush()
    expect(panel()).not.toBeNull()

    body.dispatchEvent(new MouseEvent('mouseleave'))
    await new Promise((r) => setTimeout(r, 140))
    await flush()
    expect(panel()).toBeNull()
  })

  it('实例方法 open() 可以把关掉的 always 提示重新打开', async () => {
    const wrapper = mountTooltip({ props: { always: true, closable: true } })
    await flush()
    closeBtn()?.click()
    await flush()
    expect(panel()).toBeNull()

    ;(wrapper.vm as unknown as { open: () => void }).open()
    await flush()
    expect(panel()).not.toBeNull()
  })
})

describe('KTooltip click 触发', () => {
  it('点击切换显示，关闭后再点击重新打开', async () => {
    const wrapper = mountTooltip({ props: { trigger: 'click', closable: true } })
    await flush()
    expect(panel()).toBeNull()

    await wrapper.find('.tooltip').trigger('click')
    await flush()
    expect(panel()).not.toBeNull()
    expect(wrapper.emitted('update:visible')?.[0]).toEqual([true])

    closeBtn()?.click()
    await flush()
    expect(panel()).toBeNull()
    expect(wrapper.emitted('update:visible')?.[1]).toEqual([false])

    await wrapper.find('.tooltip').trigger('click')
    await flush()
    expect(panel()).not.toBeNull()
  })
})
