import {
  computed,
  defineComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type PropType,
} from 'vue'
import { createBem } from '@/utils/create-bem'
import KImage from '@/components/image/index'
import type { WaterfallItem, WaterfallPosition } from './types'
import './index.scss'

const [b, e] = createBem('k-waterfall')

/** 把 gap 归一化成 [横向, 纵向] */
function normalizeGap(gap: number | [number, number]): [number, number] {
  if (Array.isArray(gap)) {
    const [x, y] = gap
    const gx = Number.isFinite(x) ? x : 0
    const gy = Number.isFinite(y) ? y : gx
    return [gx, gy]
  }
  return [gap, gap]
}

/**
 * Waterfall 瀑布流 —— 按图片自身比例动态排列的多列布局。
 *
 * 布局策略：**绝对定位 + 最短列优先**。
 *  - 列宽由容器宽度与列数算出：colWidth = (containerWidth - gapX * (cols - 1)) / cols
 *  - 维护每列当前高度 heights[]，每张图放进**当前最矮的那一列**，列高差因此接近 0
 *  - 元素用 transform: translate3d(x, y, 0) 定位，位移走合成层，改动不触发布局
 *  - 卡片高度取**实测值**（offsetHeight），所以自定义插槽内容也能被正确排布
 *
 * 为什么不用 CSS columns：CSS 多列是「先填满第一列再填第二列」，视觉阅读顺序会变成按列从上到下，
 * 而且无法做位移过渡；绝对定位方案可以任意顺序、可动画、列高差最小。
 *
 * 用法：<KWaterfall :items="list" :columns="3" :gap="16" />
 */
export default defineComponent({
  name: 'KWaterfall',
  props: {
    /** 数据源 */
    items: { type: Array as PropType<WaterfallItem[]>, default: () => [] },
    /** 列数；传数字表示固定列数，传数组表示按 breakpoints 响应式切换（如 [2, 3, 4]） */
    columns: { type: [Number, Array] as PropType<number | number[]>, default: 3 },
    /** 响应式断点（与 columns 数组一一对应，单位 px，升序） */
    breakpoints: { type: Array as PropType<number[]>, default: () => [0, 768, 1200] },
    /** 间距：数字表示横纵一致，[横向, 纵向] 可分别设置 */
    gap: { type: [Number, Array] as PropType<number | [number, number]>, default: 16 },
    /** 是否给默认卡片里的 img 加 loading="lazy" */
    lazy: { type: Boolean, default: true },
    /** 位移动画时长（ms），0 表示不做过渡 */
    duration: { type: Number, default: 300 },
    /** item 未提供宽高时的预估宽高比（宽 / 高），仅用于首屏占位，图片加载完后按实测高度纠正 */
    estimateRatio: { type: Number, default: 0.75 },
  },
  emits: ['item-click'],
  setup(props, { slots, emit, expose }) {
    const containerRef = ref<HTMLElement | null>(null)
    /** 每张卡片（测量对象）的 DOM 引用，按 items 下标存 */
    const cardEls: (HTMLElement | undefined)[] = []

    const positions = ref<WaterfallPosition[]>([])
    const containerHeight = ref(0)
    /** 首屏布局完成前不做过渡，避免所有卡片从左上角一起飞出来 */
    const animated = ref(false)

    const gapPair = computed(() => normalizeGap(props.gap))

    /** 按容器宽度解析出实际列数 */
    const resolveColumns = (width: number) => {
      if (typeof props.columns === 'number') return Math.max(1, Math.floor(props.columns))
      const list = props.columns.length ? props.columns : [1]
      let count = list[0]
      for (let i = 0; i < list.length; i++) {
        if (width >= (props.breakpoints[i] ?? 0)) count = list[i]
      }
      return Math.max(1, Math.floor(count))
    }

    /**
     * 上一次布局的签名：容器宽度 + 每张卡片实测高度。
     * 两个作用：① 内容没变时直接跳过重排；② 打断「写容器高度 → ResizeObserver 回调 → 再布局」的死循环。
     */
    let lastSignature = ''

    /**
     * 一次布局分四步，读写严格分离：
     *   A 写：把列宽通过一个 CSS 变量写到容器上（只写一次，卡片宽度由 CSS 消费）
     *   B 读：一次性读完所有卡片高度（整个过程中只有这一次强制同步布局）
     *   C 算：最短列优先，算出每项的 x / y 与最终容器高度
     *   D 写：位置与容器高度一次性提交，交给 Vue 批量更新
     */
    const layout = () => {
      const el = containerRef.value
      if (!el) return
      const totalWidth = el.clientWidth
      /* 容器还没宽度（display:none、Tab 未激活）时不做布局，等 ResizeObserver 通知 */
      if (totalWidth <= 0) return

      const [gapX, gapY] = gapPair.value
      const columnCount = resolveColumns(totalWidth)
      const columnWidth = (totalWidth - gapX * (columnCount - 1)) / columnCount

      // ---- A 写 ----
      el.style.setProperty('--k-waterfall-col-width', `${columnWidth}px`)

      // ---- B 读 ----
      const measured: number[] = []
      for (let i = 0; i < props.items.length; i++) {
        const card = cardEls[i]
        /* 还没渲染出卡片时用预估比例兜底，避免该项高度为 0 导致后续全部上移 */
        measured.push(card ? card.offsetHeight : columnWidth / (props.estimateRatio || 0.75))
      }

      const signature = `${totalWidth}|${measured.join(',')}`
      if (signature === lastSignature) return
      lastSignature = signature

      // ---- C 算 ----
      const heights: number[] = new Array(columnCount).fill(0)
      const next: WaterfallPosition[] = []
      for (let i = 0; i < measured.length; i++) {
        let target = 0
        for (let c = 1; c < columnCount; c++) {
          if (heights[c] < heights[target]) target = c
        }
        next.push({
          x: target * (columnWidth + gapX),
          y: heights[target],
          width: columnWidth,
          height: measured[i],
        })
        heights[target] += measured[i] + gapY
      }

      // ---- D 写 ----
      positions.value = next
      /* 每列末尾都多加了一个 gapY，最后减掉；空列表高度为 0 */
      containerHeight.value = next.length ? Math.max(...heights) - gapY : 0

      if (!animated.value) {
        nextTick(() => {
          animated.value = true
        })
      }
    }

    /** 同一帧内的多次触发合并成一次布局 */
    let rafId = 0
    const scheduleLayout = () => {
      if (rafId) return
      rafId = requestAnimationFrame(() => {
        rafId = 0
        layout()
      })
    }

    /* ====================== 尺寸监听 ====================== */
    let resizeObserver: ResizeObserver | null = null

    /**
     * 重新绑定观察目标：容器（宽度变化 → 列数列宽要变）+ 每张卡片（高度变化 → 后面所有项的位置都要变）。
     * 用 disconnect + 全量 observe 而不是增量维护，是为了避免列表增删后残留对已销毁节点的观察。
     */
    const syncObserved = () => {
      if (!resizeObserver) return
      resizeObserver.disconnect()
      if (containerRef.value) resizeObserver.observe(containerRef.value)
      for (const card of cardEls) {
        if (card) resizeObserver.observe(card)
      }
    }

    const handleWindowResize = () => scheduleLayout()

    onMounted(() => {
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(scheduleLayout)
        syncObserved()
      }
      /* ResizeObserver 不可用时退回 window.resize 兜底 */
      window.addEventListener('resize', handleWindowResize)
      /* 首帧同步算一次，避免先渲染成堆叠再跳位 */
      layout()
    })

    onBeforeUnmount(() => {
      if (rafId) cancelAnimationFrame(rafId)
      resizeObserver?.disconnect()
      resizeObserver = null
      window.removeEventListener('resize', handleWindowResize)
    })

    /* ====================== 数据变化 ====================== */
    watch(
      () => props.items.length,
      () =>
        nextTick(() => {
          syncObserved()
          layout()
        }),
    )

    watch([() => props.columns, () => props.breakpoints, () => props.gap], () => scheduleLayout(), {
      deep: true,
    })

    /* 暴露给外部：内容变化但 items 没变（例如插槽里展开了详情）时可手动触发重排 */
    expose({ relayout: layout })

    /* ====================== 渲染 ====================== */
    /** 图片加载完 / 失败都可能改变卡片高度（尤其是没给宽高时），补一重量 */
    const handleImgLoad = () => scheduleLayout()
    const handleImgError = () => scheduleLayout()

    const renderDefaultCard = (item: WaterfallItem) => {
      /* 同时给了宽高 → 把比值交给 KImage 的 ratio，图片未下载完也按比例占位；
         没给就交给图片自身内在尺寸（百分比高度会退化为 auto），加载完由实测高度纠正一次 */
      const hasRatio = Boolean(item.width && item.height)
      return (
        <>
          {item.src ? (
            <KImage
              class={e('img')}
              src={String(item.src)}
              alt={item.alt ? String(item.alt) : ''}
              width="100%"
              ratio={hasRatio ? Number(item.width) / Number(item.height) : undefined}
              lazy={props.lazy}
              onLoad={handleImgLoad}
              onError={handleImgError}
            />
          ) : null}
          {item.title ? <div class={e('title')}>{String(item.title)}</div> : null}
        </>
      )
    }

    return () => (
      <div ref={containerRef} class={b()} style={{ height: `${containerHeight.value}px` }}>
        {props.items.map((item, index) => {
          const pos = positions.value[index]
          return (
            <div
              key={String(item.key ?? index)}
              class={e('item')}
              style={{
                transform: pos ? `translate3d(${pos.x}px, ${pos.y}px, 0)` : 'translate3d(0, 0, 0)',
                /* 还没算出位置的新项先隐起来，避免从左上角飞过去 */
                opacity: pos ? undefined : 0,
                transitionDuration: animated.value ? `${props.duration}ms` : '0ms',
              }}
            >
              <div
                ref={(el) => {
                  if (el) cardEls[index] = el as HTMLElement
                }}
                class={e('card')}
                onClick={() => emit('item-click', item, index)}
              >
                {slots.item ? slots.item({ item, index }) : renderDefaultCard(item)}
              </div>
            </div>
          )
        })}
      </div>
    )
  },
})
