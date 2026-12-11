/**
 * Upload 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/upload/index.tsx 保持一致，组件改动时请同步这里。
 */

/** ① 单一数据源：内部列表是真相，fileList 只是镜像 */
export const codeState = `/** 组件内部维护的文件列表（source of truth） */
const uploadFiles = ref<UploadFile[]>([])

/**
 * 上传过程会持续改 status / percentage —— 这些都是「组件内部状态」，
 * 不能直接改 props.fileList（单向数据流），所以内部维护一份，改完再回写。
 */
watch(
  () => props.fileList,
  (val) => {
    const inner = uploadFiles.value
    /* 按 uid 比对：外部只是把同一次变化回显回来时，不要重建内部对象，
       否则正在上传的那个对象会被替换掉，进度就丢了 */
    if (val.length === inner.length && val.every((f, i) => f.uid === inner[i].uid)) return
    inner.forEach(revokeThumb)   // 换数据前先回收旧 blob
    uploadFiles.value = val.map((f) => ({ ...f, uid: f.uid ?? genFileUid() }))
  },
  { immediate: true }
)

/** 回写：浅拷贝，防止外部拿到引用后直接改内部对象 */
const syncOut = () => {
  emit('update:fileList', uploadFiles.value.map((f) => ({ ...f })))
}

/* 状态机：ready → uploading → success / fail，percentage 只在 uploading 时有意义 */`

/** ② 唯一入口：点击选择与拖拽共用 addFiles */
export const codeAddFiles = `/**
 * 添加文件（唯一入口）。
 * handleChange（input 选择）与 handleDrop（拖拽）都只负责「取出 File[]」，
 * 剩下的 limit / beforeUpload / 入列 / 自动上传 只有这一份实现。
 */
const addFiles = (files: File[]) => {
  if (!files.length || props.disabled) return

  /* limit 校验是「整体拒绝」：一次选了 5 个但只剩 2 个名额，
     就直接都不加并触发 exceed，而不是偷偷只加 2 个 —— 后者会让用户误以为全传了 */
  if (props.limit != null && props.limit - uploadFiles.value.length < files.length) {
    const overflow = Math.max(props.limit - uploadFiles.value.length, 0)
    emit('exceed', files.slice(overflow), uploadFiles.value)
    return
  }

  files.forEach(async (file) => {
    /* configurable: true —— 拖同一个 File 对象两次时要能重新定义 uid */
    const raw = Object.defineProperty(file, 'uid', {
      value: genFileUid(),
      configurable: true,
    }) as UploadRawFile

    /* beforeUpload 逐个 await：任一文件被拒绝只跳过它自己 */
    if (props.beforeUpload) {
      let ok: boolean | void
      try {
        ok = await props.beforeUpload(raw)
      } catch {
        return
      }
      if (ok === false) return
    }

    const item: UploadFile = { name: raw.name, size: raw.size, status: 'ready', percentage: 0, uid: raw.uid, raw }
    uploadFiles.value.push(item)
    ensureThumb(item)          // 卡片模式：立刻生成缩略图
    emitChange(item)
    if (props.autoUpload) upload(item)
  })
}

const handleChange = (ev: Event) => {
  const input = ev.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  input.value = ''            // 清空才能重复选择同一个文件
  addFiles(files)
}

const handleDrop = (ev: DragEvent) => {
  ev.preventDefault()
  dragging.value = false
  addFiles(Array.from(ev.dataTransfer?.files ?? []))
}`

/** ③ limit 的两种业务策略 */
export const codeLimit = `/* ---------- 策略 A（默认）：超出即拒绝 ---------- */
<KUpload :limit="3" @exceed="(files) => message.warning(\`最多 3 个，超出 \${files.length} 个\`)" />

/* ---------- 策略 B：新文件覆盖旧文件 ---------- */
const handleExceed = (files: File[]) => {
  uploadRef.value?.clearFiles()               // 先清空
  if (files[0]) uploadRef.value?.handleStart(files[0])   // 再把新的那个加进来
}

/* 卡片模式额外做一层「视觉限制」：达到上限时干脆不渲染「+」块 */
const limitReached = computed(
  () => props.limit != null && uploadFiles.value.length >= props.limit
)
const showAdd = !props.disabled && !limitReached.value`

/** ④ blob 预览地址的生命周期 */
export const codeBlob = `/**
 * 上传完成前服务端还没有 url，但卡片模式必须让用户立刻看到自己刚选的图，
 * 所以用 URL.createObjectURL(file) 造一个指向浏览器内存的临时地址。
 */
const ensureThumb = (file: UploadFile) => {
  if (file.thumbUrl || file.url || !file.raw) return
  if (file.raw.type.startsWith('image/')) {
    file.thumbUrl = URL.createObjectURL(file.raw)
  }
}

/** 它占的是内存，必须显式回收 —— 这是最容易漏的一步 */
const revokeThumb = (file: UploadFile) => {
  if (!file.thumbUrl) return
  URL.revokeObjectURL(file.thumbUrl)
  file.thumbUrl = undefined
}

/* 四个回收时机，少一个都会泄漏 */
// 1) 删除单个文件
const handleRemove = async (file: UploadFile) => {
  ...
  uploadFiles.value.splice(idx, 1)
  revokeThumb(file)
}
// 2) 清空列表
const clearFiles = () => { uploadFiles.value.forEach(revokeThumb); uploadFiles.value = [] }
// 3) 外部整体换数据（上面的 watch 里）
// 4) 组件卸载
onBeforeUnmount(() => { uploadFiles.value.forEach(revokeThumb) })`

/** ⑤ 拖拽事件链：四个事件两个坑 */
export const codeDrag = `/**
 * 四个事件：dragenter → dragover（持续触发）→ dragleave → drop
 * 坑 1：dragover 必须 preventDefault，否则浏览器认为你不接收，
 *      drop 永远不会触发，而是直接把文件当成页面导航打开。
 * 坑 2：dragleave 在「从一个子元素移到另一个子元素」时也会触发，
 *      直接用布尔值会高频闪烁 —— 用进入次数计数，归零才算真的离开。
 */
let dragDepth = 0

const handleDragEnter = (ev: DragEvent) => {
  ev.preventDefault()
  if (props.disabled) return
  dragDepth += 1
  dragging.value = true
}

const handleDragOver = (ev: DragEvent) => {
  ev.preventDefault()
  /* 光标反馈：copy / none，用户才知道这里能不能放 */
  if (ev.dataTransfer) ev.dataTransfer.dropEffect = props.disabled ? 'none' : 'copy'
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
  if (props.disabled) return
  /* 注意：拖进来的文件不受 accept 约束（浏览器只在选择框里过滤），
     格式校验必须在 beforeUpload 里做 */
  addFiles(Array.from(ev.dataTransfer?.files ?? []))
}`

/** ⑥ 卡片渲染：网格 + KImage 缩略图 + 操作层 */
export const codeCard = `<ul class="k-upload__grid">
  {files.map((file) => (
    <li class="k-upload__card">
      {/* 缩略图复用 KImage：ratio=1 提前占位、fit=cover 居中裁剪、失败有兜底 */}
      <KImage src={thumbOf(file)} width="100%" ratio={1} fit="cover" alt={file.name} />

      {/* 上传中：环形进度遮罩；失败：警告遮罩 */}
      {file.status === 'uploading' && (
        <div class="k-upload__card-mask">
          <KProgress type="circle" percentage={file.percentage} width={42} strokeWidth={4} showText={false} />
          <span>{file.percentage}%</span>
        </div>
      )}

      {/* hover 操作层：opacity 0 → 1，点击必须 stopPropagation，否则冒泡到卡片上 */}
      <div class="k-upload__card-actions">
        <KIcon name="zoom-in" onClick={(ev) => { ev.stopPropagation(); emit('preview', file) }} />
        <KIcon name="delete" onClick={(ev) => { ev.stopPropagation(); handleRemove(file) }} />
      </div>
    </li>
  ))}

  {/* 「+」块：达到 limit 或不可编辑（disabled / readonly）时整个不渲染 */}
  {!notEditable.value && !limitReached.value && (
    <li class="k-upload__card k-upload__card-add" onClick={handleClick} {...(props.drag ? dragHandlers : {})}>
      <KIcon name="add" size={20} />
      <span>{props.drag ? '拖拽或点击上传' : '上传'}</span>
    </li>
  )}
</ul>`

/** ⑦ 上传：为什么用 XHR 而不是 fetch */
export const codeUpload = `const upload = (file: UploadFile) => {
  if (!file.raw) return
  file.status = 'uploading'
  file.percentage = 0

  const form = new FormData()
  form.append(props.name, file.raw)
  Object.entries(props.data ?? {}).forEach(([k, v]) => form.append(k, String(v)))

  const xhr = new XMLHttpRequest()
  xhr.open('POST', props.action)
  xhr.withCredentials = props.withCredentials

  /* 关键：fetch 至今没有「上传进度」事件，要做进度条只能用 XHR 的 upload.onprogress */
  xhr.upload.onprogress = (ev) => {
    if (!ev.lengthComputable) return
    file.percentage = Math.floor((ev.loaded / ev.total) * 100)
    emit('progress', ev, file, uploadFiles.value)
  }

  xhr.onload = () => { /* status 2xx → success，否则 fail */ }
  xhr.onerror = () => { /* → fail */ }

  xhr.send(form)
  /* abort 句柄存进 Map，供单文件中断 / 清空时统一中断 */
  abortMap.set(file.uid, () => xhr.abort())
}`

/** ⑧ 三种交互态：disabled 与 readonly 的边界 */
export const codeStates = `/**
 * 两个「不可改」的态，区别只在视觉与语义：
 *  - disabled：这个功能当前不可用 → 降透明度 + not-allowed 光标
 *  - readonly：数据在这里但不该改 → 外观完全正常，只是没有可点的手感
 *
 * 实现上并不需要在每个入口分别判断 disabled || readonly，
 * 而是派生出唯一一个「能不能改」的开关，交互入口统一用它。
 */
const notEditable = computed(() => props.disabled || props.readonly)

/* 四个入口都要拦：漏一个就会出现「看着只读却还能拖进来」 */
const handleClick = () => {
  if (notEditable.value) return        // 1. 点触发区 / 「+」块
  inputRef.value?.click()
}

const addFiles = (files: File[]) => {
  if (!files.length || notEditable.value) return   // 2. 选择 + 拖拽的公共入口
  ...
}

const handleDragEnter = (ev: DragEvent) => {
  if (notEditable.value) return        // 3. 拖拽高亮也不该亮
  ...
}

const handleRemove = async (file: UploadFile) => {
  if (notEditable.value) return        // 4. 删除
  ...
}

/* 视觉差异交给 class，不写进逻辑 */
class={[b(), props.disabled && 'is-disabled', props.readonly && 'is-readonly']}

.k-upload.is-disabled { opacity: 0.6; }              /* 变淡 + not-allowed */
.k-upload.is-readonly .k-upload__card { cursor: default; }  /* 外观不变 */`
