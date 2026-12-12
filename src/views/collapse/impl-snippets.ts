/**
 * Collapse 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/collapse/index.tsx 保持一致。
 */

/** 1 手风琴不是"另一种模式"，而是"数组只留一个" */
export const codeAccordion = `/* 内部永远用数组表达"展开了哪些"，手风琴只是在写入时把数组截成 1 个 */
function normalizeKeys(value, accordion: boolean): Key[] {
  const arr = value == null ? [] : Array.isArray(value) ? value : [value]
  return accordion ? arr.slice(0, 1) : arr     // 手风琴：最多保留第一个
}

/* 好处：受控/非受控、单选/多选共用同一份状态模型。
   如果给手风琴单开一个 ref<string>，
   切换 accordion 时就要写两套同步逻辑，必然出现"切到手风琴后面板还开着两个" */`

/** 2 受控与非受控：一个 el 双向绑定，两种来源 */
export const codeControlled = `const innerKeys = ref(normalizeKeys(props.modelValue ?? props.defaultValue, props.accordion))

watch(() => props.modelValue, (val) => {
  if (val != null) innerKeys.value = normalizeKeys(val, props.accordion)
})

function toggle(key: Key) {
  const next = props.accordion
    ? (innerKeys.value.includes(key) ? [] : [key])   // 手风琴：点开新的就换掉旧的
    : innerKeys.value.includes(key)
      ? innerKeys.value.filter((k) => k !== key)
      : [...innerKeys.value, key]
  innerKeys.value = next
  emit('update:modelValue', props.accordion ? (next[0] ?? '') : next)
}

/* 注意 emit 的形态跟着模式变：手风琴发单值、多选发数组。
   这是为了贴合使用者的直觉（v-model 拿到的东西和模式一致），
   但内部永远是数组，避免两套状态 */`

/** 3 高度动画：为什么不能靠 height: auto */
export const codeHeight = `/* CSS 无法从 height: 0 过渡到 auto，内容一多就"啪"地直接出现。
   三种常见解法，各有代价：
   1. 读 scrollHeight 再显式设 height（需要 JS + 过渡结束后清成 auto）
   2. grid-template-rows: 0fr -> 1fr（纯 CSS，但老浏览器不支持）
   3. max-height 猜一个够大的值（简单，但内容超过上限会被截断、且动画速度不均） */

/* 本实现走的是方案 1 的变体：展开时把内容高度写成具体像素，
   过渡结束后再置为 auto —— 这样内容变化时高度还能自适应。
   代价是要处理"过渡中被再次点击"的竞态。 */`
