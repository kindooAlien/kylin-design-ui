<script setup lang="ts">
import { ref } from 'vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import { apiProps, apiEvents, apiSlots } from './api-data'
import {
  codeVisibility,
  codePosition,
  codeTeleport,
  codeLifecycle,
  codeArrow,
  codeAlwaysClosable,
  codeTransition,
  codeFlip,
  codeClamp,
} from './impl-snippets'

import BasicDemo from './demos/basic.vue'
import basicCode from './demos/basic.vue?raw'
import PlacementRingDemo from './demos/placement-ring.vue'
import placementRingCode from './demos/placement-ring.vue?raw'
import PlacementGridDemo from './demos/placement-grid.vue'
import placementGridCode from './demos/placement-grid.vue?raw'
import TriggerDemo from './demos/trigger.vue'
import triggerCode from './demos/trigger.vue?raw'
import AlwaysDemo from './demos/always.vue'
import alwaysCode from './demos/always.vue?raw'
import ClosableDemo from './demos/closable.vue'
import closableCode from './demos/closable.vue?raw'
import BorderRadiusDemo from './demos/border-radius.vue'
import borderRadiusCode from './demos/border-radius.vue?raw'
import ThemeDemo from './demos/theme.vue'
import themeCode from './demos/theme.vue?raw'
import SizeDemo from './demos/size.vue'
import sizeCode from './demos/size.vue?raw'
import ManualDemo from './demos/manual.vue'
import manualCode from './demos/manual.vue?raw'
import ContentSlotDemo from './demos/content-slot.vue'
import contentSlotCode from './demos/content-slot.vue?raw'
import RichContentDemo from './demos/rich-content.vue'
import richContentCode from './demos/rich-content.vue?raw'
import DisabledDemo from './demos/disabled.vue'
import disabledCode from './demos/disabled.vue?raw'
import EdgeFlipDemo from './demos/edge-flip.vue'
import edgeFlipCode from './demos/edge-flip.vue?raw'

/** 内容区两个页签：用例（默认）/ 实现原理 */
const tab = ref('demo')
</script>

<template>
  <section class="tooltip-demo">
    <h1>Tooltip 组件用例</h1>
    <p>文字提示气泡组件，支持多种触发方式与 12 个显示方位。</p>

    <KTab v-model="tab" class="tooltip-demo__tabs">
      <KTabPane k="demo" label="组件用例">
        <!-- 基础用法 -->
        <DemoBlock title="基础用法" description="默认 hover 触发、top 方向、light 主题。" :code="basicCode">
          <BasicDemo />
        </DemoBlock>

        <!-- 12 个方位：环绕布局 -->
        <DemoBlock
          title="12 个方位（环绕布局）"
          description="参考 Element Plus 风格，中间为目标元素，周围排列 12 个 placement。"
          :code="placementRingCode"
        >
          <PlacementRingDemo />
        </DemoBlock>

        <!-- 12 个 placement 平铺网格 -->
        <DemoBlock
          title="12 个方位（网格）"
          description="支持 top / bottom / left / right 及其 start / end 变体。"
          :code="placementGridCode"
        >
          <PlacementGridDemo />
        </DemoBlock>

        <!-- 触发方式 -->
        <DemoBlock title="触发方式" description="trigger: hover / click / manual。" :code="triggerCode">
          <TriggerDemo />
        </DemoBlock>

        <!-- 始终展示 -->
        <DemoBlock
          title="始终展示"
          description="always: 不受 trigger 控制，挂载即一直显示；disabled 仍然优先。"
          :code="alwaysCode"
        >
          <AlwaysDemo />
        </DemoBlock>

        <!-- 可关闭 -->
        <DemoBlock
          title="可关闭"
          description="closable: 面板右上角出现 ×，点击后隐藏；hover 模式下移出再移入会重新出现，always 模式可用实例方法 open() 重新打开。"
          :code="closableCode"
        >
          <ClosableDemo />
        </DemoBlock>

        <!-- 圆角自定义 -->
        <DemoBlock title="圆角自定义" description="borderRadius: 支持数字或字符串值。" :code="borderRadiusCode">
          <BorderRadiusDemo />
        </DemoBlock>

        <!-- 主题 -->
        <DemoBlock title="主题" description="theme: light / dark。" :code="themeCode">
          <ThemeDemo />
        </DemoBlock>

        <!-- 尺寸 -->
        <DemoBlock title="尺寸" description="size: small / middle / large。" :code="sizeCode">
          <SizeDemo />
        </DemoBlock>

        <!-- 手动触发 -->
        <DemoBlock
          title="手动触发（anchorRect）"
          description="trigger=manual + visible + anchorRect，常用于表格单元格、图表、虚拟节点。"
          :code="manualCode"
        >
          <ManualDemo />
        </DemoBlock>

        <!-- 插槽内容 -->
        <DemoBlock title="content 插槽" description="支持任意 HTML / 组件。" :code="contentSlotCode">
          <ContentSlotDemo />
        </DemoBlock>

        <!-- 富内容 -->
        <DemoBlock title="富内容示例" description="状态说明、快捷键提示等。" :code="richContentCode">
          <RichContentDemo />
        </DemoBlock>

        <!-- 禁用 -->
        <DemoBlock title="禁用" description="disabled 为 true 时不显示提示。" :code="disabledCode">
          <DisabledDemo />
        </DemoBlock>

        <!-- 边界翻转 -->
        <DemoBlock
          title="边界翻转"
          description="靠近视口边缘时，placement 会自动翻转，例如 top 翻为 bottom。"
          :code="edgeFlipCode"
        >
          <EdgeFlipDemo />
        </DemoBlock>

        <section class="tooltip-demo__api">
          <h2>API</h2>
          <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
        </section>
      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <!-- ==================== 01 分层 ==================== -->
        <h3 class="impl__h3">01 分层：Tooltip 管「显不显示」，Popper 管「显示在哪」</h3>
        <p class="impl__p">
          Tooltip 的难点不在样式，而在两件事：<b>什么时候显示</b>、<b>显示在哪个坐标</b>。
          这两件事的复用范围完全不同，所以拆成两层：
        </p>
        <table class="impl__table">
          <thead>
            <tr>
              <th>组件</th>
              <th>负责</th>
              <th>复用者</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>KTooltip</code></td>
              <td>触发方式（hover / click / manual）、可见性状态机、主题 / 尺寸 / 圆角、关闭按钮</td>
              <td>只给文字提示用</td>
            </tr>
            <tr class="is-active">
              <td><code>KPopper</code></td>
              <td>12 方向定位、自动翻转、视口夹取、Teleport、click outside、箭头偏移、滚动 / 内容变化重定位</td>
              <td>Dropdown、Select、DatePicker、Cascader、TreeSelect…</td>
            </tr>
          </tbody>
        </table>
        <p class="impl__p">
          这样拆的好处很直接：定位逻辑只写一遍，Dropdown 想去掉箭头、改宽度、换成点击外部关闭，
          都只是给 Popper 传不同 props；而 Tooltip 不需要知道任何坐标是怎么算出来的。
        </p>

        <!-- ==================== 02 可见性 ==================== -->
        <h3 class="impl__h3">02 可见性：所有输入合成一个 shouldShow</h3>
        <p class="impl__p">
          显示与否要同时考虑六件事，如果在每个事件里手写 <code>isShow = true / false</code>，
          组合起来必然漏掉某条路径（典型症状：点了关闭按钮，但移入又弹出来）。
          所以这里用 <b>computed 派生状态</b>，把六种输入压成一条优先级链：
        </p>
        <table class="impl__table">
          <thead>
            <tr>
              <th>优先级</th>
              <th>条件</th>
              <th>结果</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>1</td><td><code>disabled</code></td><td>永不显示</td></tr>
            <tr><td>2</td><td><code>closed</code>（点过关闭按钮）</td><td>本次不显示</td></tr>
            <tr><td>3</td><td><code>always</code></td><td>显示（锚点不可见时收起）</td></tr>
            <tr><td>4</td><td><code>trigger = hover / click</code></td><td>看悬浮 / 点击状态</td></tr>
            <tr><td>5</td><td><code>trigger = manual</code></td><td>完全由 <code>visible</code> 决定</td></tr>
          </tbody>
        </table>
        <p class="impl__p">
          两个细节值得记：<b>hover 关闭有 80ms 延迟</b>——鼠标从触发器往面板移动时会瞬时时离开触发器，
          立刻隐藏会"闪一下"；更重要的是<b>面板自己也要挂 enter / leave</b>：
          没有这一步，鼠标移向面板的途中就触发了离开逻辑，80ms 后面板已经消失，
          <code>closable</code> 的 × 永远点不到（这个 bug 是真机操作时暴露的，测试里也补了用例）。
        </p>
        <DocCode :code="codeVisibility" lang="ts" title="实现：可见性合成与 hover 保活" />

        <!-- ==================== 03 定位 ==================== -->
        <h3 class="impl__h3">03 定位算法：rect → 翻转 → 方向公式 → 边界夹取</h3>
        <p class="impl__p">
          定位只依赖四个数：触发元素的 <code>rect</code>、面板的 <code>offsetWidth / offsetHeight</code>、
          视口尺寸 <code>documentElement.clientWidth / clientHeight</code>。然后四步走：
        </p>
        <ol class="impl__list is-ordered">
          <li><b>取 rect</b>：优先 <code>anchorRect</code>（manual 模式，用于表格单元格、图表、虚拟节点），
            否则读 <code>triggerRef.getBoundingClientRect()</code>。</li>
          <li><b>自动翻转</b>：算出当前方向的剩余空间，<code>need = 面板高 + 间距 + 边距</code>。
            当前方向放不下、对侧更宽敞就换成对侧；<b>两边都够用则保持不动</b>——这一条是防抖的关键，
            否则在临界位置会来回翻。</li>
          <li><b>方向公式</b>：居中方向是「两中心对齐」（<code>left = rect.left + rect.width / 2 - pw / 2</code>），
            <code>start / end</code> 变体是「边缘对齐」（左边缘 / 右边缘）。四个方向族共 12 个分支，公式同构。</li>
          <li><b>边界夹取</b>：算完再夹到 <code>[margin, 视口 - margin - 面板尺寸]</code>。
            不是缩放容器、也不是让面板跑出屏幕，而是整体平移回来。</li>
        </ol>
        <DocCode :code="codePosition" lang="ts" title="实现：定位主流程（完整版见 popper/index.tsx）" />
        <p class="impl__p">
          还有一个容易被忽略的细节：面板是 <code>v-if</code> 控制的，
          刚挂载时还没有宽高可量。所以用 <code>positioned</code> 标记——没算完位置前
          <code>visibility: hidden</code>，算完再显示，避免面板先在 <code>(0, 0)</code> 闪一下再跳过去。
        </p>

        <!-- ==================== 04 Teleport ==================== -->
        <h3 class="impl__h3">04 为什么必须 Teleport 到 body + 用 fixed</h3>
        <p class="impl__p">三个理由，每一个都够单独把面板搞坏：</p>
        <ul class="impl__list">
          <li><b>父级 <code>overflow: hidden</code> 会裁掉面板。</b>放在 Table 单元格、滚动列表、折叠面板里的提示最容易被裁成半个。</li>
          <li><b>父级有 <code>transform / filter / contain</code> 会创建新的包含块。</b>此时子元素的
            <code>position: fixed</code> 不再相对视口，而是相对那个祖先——这是最隐蔽的坑，
            而动画、缩放、毛玻璃效果恰好都会加这些属性。</li>
          <li><b>父级的 z-index 层叠上下文会限制面板层级。</b>弹层跑到别的卡片下面去了，通常就是这个原因。</li>
        </ul>
        <p class="impl__p">
          而 <code>fixed</code> + <code>getBoundingClientRect()</code> 是天生一对：
          两者都用<b>视口坐标</b>，所以不需要沿着 <code>offsetParent</code> 一层层累加偏移量。
          代价是面板脱离了原来的层叠上下文，必须显式给 <code>z-index</code>（Tooltip 给的是 2200）。
        </p>
        <DocCode :code="codeTeleport" lang="vue" title="实现：Teleport + fixed + 首帧隐藏" />

        <!-- ==================== 05 生命周期 ==================== -->
        <h3 class="impl__h3">05 什么时候重算：五种触发源</h3>
        <ul class="impl__list">
          <li><b>显示时</b>：<code>visible</code> 变化 → <code>nextTick(calcPosition)</code>。面板是 v-if 的，
            必须等 DOM 就绪才有尺寸。</li>
          <li><b>内容变化</b>：<code>MutationObserver</code> 观察面板子树（文案换行、图片撑开、子组件异步渲染）。
            只在可见期间观察（Transition 的 <code>onEnter</code> 挂上、<code>onAfterLeave</code> 断开）。</li>
          <li><b>点击外部</b>：<code>pointerdown</code> + <b>捕获阶段</b>。因为 Dialog / Drawer 会在<b>冒泡阶段</b>
            <code>stopPropagation</code>（防误触遮罩），冒泡阶段监听收不到弹层内部的点击，捕获阶段不受拦截。</li>
          <li><b>滚动</b>：<code>scroll</code> 事件<b>不冒泡</b>，但会在 <code>document</code> 上<b>捕获</b>到，
            所以必须 <code>{ capture: true, passive: true }</code>，才能收到页面里任意滚动容器（不是 window）的滚动。</li>
          <li><b>窗口 resize</b>：直接监听 <code>window</code>。</li>
        </ul>
        <DocCode :code="codeLifecycle" lang="ts" title="实现：定位时机与事件挂载" />
        <p class="impl__p">
          滚动和 resize 会高频触发，直接在里面量尺寸就是<b>布局抖动</b>：
          所以统一走 <code>requestAnimationFrame</code> 合并，一帧最多重算一次。
        </p>

        <!-- ==================== 06 箭头 ==================== -->
        <h3 class="impl__h3">06 箭头：只移动箭头，不移动面板</h3>
        <p class="impl__p">
          面板被边界夹住时会偏离触发器中心（比如触发器贴着屏幕右边，面板整体左移）。
          如果箭头固定画在面板正中间，它就不再指向触发器了。做法是算一个偏移量
          <code>触发器中心 - 面板中心</code>，把它夹在面板宽度内，只让箭头横向滑动：
        </p>
        <DocCode :code="codeArrow" lang="ts" title="实现：箭头偏移与夹取" />

        <!-- ==================== 07 动画 ==================== -->
        <h3 class="impl__h3">附：边界反转（flip）的判断依据与算法</h3>
        <p class="impl__p">
          面板靠近视口边缘要不要翻到对侧，不是一个 if 能拍出来的。
          Popper 的做法是<b>先量四个方向的可用空间，再和「面板需要占的空间」比较</b>，然后走三个分支。
        </p>
        <p class="impl__p">
          判断依据：<code>space[dir]</code> 是该方向从触发器边缘到视口边缘的距离，
          <code>need = 面板高度 + gap + margin</code>，两者比较决定翻不翻。
        </p>
        <DocCode :code="codeFlip" lang="ts" title="算法：三支决策" />
        <ul class="impl__list">
          <li><b>分支 1</b>：当前方向不够、对侧够 → 翻（最常见）；</li>
          <li><b>分支 2</b>：两侧都不够但对侧更宽敞 → 也翻，至少露出更多内容；</li>
          <li><b>分支 3</b>：两侧都够 → <b>不动</b>。这是<b>防抖关键</b>：否则临界位置会随 1px 滚动来回翻。</li>
        </ul>
        <p class="impl__p">
          细节：翻转只改方向、<b>不改对齐变体</b>（<code>bottom-start</code> → <code>top-start</code>），
          否则面板会横向跳位。另外 flip 解决「朝哪边」、<b>clamp 解决「落在哪」</b>，两者必须配合。
        </p>
        <DocCode :code="codeClamp" lang="ts" title="兜底：夹取与箭头补偿" />


        <h3 class="impl__h3">07 动画：缩放原点要跟着方位走</h3>
        <p class="impl__p">
          Tooltip 用的是「缩放 + 淡入」。关键不在于动画本身，而在于
          <code>transform-origin</code>：<code>bottom</code> 方位的面板应该<b>从顶边</b>长出来，
          <code>top</code> 方位的从底边，左右同理。否则无论出现在哪，都像从屏幕中心缩放过去，很违和。
        </p>
        <DocCode :code="codeTransition" lang="scss" title="实现：按方位设置缩放原点" />

        <!-- ==================== 08 always / closable ==================== -->
        <h3 class="impl__h3">08 always 与 closable 的实现（后加的两个能力）</h3>
        <p class="impl__p">
          <b>always 只多一行判断，代价藏在滚动里。</b>面板一旦常驻，就必须跟着锚点走：
          实测发现滚动时面板会「掉队」——KPopper 的 scroll 监听要 <code>scrollFollow</code> 才挂，
          面板坐标停在弹出时的位置（实测 <code>top=1518px</code>，而视口只有 944px）。
          所以 Tooltip 默认透传 <code>scrollFollow=true</code>，并给重定位加了 rAF 合并。
          另外常驻面板在锚点滚出视口后会被 clamp 在屏幕边缘「飘」着，
          因此用 <code>IntersectionObserver</code> 观察锚点，不可见就把提示一起收起来。
        </p>
        <p class="impl__p">
          <b>closable 的难点是「关闭之后什么时候允许再出现」。</b>
          用 <code>closed</code> 标记当前展示周期已关闭，再按触发方式决定重置时机：
        </p>
        <table class="impl__table">
          <thead>
            <tr>
              <th>触发方式</th>
              <th>关闭后如何再次显示</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><code>hover</code></td><td>移出再移入（<code>onEnter</code> 重置），算新的一轮展示周期</td></tr>
            <tr><td><code>click</code></td><td>下一次点击直接「重新打开」，而不是又被 toggle 成关</td></tr>
            <tr><td><code>manual</code></td><td>外部把 <code>visible</code> 置 true 时重置</td></tr>
            <tr><td><code>always</code></td><td>保持关闭，直到调用 <code>open()</code> 或 <code>always</code> 重新置 true</td></tr>
          </tbody>
        </table>
        <p class="impl__p">
          还有两个必须处理的细节：关闭按钮的点击要 <code>stopPropagation</code>，
          否则 click 触发模式下这次点击会冒泡到触发器、被当成一次 toggle 又把面板打开；
          另外面板要挂 hover 保活，否则鼠标够不到那个 ×。
        </p>
        <DocCode :code="codeAlwaysClosable" lang="ts" title="实现：常驻、锚点可见性、关闭周期" />

        <!-- ==================== 09 面试速记 ==================== -->
        <h3 class="impl__h3">09 面试速记：能被追问的 8 个问题</h3>
        <dl class="impl__qa">
          <dt>Q1 tooltip 怎么定位？</dt>
          <dd>读触发元素的 <code>getBoundingClientRect()</code>，按方位套公式（居中是两中心对齐、start/end 是边缘对齐），再用视口尺寸做翻转与夹取。</dd>

          <dt>Q2 为什么把面板 Teleport 到 body？</dt>
          <dd>躲开父级 <code>overflow: hidden</code> 裁剪、<code>transform</code> 造成的包含块改变、以及父级 z-index 层叠上下文限制。</dd>

          <dt>Q3 为什么用 fixed 而不是 absolute？</dt>
          <dd><code>fixed</code> 与 <code>getBoundingClientRect()</code> 都用视口坐标，不需要沿 <code>offsetParent</code> 累加偏移；代价是要自己管 z-index。</dd>

          <dt>Q4 报靠近屏幕边缘怎么办？</dt>
          <dd>自动翻转（当前方向放不下换对侧，两边都够就不动防抖）+ 边界夹取（整体平移回可视区，箭头单独偏移保持指向）。</dd>

          <dt>Q5 滚动时面板怎么跟随？为什么用捕获阶段？</dt>
          <dd><code>scroll</code> 不冒泡但会捕获到 document，所以 <code>{ capture: true }</code> 才能收到任意内部滚动容器；并用 rAF 合并高频事件。</dd>

          <dt>Q6 click outside 为什么挂 <code>pointerdown</code> 捕获而不是 click 冒泡？</dt>
          <dd>弹层组件常在中途 <code>stopPropagation</code> 阻止冒泡；捕获阶段先拿到事件，且 <code>pointerdown</code> 比 <code>click</code> 更早、体验更自然。</dd>

          <dt>Q7 面板内容变了位置不对怎么处理？</dt>
          <dd><code>MutationObserver</code> 观察面板子树，变化后 <code>nextTick</code> 重算；只在可见期观察，离场动画结束就断开。</dd>

          <dt>Q8 tooltip 和 popover 的区别？</dt>
          <dd>tooltip 只读、不可交互，鼠标一离开就收起；popover 内容可交互，需要面板 hover 保活、点击面板内部不关闭、通常点外部才关。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.tooltip-demo {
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

    &.is-ordered li {
      margin: 8px 0;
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
