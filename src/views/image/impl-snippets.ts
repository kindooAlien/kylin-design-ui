/**
 * Image 组件「实现原理」页里展示的关键代码片段。
 *
 * 说明：这里的代码是从实现里摘出来的关键片段（去掉与本主题无关的分支），
 * 保证读起来是完整的因果链；若组件实现有改动，记得同步这里的片段。
 */

/** ① 懒加载：IntersectionObserver 观察容器，命中即断开 */
export const codeLazy = `/** 是否已被 IntersectionObserver 判定进入视口 */
const intersected = ref(false)
let observer: IntersectionObserver | null = null

const disconnectLazy = () => {
  observer?.disconnect()
  observer = null
}

const setupLazy = () => {
  if (!props.lazy || observer) return
  /* 环境不支持时直接退化为立即加载 */
  if (typeof IntersectionObserver === 'undefined') {
    intersected.value = true
    return
  }
  let root: HTMLElement | null = null
  if (props.scrollContainer) {
    root =
      typeof props.scrollContainer === 'string'
        ? document.querySelector<HTMLElement>(props.scrollContainer)
        : props.scrollContainer
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        intersected.value = true
        disconnectLazy() // 只触发一次，立刻断开，避免后续重复回调
      }
    },
    { root },
  )
  if (containerRef.value) observer.observe(containerRef.value)
}

onMounted(setupLazy)
onBeforeUnmount(disconnectLazy)

/** 懒加载未触发时不下发真实 src，img 不渲染、停留在占位态 */
const realSrc = computed(() => (props.lazy && !intersected.value ? '' : props.src))`

/** ② 三态：loading / loaded / failed */
export const codeState = `const loading = ref(true)
const failed = ref(false)

// src 变了要回到「加载中」，否则换图时会残留上一张的已加载状态
watch(
  () => props.src,
  () => {
    loading.value = true
    failed.value = false
  },
)

const handleLoad = () => {
  loading.value = false
  failed.value = false
  emit('load')
}

const handleError = () => {
  loading.value = false
  failed.value = true
  emit('error')
}

// 渲染：class 由状态推导，CSS 负责表现
<img
  class={[e('inner'), m('loaded', !loading.value)]}
  src={realSrc.value || undefined}
  onLoad={handleLoad}
  onError={handleError}
/>`

/** ③ 淡入 + shimmer 占位（纯 CSS，走合成层） */
export const codeFade = `.k-image__inner {
  opacity: 0;
  transition: opacity 0.3s ease; // 加载完成前不可见，避免看到「半张图」

  &.is-loaded {
    opacity: 1;
  }
}

.k-image__placeholder.is-shimmer::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    100deg,
    rgba(255, 255, 255, 0) 30%,
    rgba(255, 255, 255, 0.55) 50%,
    rgba(255, 255, 255, 0) 70%
  );
  animation: k-image-shimmer 1.6s infinite;
}

@keyframes k-image-shimmer {
  from { transform: translateX(-100%); }
  to   { transform: translateX(100%); }
}`

/** ④ 预览器的 1:1 换算与滚轮缩放 */
export const codeViewer = `/** 1:1 原始尺寸：naturalWidth ÷ 当前「未缩放的适配宽度」 */
const toggleOriginal = () => {
  const img = imgRef.value
  if (!img) return
  if (!isOriginal.value) {
    const rect = img.getBoundingClientRect()
    // 旋转 90°/270° 时视觉宽高互换，所以取高度参与换算
    const swapped = Math.abs(rotate.value) % 180 !== 0
    const fitW = (swapped ? rect.height : rect.width) / scale.value
    if (fitW > 0 && img.naturalWidth > 0) {
      setScale(img.naturalWidth / fitW)
    }
    isOriginal.value = true
  } else {
    setScale(1) // 切回适应窗口
    isOriginal.value = false
  }
}

/** 滚轮缩放：必须 preventDefault，否则页面跟着滚 */
const handleWheel = (ev: WheelEvent) => {
  ev.preventDefault()
  if (ev.deltaY < 0) zoomIn()
  else zoomOut()
}`

/** ⑤ 打开预览时的副作用：锁滚动 + 键盘监听，关闭/卸载都要还原 */
export const codeLock = `let prevBodyOverflow = ''

watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      prevBodyOverflow = document.body.style.overflow // 先记住页面原本的值
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeydown)
    } else {
      document.body.style.overflow = prevBodyOverflow // 还原，而不是置空
      window.removeEventListener('keydown', handleKeydown)
    }
  },
)

// 组件被销毁时（父组件 v-if 关掉、路由切走）也要清理，否则监听残留
onBeforeUnmount(() => {
  document.body.style.overflow = prevBodyOverflow
  window.removeEventListener('keydown', handleKeydown)
})`
