import { describe, it, expect, vi, beforeEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import KUpload from '../index'
import type { UploadUserFile } from '../types'

/** jsdom 没有 createObjectURL，卡片模式的缩略图会用到，必须打桩 */
beforeEach(() => {
  ;(globalThis.URL as unknown as { createObjectURL: unknown }).createObjectURL = vi.fn(
    () => 'blob:mock'
  )
  ;(globalThis.URL as unknown as { revokeObjectURL: unknown }).revokeObjectURL = vi.fn()
})

function mountUpload(props: Record<string, unknown> = {}) {
  return mount(KUpload, {
    props: { action: '/upload', autoUpload: false, ...props },
    attachTo: document.body,
  })
}

/** 模拟选择文件：jsdom 没有 DataTransfer，直接给 input.files 赋值 */
async function selectFiles(wrapper: ReturnType<typeof mountUpload>, files: File[]) {
  const input = wrapper.find('.k-upload__input')
  Object.defineProperty(input.element, 'files', { value: files, configurable: true })
  await input.trigger('change')
  await nextTick()
  await nextTick()
}

const img = (name = 'a.png') => new File(['x'], name, { type: 'image/png' })

const fileOf = (status: string, extra: Record<string, unknown> = {}): UploadUserFile =>
  ({ uid: 1, name: 'a.png', status, ...extra }) as UploadUserFile

describe('KUpload 文案与边框', () => {
  it('不传 text 时使用内置文案（且「点击上传」是库里的链接按钮）', () => {
    const wrapper = mountUpload({ drag: true })
    const dragger = wrapper.find('.k-upload__dragger')
    expect(dragger.text()).toContain('将文件拖到此处')
    expect(dragger.find('.is-link.is-underline').exists()).toBe(true)
  })

  it('text 可替换拖拽框主文案与卡片「+」块文案', () => {
    const drag = mountUpload({ drag: true, text: '把合同拖进来' })
    expect(drag.find('.k-upload__dragger').text()).toContain('把合同拖进来')

    const card = mountUpload({ listType: 'picture-card', text: '上传图片' })
    expect(card.find('.k-upload__card-add').text()).toContain('上传图片')
  })

  it('borderType 默认 dashed，可改 dotted', () => {
    /* CSS 变量挂在根元素 .k-upload 上，由样式层消费 */
    const styleOf = (p: Record<string, unknown>) =>
      mountUpload(p).find('.k-upload').attributes('style') ?? ''
    expect(styleOf({ drag: true })).toContain('dashed')
    expect(styleOf({ drag: true, borderType: 'dotted' })).toContain('dotted')
  })
})

describe('KUpload 状态展示', () => {
  it('列表为空时是 idle（不带任何状态类）', () => {
    const wrapper = mountUpload({ drag: true })
    const cls = wrapper.find('.k-upload__dragger').classes()
    expect(cls.some((c) => c.startsWith('is-'))).toBe(false)
  })

  it('success → is-success + KResult + 「继续上传」绿色按钮', () => {
    const wrapper = mountUpload({ drag: true, fileList: [fileOf('success')] })
    const dragger = wrapper.find('.k-upload__dragger')
    expect(dragger.classes()).toContain('is-success')
    expect(dragger.find('.k-result').exists()).toBe(true)
    const btn = dragger.find('.k-result__extra button')
    expect(btn.text()).toBe('继续上传')
    expect(btn.classes()).toContain('k-btn--success')
  })

  it('fail → is-fail + 「重新上传」error 按钮', () => {
    const wrapper = mountUpload({ drag: true, fileList: [fileOf('fail')] })
    const dragger = wrapper.find('.k-upload__dragger')
    expect(dragger.classes()).toContain('is-fail')
    const btn = dragger.find('.k-result__extra button')
    expect(btn.text()).toBe('重新上传')
    expect(btn.classes()).toContain('k-btn--error')
  })

  it('uploading → is-uploading + 「取消上传」primary 按钮，点击后回到 idle', async () => {
    const wrapper = mountUpload({
      drag: true,
      fileList: [fileOf('uploading', { percentage: 42 })],
    })
    const dragger = wrapper.find('.k-upload__dragger')
    expect(dragger.classes()).toContain('is-uploading')
    const btn = dragger.find('.k-result__extra button')
    expect(btn.text()).toBe('取消上传')
    expect(btn.classes()).toContain('k-btn--primary')

    await btn.trigger('click')
    await nextTick()
    expect(wrapper.find('.k-upload__dragger').classes()).not.toContain('is-uploading')
  })
})

describe('KUpload 添加与限制', () => {
  it('选择文件后进入列表', async () => {
    const wrapper = mountUpload({})
    await selectFiles(wrapper, [img()])
    expect(wrapper.findAll('.k-upload__list-item')).toHaveLength(1)
    expect(wrapper.emitted('change')).toBeTruthy()
  })

  it('超出 limit 时不添加并触发 exceed', async () => {
    const wrapper = mountUpload({ limit: 1 })
    await selectFiles(wrapper, [img('a.png'), img('b.png')])
    expect(wrapper.findAll('.k-upload__list-item')).toHaveLength(0)
    /* 超出部分 = 2 个里只能加 1 个名额 → 传回 1 个未添加的文件 */
    expect(wrapper.emitted('exceed')?.[0]?.[0]).toHaveLength(1)
  })

  it('beforeUpload 返回 false 时不添加', async () => {
    const wrapper = mountUpload({ beforeUpload: () => false })
    await selectFiles(wrapper, [img()])
    expect(wrapper.findAll('.k-upload__list-item')).toHaveLength(0)
  })
})

describe('KUpload 卡片模式与交互态', () => {
  it('卡片模式渲染 KImage 缩略图', () => {
    const wrapper = mountUpload({
      listType: 'picture-card',
      fileList: [fileOf('success', { url: 'https://example.com/a.png' } as Partial<UploadUserFile>)],
    })
    expect(wrapper.find('.k-image').exists()).toBe(true)
  })

  it('disabled / readonly 时不渲染「+」添加块', () => {
    expect(
      mountUpload({ listType: 'picture-card', disabled: true }).find('.k-upload__card-add').exists()
    ).toBe(false)
    expect(
      mountUpload({ listType: 'picture-card', readonly: true }).find('.k-upload__card-add').exists()
    ).toBe(false)
    expect(mountUpload({ listType: 'picture-card' }).find('.k-upload__card-add').exists()).toBe(true)
  })

  it('达到 limit 时隐藏「+」添加块', () => {
    const wrapper = mountUpload({
      listType: 'picture-card',
      limit: 1,
      fileList: [fileOf('success')],
    })
    expect(wrapper.find('.k-upload__card-add').exists()).toBe(false)
  })
})
