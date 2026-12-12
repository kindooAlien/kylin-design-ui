/** Icon 实现原理片段 */

/** 1 字体图标：一个 class 就是一个字形 */
export const codeFont = `/* iconfont 的本质：把字形放进自定义字体，
   <i class="k-icon icon-success"> 通过 ::before 的 content 指向对应码位 */
<i class={['k-icon', \`icon-\${props.name}\`]} />

/* 相比 SVG 组件：字体图标体积小、天然随文字排版；
   代价是不支持多色、无法按路径动画，且图标名拼错时静默不显示（没有编译期校验） */

/* name 不带 icon- 前缀是刻意的：调用方只写语义名（success），
   前缀由组件补，避免业务里出现两种写法混用 */`

/** 2 颜色与尺寸：继承 currentColor */
export const codeColor = `/* 默认走 currentColor：图标颜色永远跟随所在文本的颜色，
   不需要为每种按钮/标签的颜色各配一遍图标色 */
color: props.color ?? 'currentColor'

/* 尺寸同理，默认继承 font-size；传 size 才覆盖 */
style={{ fontSize: props.size ? (typeof props.size === 'number' ? \`\${props.size}px\` : props.size) : undefined }}

/* size 同时接受数字与 CSS 字符串：
   数字是"px 快捷写法"，字符串留给 em / rem / calc 这类相对值 */`
