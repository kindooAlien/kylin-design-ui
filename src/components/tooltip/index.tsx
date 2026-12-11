/**
 * KTooltip —— 基于 KPopper 的文字提示组件
 *
 * 职责：
 *  - 触发方式（hover / click / manual）
 *  - 面板样式（主题、尺寸、圆角、模糊）
 *  - 暴露 adjustPosition 方法
 *
 * 定位/Teleport/click outside/视口保护/箭头 → 委托给 KPopper
 */
import {
  defineComponent,
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
  type PropType,
} from 'vue'
import { createBem } from '@/utils/create-bem'
import KPopper from '@/components/popper/index'
import KIcon from '@/components/icon/index'
import type { PopperPlacement } from '@/components/popper/index'
import './index.scss'

const [b, e] = createBem('tooltip')

export default defineComponent({
  name: 'KTooltip',
  props: {
    content: { type: String, default: undefined },
    theme: { type: String as PropType<'light' | 'dark'>, default: 'light' },
    placement: {
      type: String as PropType<PopperPlacement>,
      default: 'top',
    },
    size: { type: String as PropType<'small' | 'middle' | 'large'>, default: 'middle' },
    disabled: { type: Boolean, default: false },
    trigger: { type: String as PropType<'hover' | 'click' | 'manual'>, default: 'hover' },
    visible: { type: Boolean, default: false },
    anchorRect: { type: Object as PropType<DOMRect | null>, default: null },
    borderRadius: { type: [String, Number], default: undefined },
    /** 是否启用自动翻转，默认 true */
    autoFlip: { type: Boolean, default: true },
    /** 是否始终展示：不受 trigger 控制，挂载即显示（disabled 仍然优先） */
    always: { type: Boolean, default: false },
    /** 是否显示关闭按钮：点击后面板隐藏，hover 模式下移出再移入会重新展示 */
    closable: { type: Boolean, default: false },
    /** 滚动时是否跟随触发元素重新定位（默认开启；同一帧内最多重算一次） */
    scrollFollow: { type: Boolean, default: true },
  },
  emits: ['update:visible', 'close'],
  setup(props, { slots, expose, emit }) {
    const rootRef = ref<HTMLElement | null>(null)
    const isHovering = ref(false)
    const isClickVisible = ref(props.visible)
    let anchorObserver: IntersectionObserver | null = null
    /** 用户点过关闭按钮（本次展示周期内不再展示，由触发方式决定何时重置） */
    const closed = ref(false)
    /** always 模式下锚点是否在视口内（锚点滚出去时把常驻提示一起收起来） */
    const anchorVisible = ref(true)
    let hideTimer: ReturnType<typeof setTimeout> | null = null

    const shouldShow = computed(() => {
      if (props.disabled) return false
      if (closed.value) return false
      if (props.always) return anchorVisible.value
      if (props.trigger === 'hover') return isHovering.value
      if (props.trigger === 'click') return isClickVisible.value
      return props.visible // manual
    })

    function clearHideTimer() {
      if (hideTimer) {
        clearTimeout(hideTimer)
        hideTimer = null
      }
    }

    function onEnter() {
      if (props.trigger !== 'hover') return
      clearHideTimer()
      /* 重新移入视为一次新的展示周期，允许再次弹出 */
      closed.value = false
      isHovering.value = true
    }

    function onLeave() {
      if (props.trigger !== 'hover') return
      clearHideTimer()
      hideTimer = setTimeout(() => {
        isHovering.value = false
      }, 80)
    }

    /**
     * 鼠标移进面板：取消隐藏。
     * 没有这一步的话，hover 模式下鼠标从触发器向上移到面板的途中会触发 onLeave，
     * 80ms 后面板已经没了——closable 的 × 永远点不到。
     */
    function onPanelEnter() {
      if (props.trigger !== 'hover') return
      clearHideTimer()
      isHovering.value = true
    }

    function onClick() {
      if (props.trigger !== 'click') return
      /* 关闭过之后，下一次点击是「重新打开」而不是直接切换成关 */
      const next = closed.value ? true : !isClickVisible.value
      closed.value = false
      isClickVisible.value = next
      if (next) clearHideTimer()
      emit('update:visible', next)
    }

    /** 点关闭按钮：当前展示周期内隐藏，并通知外部 */
    function handleClose(ev: MouseEvent) {
      /* 阻止冒泡，避免 click 触发模式又被当成一次 toggle 重新打开 */
      ev.stopPropagation()
      close()
    }

    function close() {
      if (!shouldShow.value && closed.value) return
      closed.value = true
      emit('close')
      if (props.trigger === 'click' || props.trigger === 'manual') {
        isClickVisible.value = false
        emit('update:visible', false)
      }
    }

    function open() {
      closed.value = false
      if (props.trigger === 'click' || props.trigger === 'manual') {
        isClickVisible.value = true
        emit('update:visible', true)
      }
    }

    watch(() => props.visible, (v) => {
      if (props.trigger === 'click' || props.trigger === 'manual') {
        isClickVisible.value = v
      }
      /* 外部重新置为显示时，清掉「已关闭」标记 */
      if (v) closed.value = false
    })

    /* always 由 false 变 true 视为重新开启，同样清掉关闭标记 */
    watch(() => props.always, (v) => {
      if (v) closed.value = false
    })

    const panelStyle = computed(() => {
      const style: Record<string, any> = {}
      if (props.borderRadius !== undefined) {
        style['--tt-radius'] = typeof props.borderRadius === 'number'
          ? `${props.borderRadius}px`
          : props.borderRadius
      }
      return style
    })

    // 将 tooltip 的样式类组合到 popperClass 上
    const popperClass = computed(() => {
      return [
        e('panel'),
        e(`panel--${props.placement}`),
        e(`panel--${props.theme}`),
        e(`panel--${props.size}`),
      ].join(' ')
    })

    /* always 模式的面板是常驻的，锚点滚出视口后隐藏，避免面板被夹在屏幕边上“飘”着 */
    onMounted(() => {
      if (!props.always) return
      if (typeof IntersectionObserver === 'undefined') return
      anchorObserver = new IntersectionObserver((entries) => {
        anchorVisible.value = entries.some((entry) => entry.isIntersecting)
      })
      if (rootRef.value) anchorObserver.observe(rootRef.value)
    })

    onBeforeUnmount(() => {
      anchorObserver?.disconnect()
      anchorObserver = null
    })

    expose({ adjustPosition: () => {}, close, open })

    return () => {
      const triggerNode = props.trigger === 'hover' ? (
        <div ref={rootRef} class={b()} onMouseenter={onEnter} onMouseleave={onLeave}>
          {slots.default?.()}
        </div>
      ) : props.trigger === 'click' ? (
        <div ref={rootRef} class={b()} onClick={onClick}>
          {slots.default?.()}
        </div>
      ) : (
        <div ref={rootRef} class={b()}>
          {slots.default?.()}
        </div>
      )

      return (
        <>
          {triggerNode}
          <KPopper
            visible={shouldShow.value}
            placement={props.placement}
            triggerRef={rootRef}
            anchorRect={props.anchorRect}
            gap={8}
            margin={8}
            arrow={true}
            arrowSize={10}
            autoFlip={props.autoFlip}
            zIndex={2200}
            transition="zoom-fade"
            scrollFollow={props.scrollFollow}
            closeOnClickOutside={props.trigger === 'click'}
            popperClass={popperClass.value}
            onUpdate:visible={(v) => {
              if (props.trigger === 'click') {
                isClickVisible.value = v
                emit('update:visible', v)
              }
            }}
          >
            <div
              style={panelStyle.value}
              class={e('body')}
              onMouseenter={onPanelEnter}
              onMouseleave={onLeave}
            >
              <div class={e('text')}>{slots.content?.() ?? props.content}</div>
              {props.closable ? (
                <button
                  type="button"
                  class={e('close')}
                  aria-label="关闭提示"
                  onClick={handleClose}
                >
                  <KIcon name="close" size={12} />
                </button>
              ) : null}
            </div>
          </KPopper>
        </>
      )
    }
  },
})