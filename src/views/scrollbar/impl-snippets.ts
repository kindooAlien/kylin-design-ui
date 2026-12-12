/** ScrollBar 实现原理片段 */

/** ① 为什么自绘：原生滚动条不可控 */
export const codeCustom = `/* 原生滚动条在 Windows / macOS 上样式差异大，且无法统一到设计规范，
   所以容器隐藏原生滚动条（scrollbar-width: none / ::-webkit-scrollbar{display:none}），
   再用绝对定位的 thumb 自己画 */
.wrap {
  overflow: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar { display: none; }
}

/* 隐藏原生条之后，滚动能力仍在（overflow: auto），
   只是"可见的条"换成了自己渲染的一层 */`

/** ② thumb 比例：视口 / 内容总高 */
export const codeThumb = `/* thumb 高度 = 视口高 / 内容总高 × 轨道高，
   位置 = scrollTop / (内容总高 - 视口高) × (轨道高 - thumb 高) */
const ratio = viewportH / contentH
const thumbH = Math.max(ratio * trackH, MIN_THUMB)   // 设下限，否则内容极长时 thumb 细如发丝
const thumbTop = (scrollTop / (contentH - viewportH)) * (trackH - thumbH)

/* 两个分母都要防 0：
   - contentH 为 0（未渲染）时直接 return
   - contentH === viewportH（不需要滚动）时整个 thumb 不渲染 */

/* 拖拽 thumb 是反向换算：thumb 移动 1px 对应 scrollTop 移动 (contentH - viewportH) / (trackH - thumbH) */`

/** ③ 悬停才显示：延迟隐藏 */
export const codeHide = `/* 滚动时显示、停止后延迟隐藏（hideDelay 默认 400ms），
   避免滚动条常驻挡住内容 —— 这是 macOS 风格的行为 */
let hideTimer = null

function onScroll() {
  visible.value = true
  clearTimeout(hideTimer)
  hideTimer = setTimeout(() => { visible.value = false }, props.hideDelay)
  emit('scroll', { scrollTop, scrollLeft })
}

/* 定时器必须在卸载时清掉，否则组件销毁后回调仍会改状态 */`
