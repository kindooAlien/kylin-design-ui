/**
 * Rate 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/rate/index.tsx、index.scss 保持一致，组件改动时请同步这里。
 */

/** ① 核心：一颗星两层叠加，上层用宽度截断出「半颗」 */
export const codeFill = `/** 一颗图标 = 1 分单位，所以当前值减去「前面已满的颗数」就是这颗的填充比例 */
const fillPercent = (value: number): number => {
  const diff = displayValue.value - (value - 1)
  if (diff <= 0) return 0        // 完全没亮
  if (diff >= 1) return 100      // 整颗
  return Math.round(diff * 100)  // 0~100，0.5 分就是 50
}

return () => (
  <div class={b()} onMouseleave={handleLeave}>
    {items.value.map((value) => {
      const percent = fillPercent(value)
      return (
        <span class={e('item')} onMousemove={...} onClick={...}>
          {/* 底层：灰色满星，永远渲染 —— 尺寸稳定，不会因为亮/不亮跳动 */}
          {itemContent(value)}

          {/* 上层：同样的内容，宽度只有 percent%，overflow: hidden 裁出「半颗」 */}
          {percent > 0 && (
            <span class={e('fill')} style={{ width: \`\${percent}%\` }}>
              {itemContent(value)}
            </span>
          )}
        </span>
      )
    })}
  </div>
)`

/** ② 配套样式：填充层的定位与裁切 */
export const codeStyle = `.k-rate__item {
  position: relative;              /* 填充层的定位基准 */
  display: inline-flex;
  color: var(--k-color-border);    /* 底层：灰星 */
  transition: transform 0.15s ease;

  &:hover { transform: scale(1.08); }
}

.k-rate__fill {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  overflow: hidden;                /* 关键：把超出的部分裁掉，露出「半颗」 */
  color: var(--k-rate-color, #ffc53d);
}

/* 自定义字符模式下，两层必须严格重合，否则会错位半个字 */
.k-rate__char {
  display: block;
  line-height: 1;
  font-weight: 600;
}`

/** ③ 数值模型：hover 只是预览，不碰 modelValue */
export const codeHover = `/** 悬浮预览值，null 表示当前没在悬浮 */
const hoverValue = ref<number | null>(null)

/** 显示值 = 悬浮值 ?? 正式评分 */
const displayValue = computed(() => hoverValue.value ?? props.modelValue)

/** 用 mousemove 而不是 mouseenter：同一颗星内从左移到右，预览要实时从 3.5 变 4 */
const handleMove = (value: number, ev: MouseEvent) => {
  if (props.disabled || props.readonly) return
  hoverValue.value = resolveValue(value, ev)
}

/** mouseleave 挂在根元素上：挂在每颗星上，星星之间移动时会瞬间闪回正式值 */
const handleLeave = () => {
  hoverValue.value = null
}

/** 点击只「通知」，不自己改值 —— 受控组件原则 */
const handleClick = (value: number, ev: MouseEvent) => {
  if (props.disabled || props.readonly) return
  const next = resolveValue(value, ev)
  emit('update:modelValue', next)
  emit('change', next)
}`

/** ④ 半星判定：为什么不能用 offsetX */
export const codeResolve = `const resolveValue = (value: number, ev: MouseEvent): number => {
  if (!props.allowHalf) return value

  /**
   * 不能用 ev.offsetX：它是相对「事件目标」的坐标。
   * 鼠标落在内层 <svg> / <path> 上时，事件目标会变成那个子元素，
   * offsetX 跟着变成相对子元素的偏移，判断必然错位。
   * 统一取 currentTarget（这颗星的 <span>）的矩形自己算。
   */
  const rect = (ev.currentTarget as HTMLElement).getBoundingClientRect()
  return ev.clientX - rect.left < rect.width / 2 ? value - 0.5 : value
}`

/** ⑤ 内容与颜色的分级 */
export const codeContent = `/** 第 value 级显示什么：texts 优先，其次 character，最后才回落到图标 */
const itemContent = (value: number) => {
  const text = props.texts[value - 1] ?? props.character
  if (text) {
    return <span class={e('char')}>{text}</span>
  }
  return <KIcon name={props.icon || 'favorite-filling'} class={e('star')} />
}

/** 第 value 级的颜色：colors 越界时沿用最后一个，而不是回退默认色 */
const levelColor = (value: number): string | undefined => {
  if (!props.colors.length) return undefined
  return props.colors[Math.min(value - 1, props.colors.length - 1)]
}

/* 颜色写在 fill 层上 → 每颗星可以不同色（分级）；
   color 属性则通过根节点的 CSS 变量统一兜底 */
const rootStyle = computed(() => (props.color ? { '--k-rate-color': props.color } : {}))`

/** ⑥ 三种交互态：样式与事件的双保险 */
export const codeStates = `class={[
  b(),
  props.disabled && e('disabled'),
  props.readonly && e('readonly'),
]}

/* 样式层：disabled 变淡 + 禁用光标；readonly 只去掉「可点」的感觉，外观不变 */
&.k-rate__disabled { opacity: 0.6; }
&.k-rate__disabled .k-rate__item { cursor: not-allowed; transform: none; }
&.k-rate__readonly .k-rate__item { cursor: default; transform: none; }

/* 但样式拦不住事件：cursor: default 只改光标，点击照样会触发 onClick。
   所以每个 handler 里都要 early return —— 样式和事件两处都得管。 */
const handleClick = (value: number, ev: MouseEvent) => {
  if (props.disabled || props.readonly) return
  ...
}`
