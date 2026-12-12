<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codePopper, codeHover, codeContextMenu, codeTrigger, codeClose, codeFlip, codeClamp } from './impl-snippets'
import BasicDemo from './demos/basic.vue'
import TriggerDemo from './demos/trigger.vue'
import PlacementDemo from './demos/placement.vue'
import ItemStateDemo from './demos/item-state.vue'
import OverlayDemo from './demos/overlay.vue'
import DisabledDemo from './demos/disabled.vue'
import basicCode from './demos/basic.vue?raw'
import triggerCode from './demos/trigger.vue?raw'
import placementCode from './demos/placement.vue?raw'
import itemStateCode from './demos/item-state.vue?raw'
import overlayCode from './demos/overlay.vue?raw'
import disabledCode from './demos/disabled.vue?raw'
import { apiProps, apiEvents, apiSlots } from './api-data'

const tab = ref("demo")
</script>

<template>
  <section class="dropdown-demo">
    <h1>Dropdown 组件用例</h1>
    <p>
    向下弹出的动作菜单；基于 KPopper 实现定位与视口翻转保护，
    支持 hover / 点击 / 右键三种触发方式与自定义面板。
    </p>
    <KTab v-model="tab" class="dd-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="悬浮触发展开菜单，点击菜单项触发 click 事件并自动收起。" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="触发方式" description="trigger 支持 hover（悬浮）、click（点击）、contextmenu（右键弹出并定位到鼠标位置）。" :code="triggerCode">
      <TriggerDemo />
    </DemoBlock>

    <DemoBlock title="弹出位置" description="placement 支持 12 个方向，空间不足时自动翻转；常用方向示例如下。" :code="placementCode">
      <PlacementDemo />
    </DemoBlock>

    <DemoBlock title="菜单项状态" description="menu 项支持 icon 图标、disabled 禁用、danger 危险态（红色）、divided 分隔线。" :code="itemStateCode">
      <ItemStateDemo />
    </DemoBlock>

    <DemoBlock title="自定义面板" description="使用 #overlay 插槽完全自定义下拉面板内容，openChange 可同步显隐状态。" :code="overlayCode">
      <OverlayDemo />
    </DemoBlock>

    <DemoBlock title="禁用" description="disabled 后不响应任何触发方式。" :code="disabledCode">
      <DisabledDemo />
    </DemoBlock>

    <!-- API 文档 -->
    <section class="dropdown-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 定位完全交给 KPopper</h3>
        <p class="impl__p">
          Dropdown 不算任何坐标：<code>placement</code> / <code>teleported</code> /
          <code>zIndex</code> / <code>triggerRef</code> 全部透传给 KPopper。
          12 方向、自动翻转、边界夹取、滚动重定位都是 Popper 的既有能力，
          这里只关心「什么时候开、什么时候关」。
        </p>
        <DocCode :code="codePopper" lang="ts" title="复用：定位层" />

        <h3 class="impl__h3">02 hover 触发的两个痛点</h3>
        <p class="impl__p">
          <b>痛点一：</b>鼠标从触发元素移到面板要经过一段空白，立刻关闭会"手还没到就没了"，
          所以要 <code>HOVER_CLOSE_DELAY</code>（100ms）延迟关闭。
          <b>痛点二：</b>面板自己必须挂 enter/leave 保活，否则定时器照样把它关掉，
          表现为"下拉菜单里的项根本点不到"。
        </p>
        <DocCode :code="codeHover" lang="ts" title="痛点：延迟关闭与面板保活" />

        <h3 class="impl__h3">03 contextmenu：锚点是鼠标坐标，不是元素</h3>
        <p class="impl__p">
          右键菜单要出现在"鼠标所在位置"，所以给 Popper 传一个
          <b>零尺寸的 <code>anchorRect</code></b>（<code>clientX/clientY</code>），
          而不是触发元素的矩形。同时必须 <code>preventDefault</code> 屏蔽浏览器原生右键菜单，
          否则两层菜单会叠在一起。
        </p>
        <DocCode :code="codeContextMenu" lang="ts" title="实现：右键定位" />

        <h3 class="impl__h3">04 三种触发互斥：判断分散在各自 handler</h3>
        <p class="impl__p">
          没有做成"策略对象"，而是每个 handler 自己判一次 <code>trigger</code>。
          简单直接，但<b>每个入口都要判</b>，漏一个就会出现
          "设了 click，悬浮也能打开"这类串味；<code>disabled</code> 同理，
          只加样式拦不住事件。
        </p>
        <DocCode :code="codeTrigger" lang="ts" title="实现：触发判断" />

        <h3 class="impl__h3">05 难点：每条关闭路径都要清定时器</h3>
        <p class="impl__p">
          关闭有三条路径（选完项 / 点外部 / 鼠标移出），每条都必须清掉 hover 的
          <code>closeTimer</code>。否则会出现"已经选了项关闭，100ms 后定时器又撞一次"——
          结果看起来一样，但有动画或副作用时会重复触发。
        </p>
        <DocCode :code="codeClose" lang="ts" title="难点：关闭的一致性" />
        <h3 class="impl__h3">附：边界反转（flip）的判断依据与算法</h3>
        <p class="impl__p">
          面板靠近视口边缘要不要翻到对侧，不是一个 if 能拍出来的。
          Popper 的做法是<b>先量四个方向的可用空间，再和「面板需要占的空间」比较</b>，
          然后走三个分支。
        </p>
        <p class="impl__p">
          判断依据：<code>space[dir]</code> 是该方向从触发器边缘到视口边缘的距离，
          <code>need = 面板高度 + gap + margin</code>，两者比较决定翻不翻。
        </p>
        <DocCode :code="codeFlip" lang="ts" title="算法：三支决策" />
        <ul class="impl__list">
          <li><b>分支 1</b>：当前方向不够、对侧够 → 翻（最常见）；</li>
          <li><b>分支 2</b>：两侧都不够但对侧更宽敞 → 也翻，至少露出更多内容，
            好过死挤在窄边；</li>
          <li><b>分支 3</b>：两侧都够 → <b>不动</b>。这是<b>防抖关键</b>：
            没有它，临界位置会随 1px 滚动来回翻，视觉上疯狂跳动。</li>
        </ul>
        <p class="impl__p">
          细节：翻转只改方向、<b>不改对齐变体</b> ——
          <code>bottom-start</code> 翻成 <code>top-start</code> 而不是 <code>top</code>，
          否则面板会横向跳位。
        </p>
        <p class="impl__p">
          翻转解决「朝哪边」，<b>夹取（clamp）解决「落在哪」</b>，两者必须配合：
          只翻转不夹取，极窄屏下面板依然会溢出。
        </p>
        <DocCode :code="codeClamp" lang="ts" title="兜底：夹取与箭头补偿" />



        <h3 class="impl__h3">06 已知取舍</h3>
        <ul class="impl__list">
          <li><b>没有键盘导航</b>：↑/↓/Enter 不能操作菜单项，无障碍不达标（应维护索引 + aria-activedescendant）。</li>
          <li><b>子菜单是嵌套实现</b>，没有做"鼠标斜向移动的容错通道"（大盘菜单常见需求）。</li>
          <li><b>hover 与 click 不能同时开启</b>：判断是单值 <code>trigger</code>，需要混合触发得自己包。</li>
          <li><b>关闭定时器是实例级的</b>，多个 dropdown 同时悬停会各自计时，没有全局协调。</li>
        </ul>

        <h3 class="impl__h3">07 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 下拉菜单的定位怎么实现？</dt>
          <dd>完全复用 Popper（triggerRef 或 anchorRect 作锚点），Dropdown 只维护开关状态。</dd>
          <dt>Q2 hover 触发为什么需要延迟关闭？</dt>
          <dd>鼠标移动到面板要跨过空白区，立即关闭会让用户来不及；同时面板要挂 enter/leave 保活。</dd>
          <dt>Q3 右键菜单和普通下拉的定位差异？</dt>
          <dd>右键以鼠标坐标（零尺寸 rect）为锚点，并要 preventDefault 屏蔽原生菜单。</dd>
          <dt>Q4 关闭时要清理什么？</dt>
          <dd>hover 的关闭定时器，否则会重复触发关闭逻辑（有动画/副作用时表现为闪动）。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.dropdown-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin-bottom: 24px;
    color: var(--k-color-text-secondary);
  }

  &__api {
    margin-top: 24px;

    h2 {
      margin-bottom: 12px;
    }
  }
}

.dd-demo__tabs {
  margin-bottom: 24px;
}

.impl__h3 {
  margin: 28px 0 10px;
  padding-left: 10px;
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
  border-left: 3px solid var(--k-color-primary);
}

.impl__p {
  margin: 0 0 12px;
  font-size: 13.5px;
  line-height: 1.9;
  color: var(--k-color-text);
}

.impl__list {
  margin: 0 0 12px;
  padding-left: 20px;

  li {
    margin: 6px 0;
    font-size: 13.5px;
    line-height: 1.9;
  }
}

.impl__p code,
.impl__list code,
.impl__qa code {
  padding: 1px 5px;
  font-family: 'SFMono-Regular', Consolas, Menlo, monospace;
  font-size: 12.5px;
  color: var(--k-color-primary);
  background: var(--k-color-bg-secondary);
  border-radius: 4px;
}

.impl__qa {
  margin: 0 0 12px;

  dt {
    margin-top: 14px;
    font-size: 13.5px;
    font-weight: 600;
    line-height: 1.9;
  }

  dd {
    margin: 4px 0 0;
    padding-left: 12px;
    font-size: 13.5px;
    line-height: 1.9;
    color: var(--k-color-text-secondary);
    border-left: 2px solid var(--k-color-border);
  }
}
</style>
