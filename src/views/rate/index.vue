<script setup lang="ts">
import { ref } from 'vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import KIcon from '@/components/icon/index'
import DocCode from '@/components/doc-code.vue'
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import { apiProps, apiEmits } from './api-data'
import { codeFill, codeStyle, codeHover, codeResolve, codeContent, codeStates } from './impl-snippets'

import BasicDemo from './demos/basic.vue'
import DisabledDemo from './demos/disabled.vue'
import HalfDemo from './demos/half.vue'
import SizeDemo from './demos/size.vue'
import ColorDemo from './demos/color.vue'
import CharacterDemo from './demos/character.vue'
import IconDemo from './demos/icon.vue'
import LevelDemo from './demos/level.vue'
import ReadonlyDemo from './demos/readonly.vue'
import basicCode from './demos/basic.vue?raw'
import disabledCode from './demos/disabled.vue?raw'
import halfCode from './demos/half.vue?raw'
import sizeCode from './demos/size.vue?raw'
import colorCode from './demos/color.vue?raw'
import characterCode from './demos/character.vue?raw'
import iconCode from './demos/icon.vue?raw'
import levelCode from './demos/level.vue?raw'
import readonlyCode from './demos/readonly.vue?raw'

/** 内容区两个页签：用例（默认）/ 实现原理 */
const tab = ref('demo')
</script>

<template>
  <section class="rate-demo">
    <h1>Rate 组件用例</h1>
    <p>用于快捷的星级评价，v-model 绑定评分数值，悬浮预览、点击选中，支持半星与自定义尺寸。</p>

    <KTab v-model="tab" class="rate-demo__tabs">
      <KTabPane k="demo" label="组件用例">
        <DemoBlock title="基础用法" description="点击星星完成评分（1 起），悬浮时预览效果；v-model 双向绑定当前数值。" :code="basicCode">
          <BasicDemo />
        </DemoBlock>

        <DemoBlock title="禁用" description="disabled 后不可交互，仅展示当前评分。" :code="disabledCode">
          <DisabledDemo />
        </DemoBlock>

        <DemoBlock
          title="半星评分"
          description="allow-half 开启后：悬浮到星星左半部分记 0.5 分、右半部分记整分；选中态以宽度截取的填充星展示半颗效果（如图中 3.5 分）。"
          :code="halfCode"
        >
          <HalfDemo />
        </DemoBlock>

        <DemoBlock title="尺寸" description="通过 size 属性设置图标尺寸（px），可按场景选用小/中/大号。" :code="sizeCode">
          <SizeDemo />
        </DemoBlock>

        <DemoBlock
          title="自定义颜色"
          description="通过 color 属性自定义选中星星的填充色（任意 CSS 颜色值）；不传时使用内置金黄，配合 allow-half 可展示对应颜色的半星。"
          :code="colorCode"
        >
          <ColorDemo />
        </DemoBlock>

        <DemoBlock
          title="自定义字符"
          description="character 传入单个字符后以文字替代星星展示（支持字母、中文等），半星、颜色、尺寸能力照常可用；第二个例子展示了与 allow-half 和 color 的组合。"
          :code="characterCode"
        >
          <CharacterDemo />
        </DemoBlock>

        <DemoBlock
          title="自定义图标"
          description="icon 传入 iconfont 图标名后以该图标替代星星展示（如图中的 good / fabulous），half、color 等能力照常可用；未传时使用默认星星。"
          :code="iconCode"
        >
          <IconDemo />
        </DemoBlock>

        <DemoBlock
          title="分级字符与颜色"
          description="texts 按等级传入不同字符（如优良中差），colors 按等级传入不同填充色；悬浮预览时同样按等级切换字符与颜色。"
          :code="levelCode"
        >
          <LevelDemo />
        </DemoBlock>

        <DemoBlock
          title="只读"
          description="readonly 后保持完整颜色视觉，仅不可交互（无悬浮预览与点击）；适合详情页展示历史评分。与 disabled 的区别是 readonly 不改变外观。"
          :code="readonlyCode"
        >
          <ReadonlyDemo />
        </DemoBlock>

        <!-- API 文档 -->
        <section class="rate-demo__api">
          <h2>API</h2>
          <APITable :props="apiProps" :emits="apiEmits" :slots="[]" />
        </section>
      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <!-- ==================== 01 核心思路 ==================== -->
        <h3 class="impl__h3">01 核心思路：一颗星 = 两层叠加 + 宽度截断</h3>
        <p class="impl__p">
          半星是评分组件的第一个难点。常见的三种做法各有代价：
        </p>
        <table class="impl__table">
          <thead>
            <tr>
              <th>做法</th>
              <th>问题</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>准备一套「半星图标」资源</td>
              <td>只能支持 0.5 这一种精度；换自定义字符 / 自定义图标时这套资源就失效了</td>
            </tr>
            <tr>
              <td>用 <code>linear-gradient</code> 给图标做两色渐变</td>
              <td>渐变是背景，压不住字体图标；且分界线不好精确对齐</td>
            </tr>
            <tr class="is-active">
              <td>两层叠加 + 上层宽度截断</td>
              <td>精度任意（percent 是连续值）、不需要额外资源、自定义字符与图标同样适用</td>
            </tr>
          </tbody>
        </table>
        <p class="impl__p">
          本组件用的是第三种：<b>底层画一颗灰色满星，上层再画一颗同样的彩色星</b>，
          上层的容器 <code>width</code> 设成 <code>percent%</code> 并 <code>overflow: hidden</code>，
          被裁掉的那部分露出来就是「半颗」。
        </p>

        <div class="impl__split">
          <div class="impl__split-panel">
            <div class="impl__star-box">
              <KIcon name="favorite-filling" :size="36" class="impl__star-base" />
            </div>
            <p class="impl__split-label">① 底层：灰色满星<br />（永远渲染，尺寸稳定）</p>
          </div>
          <div class="impl__split-panel">
            <div class="impl__star-box">
              <span class="impl__star-clip">
                <KIcon name="favorite-filling" :size="36" class="impl__star-top" />
              </span>
            </div>
            <p class="impl__split-label">② 上层：彩色星，宽 50%<br />（虚线是裁剪边界）</p>
          </div>
          <div class="impl__split-panel">
            <div class="impl__star-box">
              <KIcon name="favorite-filling" :size="36" class="impl__star-base" />
              <span class="impl__star-clip">
                <KIcon name="favorite-filling" :size="36" class="impl__star-top" />
              </span>
            </div>
            <p class="impl__split-label">③ 叠加结果：半颗星<br />= 3.5 分里的那个 .5</p>
          </div>
        </div>

        <p class="impl__p">
          几个必须对齐的细节：两层必须是<b>同一份内容</b>（同一个图标或同一个字符）、
          <b>同一套盒子尺寸</b>。<code>position: absolute</code> + <code>height: 100%</code> 保证位置重合；
          自定义字符模式还要额外加 <code>line-height: 1</code>，否则上下两层的基线不一致，
          半颗的位置会偏几像素。
        </p>
        <DocCode :code="codeFill" lang="vue" title="实现：双层渲染 + 宽度截断" />
        <DocCode :code="codeStyle" lang="scss" title="实现：填充层样式（overflow 才是「半颗」的关键）" />

        <!-- ==================== 02 填充比例 ==================== -->
        <h3 class="impl__h3">02 填充比例：一颗星就是一个「1 分」的容器</h3>
        <p class="impl__p">
          因为一颗星代表 1 分，所以填充比例可以直接算：
          <code>diff = 显示值 - (星序号 - 1)</code>；<code>diff ≤ 0</code> 全不亮、
          <code>diff ≥ 1</code> 全亮、中间值乘 100 就是百分比。3.5 分时第 4 颗星的
          <code>diff = 3.5 - 3 = 0.5</code> → <code>width: 50%</code>。
        </p>
        <p class="impl__p">
          这个写法顺带说明了两件事：<b>①</b> 精度不受限制 —— 想支持 0.1 分精度，
          只要让 <code>resolveValue</code> 算出更细的值，渲染层一行都不用改；
          <b>②</b> 未亮的星（<code>percent === 0</code>）连上层节点都不渲染，少一层 DOM。
        </p>

        <!-- ==================== 03 数值模型 ==================== -->
        <h3 class="impl__h3">03 数值模型：hover 只是预览，绝不碰 modelValue</h3>
        <p class="impl__p">
          悬浮时星星要「跟着鼠标亮」，但<b>不能写成改 <code>modelValue</code></b>。原因有两个：
          鼠标划过 5 颗星会触发几十次 <code>change</code>，父组件受不了；
          而且父组件没接 <code>v-model</code> 时组件会「自己变值」，这违反受控组件的约定。
        </p>
        <p class="impl__p">
          所以做了两个值：<code>hoverValue</code>（内部临时预览态，<code>null</code> 表示没悬浮）与
          <code>modelValue</code>（正式评分），显示时取
          <code>displayValue = hoverValue ?? modelValue</code>。点击才 <code>emit</code>，且只 emit 不自改。
        </p>
        <p class="impl__p">
          两个事件细节：预览用 <code>mousemove</code> 而不是 <code>mouseenter</code>
          ——鼠标在同一颗星内从左侧移到右侧，预览要从 3.5 实时变成 4；
          而清空预览的 <code>mouseleave</code> 挂在<b>根元素</b>上，挂在每颗星上会在星星之间移动时瞬间闪回正式值。
        </p>
        <DocCode :code="codeHover" lang="ts" title="实现：预览值、显示值与点击提交" />

        <!-- ==================== 04 半星判定 ==================== -->
        <h3 class="impl__h3">04 半星判定：为什么不能用 offsetX</h3>
        <p class="impl__p">
          判断「点在星星的左半边还是右半边」时，很自然会想到 <code>event.offsetX</code>。
          但它是相对<b>事件目标</b>的坐标：鼠标落在内层 <code>&lt;svg&gt;</code> /
          <code>&lt;path&gt;</code> 上时，事件目标会变成那个子元素，<code>offsetX</code>
          也跟着变成相对子元素的偏移，判断必然错位（表现为"明明点左半边却给了整分"）。
        </p>
        <p class="impl__p">
          正确做法是统一取 <code>currentTarget</code>（这颗星的 <code>&lt;span&gt;</code>）的
          <code>getBoundingClientRect()</code>，再用 <code>clientX - rect.left</code> 比较中点。
          <code>clientX</code> 是视口坐标，与事件目标是谁无关。
        </p>
        <DocCode :code="codeResolve" lang="ts" title="实现：半星判定" />

        <!-- ==================== 05 内容与颜色 ==================== -->
        <h3 class="impl__h3">05 内容与分级：三层优先级 + 越界取末位</h3>
        <p class="impl__p">
          展示内容有三级优先级：<code>texts[value - 1]</code>（按等级换字，如优良中差）→
          <code>character</code>（统一自定义字符）→ 图标（<code>icon</code> 指定的 iconfont 名，
          缺省 <code>favorite-filling</code>）。
        </p>
        <p class="impl__p">
          颜色也有两级：<code>colors[value - 1]</code> 按等级逐颗上色，
          <b>越界时沿用最后一个</b>（比如只给 3 个颜色、共 5 颗星，第 4、5 颗用第 3 个色），
          而不是报错或回退默认色；<code>color</code> 则通过根节点的 CSS 变量
          <code>--k-rate-color</code> 统一兜底。颜色写在<b>上层填充层</b>上，
          这也正是每颗星能不同色的原因。
        </p>
        <DocCode :code="codeContent" lang="vue" title="实现：内容优先级与分级颜色" />

        <!-- ==================== 06 交互态 ==================== -->
        <h3 class="impl__h3">06 三种交互态：样式与事件要双保险</h3>
        <p class="impl__p">
          <code>disabled</code> 与 <code>readonly</code> 的区别是「外观」：
          disabled 整体降透明度（0.6）+ 禁用光标；readonly 保持完整颜色，只去掉手型光标与悬浮放大
          —— 后者适合详情页展示历史评分，既不误导用户"能点"，也不显得像坏了。
        </p>
        <p class="impl__p">
          但要注意：<b>样式拦不住事件</b>。<code>cursor: default</code> 只改光标，
          点击照样会触发 <code>onClick</code>。所以每个 handler 里都要
          <code>if (disabled || readonly) return</code>，两处都得管。
        </p>
        <DocCode :code="codeStates" lang="vue" title="实现：态修饰符 + 事件 early return" />

        <!-- ==================== 07 取舍 ==================== -->
        <h3 class="impl__h3">07 已知取舍（以及面试官可能追问的地方）</h3>
        <ul class="impl__list">
          <li><b>没有键盘操作与无障碍语义</b>：没加 <code>tabindex</code> / <code>role</code> / <code>aria-label</code>，
            键盘用户与读屏器无法评分。标准做法是 <code>role="radiogroup"</code> +
            每颗星 <code>role="radio"</code> + 左右方向键调节。</li>
          <li><b>没有 <code>allowClear</code></b>：点同一颗星不会清零（Element Plus / antd 都有这个能力）。</li>
          <li><b>步进固定 0.5</b>：渲染层其实支持任意比例，但交互层写死了半星判断，没有暴露 <code>step</code>。</li>
          <li><b>触屏没有预览</b>：预览依赖 <code>mousemove</code>，移动端是直接点击生效（这也是大多数评分组件的行为）。</li>
          <li><b>半星是「视觉截断」</b>：如果图标本身左右不对称，半颗看起来会略微偏；换成自定义字符（尤其是汉字）时更明显。</li>
        </ul>

        <!-- ==================== 08 面试速记 ==================== -->
        <h3 class="impl__h3">08 面试速记：能被追问的 6 个问题</h3>
        <dl class="impl__qa">
          <dt>Q1 半星怎么实现？</dt>
          <dd>两层叠加：底层灰色满星常驻，上层彩色星容器 <code>width: percent%</code> + <code>overflow: hidden</code> 裁出半颗。不用半星图标资源，所以精度任意、自定义字符与图标同样适用。</dd>

          <dt>Q2 为什么悬浮预览不改 <code>modelValue</code>？</dt>
          <dd>受控组件只 emit 不自改；悬浮改值会造成 <code>change</code> 事件风暴，且父组件没接 v-model 时值会"自己变"。用 <code>hoverValue</code> 做预览、<code>displayValue = hover ?? modelValue</code>。</dd>

          <dt>Q3 <code>offsetX</code> 有什么坑？</dt>
          <dd>它是相对「事件目标」的坐标，鼠标落在 <code>svg / path</code> 等子元素上时会偏。要用 <code>currentTarget.getBoundingClientRect()</code> 配 <code>clientX</code> 自己算。</dd>

          <dt>Q4 怎么支持 0.1 分精度？</dt>
          <dd>渲染层已经是连续百分比，不用改；只改交互层的取值逻辑（按横向位置比例算，而不是二分左右半区）。</dd>

          <dt>Q5 <code>disabled</code> 和 <code>readonly</code> 有什么区别？</dt>
          <dd>disabled 改变外观（降透明度 + 禁用光标）；readonly 外观完全正常，只是不可交互。两者都要在事件里 early return，光改样式拦不住点击。</dd>

          <dt>Q6 要做无障碍怎么改？</dt>
          <dd><code>role="radiogroup"</code> + 每颗星 <code>role="radio"</code> 与 <code>aria-checked</code>，容器 <code>tabindex=0</code> 监听左右方向键增减分值，并补 <code>aria-label</code> 描述当前评分。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.rate-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin-bottom: 16px;
    color: var(--k-color-text-secondary);
  }

  &__tabs {
    margin-bottom: 24px;
  }

  &__api {
    margin-top: 24px;

    h2 {
      margin-bottom: 12px;
    }
  }
}

/* 原有示例容器的样式（与 demo 内部类名对应） */
.rate-demo .demo-rate {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rate-demo .demo-rate--sizes {
  align-items: center;
}

.rate-demo .demo-rate--colors {
  flex-direction: column;
  align-items: flex-start;
}

.rate-demo .demo-rate--chars {
  flex-direction: column;
  align-items: flex-start;
}

.rate-demo .demo-rate--icons {
  flex-direction: column;
  align-items: flex-start;
}

.rate-demo .demo-rate--readonly {
  flex-direction: column;
  align-items: flex-start;
}

.rate-demo .demo-rate__tip {
  color: var(--k-color-text-tertiary, #999);
  font-size: 13px;
}

/* ==================== 实现原理页排版 ==================== */
.impl {
  &__h3 {
    margin: 32px 0 12px;
    padding-left: 10px;
    font-size: 15px;
    font-weight: 600;
    line-height: 22px;
    border-left: 3px solid var(--k-color-primary);

    &:first-child {
      margin-top: 16px;
    }
  }

  &__p {
    margin: 0 0 12px;
    font-size: 13.5px;
    line-height: 1.9;
    color: var(--k-color-text);
  }

  &__list {
    margin: 0 0 12px;
    padding-left: 20px;

    li {
      margin: 6px 0;
      font-size: 13.5px;
      line-height: 1.9;
      color: var(--k-color-text);
    }
  }

  &__p,
  &__list {
    code {
      padding: 1px 5px;
      margin: 0 1px;
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: 12.5px;
      color: var(--k-color-primary);
      background: var(--k-color-bg-secondary);
      border-radius: 4px;
    }
  }

  &__table {
    width: 100%;
    margin: 4px 0 14px;
    border-collapse: collapse;
    font-size: 12.5px;

    th,
    td {
      padding: 8px 10px;
      text-align: left;
      line-height: 1.7;
      border: 1px solid var(--k-color-border);
      color: var(--k-color-text);
    }

    th {
      font-weight: 600;
      background: var(--k-color-bg-secondary);
      color: var(--k-color-text-secondary);
    }

    tr.is-active td {
      background: var(--k-color-primary-light);
      font-weight: 600;
    }

    code {
      padding: 1px 4px;
      font-family: 'SFMono-Regular', Consolas, Menlo, monospace;
      font-size: 12px;
      background: var(--k-color-bg-secondary);
      border-radius: 3px;
    }
  }

  /* 两层叠加示意图 */
  &__split {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    padding: 16px;
    margin-bottom: 12px;
    background: var(--k-color-bg-secondary);
    border: 1px solid var(--k-color-border);
    border-radius: 8px;
  }

  &__split-panel {
    display: flex;
    flex: 1 1 160px;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }

  &__star-box {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 38px;
  }

  &__star-base {
    color: var(--k-color-border);
  }

  /* 上层裁剪区：只占左半边，溢出部分被裁掉，虚线标出裁剪边界 */
  &__star-clip {
    position: absolute;
    top: 0;
    left: 0;
    width: 50%;
    height: 100%;
    overflow: hidden;
    border-right: 1px dashed var(--k-color-error);
  }

  /* 内部图标仍按原尺寸排版（不能被压缩到 50% 宽） */
  &__star-top {
    position: absolute;
    top: 50%;
    left: 0;
    transform: translateY(-50%);
    color: #ffc53d;
  }

  &__split-label {
    margin: 0;
    font-size: 12px;
    line-height: 1.7;
    text-align: center;
    color: var(--k-color-text-secondary);
  }

  &__qa {
    margin: 0 0 12px;

    dt {
      margin-top: 14px;
      font-size: 13.5px;
      font-weight: 600;
      line-height: 1.9;
      color: var(--k-color-text);
    }

    dd {
      margin: 4px 0 0;
      padding-left: 12px;
      font-size: 13.5px;
      line-height: 1.9;
      color: var(--k-color-text-secondary);
      border-left: 2px solid var(--k-color-border);

      code {
        padding: 1px 5px;
        font-family: 'SFMono-Regular', Consolas, Menlo, monospace;
        font-size: 12.5px;
        color: var(--k-color-primary);
        background: var(--k-color-bg-secondary);
        border-radius: 4px;
      }
    }
  }
}
</style>
