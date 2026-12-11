import {
  computed,
  defineComponent,
  onBeforeUnmount,
  reactive,
  ref,
  watch,
  type PropType,
} from 'vue'
import { createBem } from '@/utils/create-bem'
import KIcon from '@/components/icon/index'
import KImage from '@/components/image/index'
import KProgress from '@/components/progress/index'
import KResult from '@/components/result/index'
import KLoading from '@/components/loading/index'
import KButton from '@/components/button/index'
import { ajax } from './ajax'
import {
  genFileUid,
  type UploadFile,
  type UploadRawFile,
  type UploadUserFile,
} from './types'
import './index.scss'

/* 第二位是 element、第四位是 variant（k-upload--picture-card） */
const [b, e, , v] = createBem('k-upload')

/**
 * KUpload —— 通过点击选择 / 拖拽上传文件（交互参考 Element Plus Upload）。
 *
 * 两种列表形态：
 *  - list-type="text"（默认）：触发区 + 文件名列表，适合附件、文档；
 *  - list-type="picture-card"：圆角方形缩略图网格，末尾是「+」添加块，
 *    适合头像、商品图、证件照等图片场景。
 *
 * 拖拽：drag 为 true 时触发区变成拖拽框（卡片模式下「+」块同时是拖放目标），
 * 拖入文件与点击选择走的是同一条 addFiles 链路，行为完全一致。
 *
 * 文件状态流转：ready（待上传）→ uploading（上传中，卡片模式显示环形进度）→
 * success（成功）/ fail（失败）。
 *
 * 常用钩子：
 *  - beforeUpload：上传前校验格式与大小，返回 false 或 rejected Promise 阻止上传；
 *  - beforeRemove：删除前确认，返回 false 或 rejected Promise 阻止删除；
 *  - limit：最大上传张数。超出时不添加并触发 exceed，
 *    业务可在 exceed 里 clearFiles() + handleStart(file) 实现「新图覆盖旧图」。
 *
 * 组件实例方法（ref 调用）：
 *  - submit()：手动上传所有 ready 状态文件（autoUpload 为 false 时配合使用）；
 *  - clearFiles()：清空文件列表；
 *  - abort(file?)：中断上传中请求，不传则全部中断；
 *  - handleStart(file)：把一个原始 File 手动加入列表（exceed 覆盖场景用）。
 */
export default defineComponent({
  name: 'KUpload',
  props: {
    /** 上传地址（POST） */
    action: { type: String, required: true },
    /** 请求超时（ms）：超过就置为失败态，避免网络卡住时永远停在「正在上传」；0 表示不限 */
    timeout: { type: Number, default: 0 },
    /** 上传请求头 */
    headers: { type: Object as PropType<Record<string, string>>, default: undefined },
    /** 上传时附带的额外表单参数 */
    data: { type: Object as PropType<Record<string, unknown>>, default: undefined },
    /** 上传文件的字段名（后端接收的 form 字段） */
    name: { type: String, default: 'file' },
    /** 是否携带 cookie 凭证（跨域场景） */
    withCredentials: { type: Boolean, default: false },
    /** 是否支持多选文件 */
    multiple: { type: Boolean, default: false },
    /** 接受的文件类型（原生 input accept，如 "image/png,image/jpeg" 或 ".jpg,.png"） */
    accept: { type: String, default: '' },
    /** 最大允许上传个数；超出时触发 exceed 且不添加文件 */
    limit: { type: Number, default: undefined },
    /** 是否在选取文件后立即自动上传；false 时通过 ref 调用 submit() 手动上传 */
    autoUpload: { type: Boolean, default: true },
    /** 是否禁用：不可选择 / 拖拽 / 删除，外观变淡并使用禁用光标 */
    disabled: { type: Boolean, default: false },
    /**
     * 是否只读：外观保持正常（不降透明度），仅不可交互（不能选择 / 拖拽 / 删除，
     * 不渲染「+」块），但预览仍可用 —— 适合详情页展示已上传文件。
     * 与 disabled 的区别是「不改外观」。
     */
    readonly: { type: Boolean, default: false },
    /** 列表形态：text 文件名列表 / picture-card 圆角方形图片卡片 */
    listType: {
      type: String as PropType<'text' | 'picture-card'>,
      default: 'text',
    },
    /** 是否开启拖拽上传（text 模式下触发区变成拖拽框；卡片模式下「+」块可接收拖放） */
    drag: { type: Boolean, default: false },
    /** 上传框边框线型：solid 实线 / dashed 虚线（默认）/ dotted 点线 */
    borderType: {
      type: String as PropType<'solid' | 'dashed' | 'dotted'>,
      default: 'dashed',
    },
    /** @deprecated 请改用 borderType；保留仅为兼容旧代码 */
    borderStyle: {
      type: String as PropType<'solid' | 'dashed' | 'dotted'>,
      default: undefined,
    },
    /** 上传框边框宽度（px） */
    borderWidth: { type: Number, default: 2 },
    /** 尺寸：预设 small / middle / large，或直接传数字（px）；作用于卡片边长与拖拽框最小高度 */
    size: {
      type: [String, Number] as PropType<'small' | 'middle' | 'large' | number>,
      default: 'middle',
    },
    /** 组件宽度，数字按 px 处理，也可传任意 CSS 宽度（优先级高于 size） */
    width: { type: [Number, String] as PropType<number | string>, default: undefined },
    /** 拖拽框 / 卡片高度，数字按 px 处理，也可传任意 CSS 高度（优先级高于 size） */
    height: { type: [Number, String] as PropType<number | string>, default: undefined },
    /**
     * 拖拽框内 icon 下方的主文案（不传走内置的「将文件拖到此处，或点击上传」）。
     * 需要连图标、按钮一起换，用 #dragger 插槽；只想换状态区的文案，用 #result 插槽。
     */
    text: { type: String, default: '' },
    /** 初始文件列表（v-model:file-list） */
    fileList: { type: Array as PropType<UploadUserFile[]>, default: () => [] },
    /** 是否显示上传文件列表 */
    showFileList: { type: Boolean, default: true },
    /** 上传前钩子：(rawFile, ev) => boolean | Promise；ev 是触发它的原始事件（change / drop），返回 false 或 reject 阻止该文件上传 */
    beforeUpload: { type: Function as PropType<(rawFile: UploadRawFile, ev?: Event) => boolean | Promise<boolean | void>>, default: undefined },
    /** 删除前钩子：(file) => boolean | Promise；返回 false 或 reject 阻止删除 */
    beforeRemove: { type: Function as PropType<(file: UploadFile) => boolean | Promise<boolean | void>>, default: undefined },
  },
  emits: [
    /** 文件列表变化（v-model:file-list） */
    'update:fileList',
    /** 任何状态变化都会触发：(file, fileList) */
    'change',
    /** 文件被移除：(file, fileList) */
    'remove',
    /** 单个文件上传成功：(response, file, fileList) */
    'success',
    /** 单个文件上传失败：(error, file, fileList) */
    'error',
    /** 上传进度变化：(event, file, fileList) */
    'progress',
    /** 点击文件名 / 卡片预览按钮（自行实现预览逻辑）：(file) */
    'preview',
    /** 文件个数超出 limit：(files, fileList)，files 为本次超出未添加的原始 File 数组 */
    'exceed',
    /** 拖拽放下文件：(event, files)，可直接 console.log(event) 看原始 DragEvent */
    'drop',
  ],
  setup(props, { slots, emit, expose }) {
    const inputRef = ref<HTMLInputElement>()
    /** 组件内部维护的文件列表（source of truth，变化后同步 v-model:file-list） */
    const uploadFiles = ref<UploadFile[]>([])
    /** uid → abort 函数，用于中断上传 */
    const abortMap = new Map<number, () => void>()
    /** 本次会话中被拦下的文件数（beforeUpload 拒绝 / 超出 limit），用于 warning 态 */
    const rejected = ref(0)

    /** 是否正有文件被拖到放置区上方（用于高亮） */
    const dragging = ref(false)

    const isPictureCard = computed(() => props.listType === 'picture-card')
    /** 卡片里每个 KImage 的实例，用于点「预览」时复用 KImage 自带的 KImageViewer */
    const previewRefs: { openPreview?: () => void }[] = []
    /** 所有可预览的图片地址（交给 KImage 的 preview-src-list） */
    const previewUrls = computed(() =>
      uploadFiles.value.map((f) => thumbOf(f)).filter(Boolean) as string[]
    )
    /** 用户是否能修改文件列表：disabled 与 readonly 都不可修改，区别只在视觉 */
    const notEditable = computed(() => props.disabled || props.readonly)
    /** 已达上限就不再渲染「+」添加块（卡片模式的「不给你点」就是靠这个） */
    const limitReached = computed(
      () => props.limit != null && uploadFiles.value.length >= props.limit
    )

    /** 上传框整体状态：用于边框颜色（成功绿 / 失败红 / 异常橙） */
    const uploadState = computed<'idle' | 'uploading' | 'success' | 'warning' | 'error'>(() => {
      const list = uploadFiles.value
      /* 列表为空一律回到 idle：取消上传 / 清空后不该还挂着成功或异常态 */
      if (!list.length) return 'idle'
      if (list.some((f) => f.status === 'fail')) return 'error'
      if (list.some((f) => f.status === 'uploading' || f.status === 'ready')) return 'uploading'
      /* 没有硬失败，但有文件被校验拦截 / 超出数量限制 → 算异常 */
      if (rejected.value > 0) return 'warning'
      return 'success'
    })

    /** 上传中的汇总进度（多个文件取平均），用于拖拽框内的进度展示 */
    const uploadPercent = computed(() => {
      const pending = uploadFiles.value.filter(
        (f) => f.status === 'uploading' || f.status === 'ready'
      )
      if (!pending.length) return 0
      const total = pending.reduce((sum, f) => sum + (f.percentage ?? 0), 0)
      return Math.round(total / pending.length)
    })

    const SIZE_MAP: Record<string, number> = { small: 72, middle: 96, large: 128 }

    /** 预设尺寸 → 像素值；传数字直接当像素 */
    const sizePx = computed(() => {
      if (typeof props.size === 'number') return props.size
      return SIZE_MAP[props.size] ?? SIZE_MAP.middle
    })

    const toCss = (v?: number | string) =>
      v == null ? undefined : typeof v === 'number' ? `${v}px` : v

    /** 边框线型 / 宽度 / 尺寸统一通过 CSS 变量下发，样式层消费 */
    const rootStyle = computed(() => ({
      '--k-upload-border-style': props.borderStyle ?? props.borderType,
      '--k-upload-border-width': `${props.borderWidth}px`,
      '--k-upload-card-size': `${sizePx.value}px`,
      /* width / height 显式优先于 size：
         传了 height 就固定高度；没传则退回「按 size 推最小高度 + 内容自适应」 */
      width: toCss(props.width),
      '--k-upload-height': props.height != null ? toCss(props.height) : undefined,
      /* 传了 height 时，min-height 也要跟着设，否则最小高度会把固定高度顶大 */
      '--k-upload-min-height': props.height != null ? toCss(props.height) : `${sizePx.value}px`,
    }))

    /* ====================== 预览地址（blob 生命周期）====================== */
    /**
     * 上传完成前服务端还没有 url，但卡片模式必须立刻能看到自己刚选的图，
     * 所以给图片文件生成一个 blob 地址。它占用的是浏览器内存，必须手动回收。
     *
     * 注意：这两个函数必须写在下面带 immediate 的 watch 之前 ——
     * immediate 会在 setup 期间同步执行，此时 const 还没初始化（TDZ）。
     */
    const ensureThumb = (file: UploadFile) => {
      if (file.thumbUrl || file.url || !file.raw) return
      if (file.raw.type.startsWith('image/')) {
        file.thumbUrl = URL.createObjectURL(file.raw)
      }
    }

    const revokeThumb = (file: UploadFile) => {
      if (!file.thumbUrl) return
      URL.revokeObjectURL(file.thumbUrl)
      file.thumbUrl = undefined
    }

    const thumbOf = (file: UploadFile) => file.thumbUrl || file.url || ''

    /* 组件卸载时统一回收，避免 blob 泄漏 */
    onBeforeUnmount(() => {
      uploadFiles.value.forEach(revokeThumb)
    })

    /** 外部 fileList 回写后与内部列表比对，避免无意义的重建（内部对象带完整状态） */
    watch(
      () => props.fileList,
      (val) => {
        const inner = uploadFiles.value
        /**
         * 只按 uid 比对会漏掉「外部改了同一个文件的 status」——比如受控回显、
         * 或示例里用 file-list 直接模拟各状态。所以签名里带上 status / percentage / url：
         * 全部一致才认为是我们自己 emit 出去的回声，直接跳过。
         */
        const sig = (f: { uid?: number; status?: string; percentage?: number; url?: string }) =>
          `${f.uid ?? -1}:${f.status ?? ''}:${f.percentage ?? ''}:${f.url ?? ''}`
        if (val.length === inner.length && val.every((f, i) => sig(f) === sig(inner[i]))) return
        /* 换了一批数据：旧 blob 回收，并把「被拦下文件数」清零 ——
           否则上一轮 beforeUpload 拒绝的记录会串到新数据上（表现为一切换就是 warning） */
        inner.forEach(revokeThumb)
        rejected.value = 0
        /* 整对象展开：raw / thumbUrl / response 等字段都要保留，
           否则重建一次丢一次，卡片缩略图就退化成文件类型图标 */
        uploadFiles.value = val.map((f) => {
          const next = reactive({
            ...f,
            status: f.status ?? 'success',
            percentage:
              (f as { percentage?: number }).percentage ??
              (f.status === 'uploading' ? 0 : undefined),
            uid: f.uid ?? genFileUid(),
          } as UploadFile)
          /* 上面已经把旧 blob 回收了，回写数据里的 thumbUrl 指向的是失效地址，
             有 raw 就用它重建一个，否则缩略图会加载失败 */
          if (next.raw) {
            next.thumbUrl = undefined
            ensureThumb(next)
          }
          return next
        })
      },
      { immediate: true }
    )

    /** 把内部列表同步到 v-model:file-list（浅拷贝防止外部直接改内部对象） */
    const syncOut = () => {
      emit('update:fileList', uploadFiles.value.map((f) => ({ ...f })))
    }

    const emitChange = (file: UploadFile, ev?: Event) => {
      syncOut()
      /* 第三个参数把原始事件也抛出去，业务可以直接 console.log(e) 调试 */
      emit('change', file, uploadFiles.value, ev)
    }

    /** 触发系统文件选择框 */
    const handleClick = () => {
      if (notEditable.value) return
      inputRef.value?.click()
    }

    /**
     * 添加文件（唯一入口）：点击选择与拖拽都走这里，
     * 保证 limit 校验、beforeUpload、入列、自动上传四条逻辑只有一份。
     */
    const addFiles = (files: File[], ev?: Event) => {
      if (!files.length || notEditable.value) return

      /* limit 校验：超出时不添加任何文件，交由业务在 exceed 里处理 */
      if (props.limit != null && props.limit - uploadFiles.value.length < files.length) {
        const overflow = Math.max(props.limit - uploadFiles.value.length, 0)
        rejected.value += files.length - overflow
        emit('exceed', files.slice(overflow), uploadFiles.value)
        return
      }

      files.forEach(async (file) => {
        /* configurable 才能重复定义：拖拽同一个 File 对象两次时会再进来一次 */
        const raw = Object.defineProperty(file, 'uid', {
          value: genFileUid(),
          configurable: true,
        }) as UploadRawFile
        if (props.beforeUpload) {
          let ok: boolean | void
          try {
            /* 第二个参数是触发它的原始事件（change / drop），方便调试时 console.log */
            ok = await props.beforeUpload(raw, ev)
          } catch {
            rejected.value += 1 // 钩子抛错也算异常
            return
          }
          if (ok === false) {
            rejected.value += 1
            return
          }
        }
        const item: UploadFile = reactive({
          name: raw.name,
          size: raw.size,
          status: 'ready',
          percentage: 0,
          uid: raw.uid,
          raw,
        })
        uploadFiles.value.push(item)
        ensureThumb(item)
        emitChange(item, ev)
        if (props.autoUpload) upload(item)
      })
    }

    /** input change：选择文件后进入列表，按需自动上传 */
    const handleChange = (ev: Event) => {
      const target = ev.target as HTMLInputElement
      const files = Array.from(target.files ?? [])
      target.value = '' // 允许重复选择同一文件
      addFiles(files, ev)
    }

    /* ====================== 拖拽上传 ====================== */
    /**
     * dragleave 会在「从一个子元素移到另一个子元素」时也触发，
     * 直接用布尔值会高频闪烁，所以用进入次数计数，归零才算真的离开。
     */
    let dragDepth = 0

    const handleDragEnter = (ev: DragEvent) => {
      ev.preventDefault()
      if (notEditable.value) return
      dragDepth += 1
      dragging.value = true
    }

    const handleDragOver = (ev: DragEvent) => {
      /* 必须 preventDefault：否则浏览器认为「你不接收」，drop 事件根本不会触发，
         而是直接把文件当成页面导航打开 */
      ev.preventDefault()
      if (ev.dataTransfer) ev.dataTransfer.dropEffect = notEditable.value ? 'none' : 'copy'
    }

    const handleDragLeave = (ev: DragEvent) => {
      ev.preventDefault()
      dragDepth = Math.max(dragDepth - 1, 0)
      if (dragDepth === 0) dragging.value = false
    }

    const handleDrop = (ev: DragEvent) => {
      ev.preventDefault()
      dragDepth = 0
      dragging.value = false
      if (notEditable.value) return
      const dropped = Array.from(ev.dataTransfer?.files ?? [])
      /* 把原始 DragEvent 抛出去：业务拿到 dataTransfer / 文件列表，自行处理拖拽相关的逻辑 */
      emit('drop', ev, dropped)
      addFiles(dropped, ev)
    }

    const dragHandlers = {
      onDragenter: handleDragEnter,
      onDragover: handleDragOver,
      onDragleave: handleDragLeave,
      onDrop: handleDrop,
    }

    /** 上传单个文件（XHR，带进度与中断） */
    const upload = (target: UploadFile) => {
      if (!target.raw) return
      const rawFile = target.raw
      /**
       * 按 uid 取「当前」对象再写状态。
       * 外部 v-model 回写可能重建内部列表，旧引用会失效 —— 直接改旧对象的话，
       * 回调跑完 UI 也不会变（表现为「明明上传成功了却一直显示正在上传」）。
       */
      const cur = () => uploadFiles.value.find((f) => f.uid === target.uid) ?? target

      cur().status = 'uploading'
      cur().percentage = 0
      abortMap.set(
        target.uid,
        ajax({
          action: props.action,
          headers: props.headers,
          data: props.data,
          name: props.name,
          file: rawFile,
          withCredentials: props.withCredentials,
          timeout: props.timeout,
          onProgress: (ev) => {
            const file = cur()
            file.percentage = Math.floor((ev.loaded / ev.total) * 100) || 0
            emit('progress', ev, file, uploadFiles.value)
            emitChange(file)
          },
          onSuccess: (response) => {
            const file = cur()
            file.status = 'success'
            file.percentage = 100
            file.response = response
            abortMap.delete(file.uid)
            emit('success', response, file, uploadFiles.value)
            emitChange(file)
          },
          onError: (err) => {
            const file = cur()
            file.status = 'fail'
            file.error = err
            abortMap.delete(file.uid)
            emit('error', err, file, uploadFiles.value)
            emitChange(file)
          },
        })
      )
    }

    /** 移除文件（beforeRemove 校验通过后中断上传并移除） */
    const handleRemove = async (file: UploadFile) => {
      if (notEditable.value) return
      if (props.beforeRemove) {
        let ok: boolean | void
        try {
          ok = await props.beforeRemove(file)
        } catch {
          return
        }
        if (ok === false) return
      }
      abortMap.get(file.uid)?.()
      abortMap.delete(file.uid)
      const idx = uploadFiles.value.indexOf(file)
      if (idx > -1) uploadFiles.value.splice(idx, 1)
      /* 移除即回收，否则缩略图的内存永远不会被释放 */
      revokeThumb(file)
      emit('remove', file, uploadFiles.value)
      emitChange(file)
    }

    /** 手动把一个原始 File 加入列表（uid 缺失时自动生成） */
    const handleStart = (file: File) => {
      const raw = file as UploadRawFile
      if (raw.uid == null) raw.uid = genFileUid()
      const item: UploadFile = reactive({
        name: raw.name,
        size: raw.size,
        status: 'ready',
        percentage: 0,
        uid: raw.uid,
        raw,
      })
      uploadFiles.value.push(item)
      ensureThumb(item)
      emitChange(item)
      if (props.autoUpload) upload(item)
    }

    /** 中断全部上传并清空列表，回到 idle */
    const clearAll = () => {
      abortMap.forEach((abort) => abort())
      abortMap.clear()
      uploadFiles.value.forEach(revokeThumb)
      uploadFiles.value = []
      rejected.value = 0
      syncOut()
    }

    /* 状态区按钮：继续上传 / 重新上传 / 取消上传（都要阻止冒泡，避免触发整框选文件） */
    const onContinue = (ev: MouseEvent) => {
      ev.stopPropagation()
      handleClick()
    }
    const onRetry = (ev: MouseEvent) => {
      ev.stopPropagation()
      clearAll()
      handleClick()
    }
    const onCancel = (ev: MouseEvent) => {
      ev.stopPropagation()
      clearAll()
    }

    expose({
      /** 上传所有 ready 状态的文件（autoUpload 为 false 时手动触发） */
      submit: () => {
        uploadFiles.value.filter((f) => f.status === 'ready').forEach(upload)
      },
      /** 清空文件列表 */
      clearFiles: clearAll,
      /** 中断指定文件的上传；不传则中断全部 */
      abort: (file?: UploadFile) => {
        if (file) {
          abortMap.get(file.uid)?.()
          abortMap.delete(file.uid)
        } else {
          abortMap.forEach((abort) => abort())
          abortMap.clear()
        }
      },
      handleStart,
    })

    /* ====================== 渲染：text 列表 ====================== */
    const renderTextList = () => (
      <ul class={e('list')}>
        {uploadFiles.value.map((file) => (
          <li key={file.uid} class={[e('list-item'), file.status === 'fail' && 'is-fail']}>
            <KIcon name={file.url ? 'picture' : 'file-common'} size={14} class={e('list-item-icon')} />
            <span class={e('list-item-name')} title={file.name} onClick={() => emit('preview', file)}>
              {file.name}
            </span>
            {file.status === 'uploading' ? (
              <span class={e('list-item-percentage')}>{file.percentage ?? 0}%</span>
            ) : file.status === 'success' ? (
              <KIcon name="success-filling" size={14} class={[e('list-item-status'), 'is-success']} />
            ) : file.status === 'fail' ? (
              <KIcon name="error" size={14} class={[e('list-item-status'), 'is-error']} />
            ) : null}
            {!notEditable.value && (
              <KIcon name="close" size={14} class={e('list-item-close')} onClick={() => handleRemove(file)} />
            )}
            {file.status === 'uploading' && (
              <div class={e('list-item-progress')}>
                <KProgress percentage={file.percentage ?? 0} strokeWidth={4} showText={false} />
              </div>
            )}
          </li>
        ))}
      </ul>
    )

    /* ====================== 渲染：picture-card 网格 ====================== */
    /** 缩略图：有地址就用 KImage（自带比例占位与失败兜底），没有就显示文件类型图标 */
    const renderThumb = (file: UploadFile) => {
      /* 兜底：万一 thumbUrl 丢了（外部回写重建等），只要 raw 还在就现场补一个 */
      ensureThumb(file)
      const src = thumbOf(file)
      if (src) {
        const index = uploadFiles.value.indexOf(file)
        return (
          <KImage
            ref={(el: unknown) => {
              previewRefs[index] = (el as { openPreview?: () => void }) ?? {}
            }}
            class={e('card-img')}
            src={src}
            width="100%"
            ratio={1}
            fit="cover"
            alt={file.name}
            previewSrcList={previewUrls.value}
          />
        )
      }
      return (
        <div class={e('card-fallback')}>
          <KIcon name={file.raw?.type.startsWith('image/') ? 'picture' : 'file-common'} size={22} />
        </div>
      )
    }

    const renderCardList = () => (
      <ul class={e('grid')}>
        {props.showFileList &&
          uploadFiles.value.map((file) => (
            <li
              key={file.uid}
              class={[
                e('card'),
                file.status === 'fail' && 'is-fail',
                file.status === 'success' && 'is-success',
              ]}
            >
              <div class={e('card-thumb')}>
                {slots.file ? slots.file({ file }) : renderThumb(file)}
              </div>

              {/* 上传中 / 失败的遮罩层 */}
              {file.status === 'uploading' && (
                <div class={e('card-mask')}>
                  <KProgress
                    type="circle"
                    percentage={file.percentage ?? 0}
                    width={42}
                    strokeWidth={4}
                    showText={false}
                  />
                  <span class={e('card-percent')}>{file.percentage ?? 0}%</span>
                </div>
              )}
              {file.status === 'fail' && (
                <div class={[e('card-mask'), 'is-fail']}>
                  <KIcon name="warning-filling" size={18} />
                </div>
              )}

              {/* hover 才出现的操作层：预览 / 删除 */}
              <div class={e('card-actions')}>
                <button
                  type="button"
                  class={e('card-action')}
                  title="预览"
                  onClick={(ev: MouseEvent) => {
                    ev.stopPropagation()
                    /* 复用 KImage 自带的预览器，而不是自己实现一遍 */
                    const index = uploadFiles.value.indexOf(file)
                    const inst = previewRefs[index]
                    if (inst?.openPreview) inst.openPreview()
                    emit('preview', file)
                  }}
                >
                  <KIcon name="zoom-out" size={16} />
                </button>
                {!notEditable.value && (
                  <button
                    type="button"
                    class={e('card-action')}
                    title="删除"
                    onClick={(ev: MouseEvent) => {
                      ev.stopPropagation()
                      handleRemove(file)
                    }}
                  >
                    <KIcon name="delete" size={16} />
                  </button>
                )}
              </div>
            </li>
          ))}

        {/* 「+」添加块：达到 limit 或不可编辑（disabled / readonly）时隐藏 */}
        {!notEditable.value && !limitReached.value && (
          <li
            class={[
              e('card'),
              e('card-add'),
              dragging.value && 'is-dragover',
              uploadState.value === 'uploading' && 'is-uploading',
              uploadState.value === 'success' && 'is-success',
              uploadState.value === 'warning' && 'is-warning',
              uploadState.value === 'error' && 'is-fail',
            ]}
            onClick={handleClick}
            {...(props.drag ? dragHandlers : {})}
          >
            {slots.default ? (
              slots.default()
            ) : uploadState.value === 'success' ? (
              <div class={e('card-add-inner')}>
                <KIcon name="success-filling" size={20} />
                <span>上传成功</span>
              </div>
            ) : uploadState.value === 'warning' ? (
              <div class={e('card-add-inner')}>
                <KIcon name="warning-filling" size={20} />
                <span>上传异常</span>
              </div>
            ) : uploadState.value === 'error' ? (
              <div class={e('card-add-inner')}>
                <KIcon name="error" size={20} />
                <span>上传失败</span>
              </div>
            ) : (
              <div class={e('card-add-inner')}>
                <KIcon name="add" size={20} />
                {/* text 同时作用于卡片模式的「+」块，不传走内置文案 */}
                <span>{props.text || (props.drag ? '拖拽或点击上传' : '上传')}</span>
              </div>
            )}
          </li>
        )}
      </ul>
    )

    /* ====================== 渲染：触发区 / 拖拽区 ====================== */
    const renderDragger = () => (
      <div
        class={[
          e('dragger'),
          dragging.value && 'is-dragover',
          uploadState.value === 'uploading' && 'is-uploading',
          uploadState.value === 'success' && 'is-success',
          uploadState.value === 'warning' && 'is-warning',
          uploadState.value === 'error' && 'is-fail',
        ]}
        onClick={handleClick}
        {...dragHandlers}
      >
        {slots.default ? (
          slots.default()
        ) : slots.dragger ? (
          slots.dragger()
        ) : slots.result && uploadState.value !== 'idle' ? (
          slots.result({ state: uploadState.value, percent: uploadPercent.value })
        ) : uploadState.value === 'success' ? (
          <KResult
            class={e('result')}
            icon="success"
            title="上传成功"
            subTitle="可继续拖入或点击选择其它文件"
          >
            {{ extra: () => <KButton size="small" type="success" onClick={onContinue}>继续上传</KButton> }}
          </KResult>
        ) : uploadState.value === 'error' ? (
          <KResult class={e('result')} icon="error" title="上传失败" subTitle="请重新拖入或点击选择">
            {{ extra: () => <KButton size="small" type="error" onClick={onRetry}>重新上传</KButton> }}
          </KResult>
        ) : uploadState.value === 'warning' ? (
          <KResult
            class={e('result')}
            icon="warning"
            title="上传异常"
            subTitle="部分文件不符合要求，已被跳过"
          >
            {{ extra: () => <KButton size="small" type="warning" onClick={onRetry}>重新上传</KButton> }}
          </KResult>
        ) : uploadState.value === 'uploading' ? (
          <KResult class={e('result')} title={`正在上传…（${uploadPercent.value}%）`}>
            {{
              icon: () => (
                <div class={e('result-loading')}>
                  <KLoading local modelValue={true} type="primary" size={28} background="transparent" />
                </div>
              ),
              extra: () => <KButton size="small" type="primary" onClick={onCancel}>取消上传</KButton>,
            }}
          </KResult>
        ) : (
          <div class={e('dragger-inner')}>
            <KIcon name="upload" size={26} class={e('dragger-icon')} />
            <div class={e('dragger-text')}>
              {props.text ? (
                props.text
              ) : (
                <>
                  将文件拖到此处，或
                  {/* 内置文案里的「点击上传」也用库里的链接按钮，别再自己写 span */}
                  <KButton type="primary" link underline>
                    点击上传
                  </KButton>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    )

    const renderTrigger = () => (
      <div class={e('trigger')} onClick={handleClick}>
        {slots.default?.()}
      </div>
    )

    return () => (
      <div
        class={[
          b(),
          props.disabled && 'is-disabled',
          props.readonly && 'is-readonly',
          v('picture-card', isPictureCard.value),
        ]}
        style={rootStyle.value}
      >
        {isPictureCard.value ? (
          renderCardList()
        ) : (
          <>
            {props.drag ? renderDragger() : renderTrigger()}
            {props.showFileList && uploadFiles.value.length > 0 && renderTextList()}
          </>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={props.accept || undefined}
          multiple={props.multiple}
          class={e('input')}
          onChange={handleChange}
        />

        {slots.tip && <div class={e('tip')}>{slots.tip()}</div>}
      </div>
    )
  },
})
