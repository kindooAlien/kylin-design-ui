<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeDelegate, codePlacement, codeHover } from './impl-snippets'
import { apiProps, apiSlots } from './api-data'
// 各用例 SFC 与其源码（?raw），供 DemoBlock 展示/复制
import HoverTriggerDemo from './demos/hover-trigger.vue'
import hoverTriggerCode from './demos/hover-trigger.vue?raw'
import ClickTriggerDemo from './demos/click-trigger.vue'
import clickTriggerCode from './demos/click-trigger.vue?raw'
import PlacementsDemo from './demos/placements.vue'
import placementsCode from './demos/placements.vue?raw'
import ExclusiveDemo from './demos/exclusive.vue'
import exclusiveCode from './demos/exclusive.vue?raw'

const tab = ref("demo")
</script>

<template>
  <section class="info-popover-demo">
    <h1>InfoPopover 组件用例</h1>
    <p>带标题和描述的信息弹出卡片，支持 hover 和 click 两种触发方式，全局互斥（同一时刻只展开一个）。</p>
    <KTab v-model="tab" class="pop-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="Hover 触发" description="鼠标悬停显示信息卡片，placement=center 居中弹出" :code="hoverTriggerCode">
      <HoverTriggerDemo />
    </DemoBlock>

    <DemoBlock title="Click 触发" description="点击触发，placement=center 居中弹出，点击外部关闭" :code="clickTriggerCode">
      <ClickTriggerDemo />
    </DemoBlock>

    <DemoBlock title="三种对齐方式" description="placement 支持 left、center、right 三种对齐方式" :code="placementsCode">
      <PlacementsDemo />
    </DemoBlock>

    <DemoBlock title="全局互斥" description="同一时刻只展开一个 InfoPopover，打开新的自动关闭旧的" :code="exclusiveCode">
      <ExclusiveDemo />
    </DemoBlock>

    <section class="info-popover-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 定位完全委托 KPopper</h3>
        <p class="impl__p">
          组件不算任何坐标：<code>placement / Teleport / click outside / 视口保护</code>
          全部交给 KPopper，自己只负责「什么时候开」和「面板里放什么」。
          这样翻转、夹取、滚动重定位、rAF 合并都自动获得 ——
          <b>重复实现等于两套行为会逐渐不一致</b>。
        </p>
        <DocCode :code="codeDelegate" lang="vue" title="实现：委托定位" />

        <h3 class="impl__h3">02 术语翻译：left/center/right → bottom-start/bottom-end</h3>
        <p class="impl__p">
          业务理解的是"贴着左边 / 中间 / 右边"，Popper 需要的是方位词，中间加一层映射，
          避免把 Popper 的术语泄漏到业务 API。将来换定位库只改这一层。
        </p>
        <DocCode :code="codePlacement" lang="ts" title="实现：对齐映射" />

        <h3 class="impl__h3">03 hover 触发：延迟关闭 + 面板保活</h3>
        <p class="impl__p">
          与 Dropdown / Tooltip 同款问题：鼠标从触发器移到面板要跨过空隙，立即关闭会让
          <b>面板里的链接点不到</b>。所以延迟关闭（100ms）+ 面板自身 enter/leave 保活。
        </p>
        <DocCode :code="codeHover" lang="ts" title="实现：hover 保活" />

        <h3 class="impl__h3">04 已知取舍</h3>
        <ul class="impl__list">
          <li><b>没有箭头</b>（Tooltip 有），视觉上更像卡片。</li>
          <li><b>没有受控的 visible</b>：只能通过 trigger 打开，无法用外部状态驱动。</li>
          <li><b>内容区不限制最大宽度</b>，宽内容会撑出很长的一行，需要业务自己约束。</li>
          <li><b>没有 <code>role="dialog"</code> / <code>aria-describedby</code></b>，读屏器关联不到触发元素。</li>
        </ul>

        <h3 class="impl__h3">05 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 Popover 为什么复用 Popper 而不是自己定位？</dt>
          <dd>定位有翻转/夹取/滚动重定位等一堆边界，复用才能保证与其它弹层行为一致，也避免两套实现分叉。</dd>
          <dt>Q2 hover 触发的弹层为什么要延迟关闭？</dt>
          <dd>鼠标跨过触发器与面板之间的空隙时会先触发 leave，立即关闭会让面板内容够不到。</dd>
          <dt>Q3 为什么要把对齐方式再包一层映射？</dt>
          <dd>让业务 API 只表达"左/中/右"，定位库术语不外泄，换库时只改映射层。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.info-popover-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin: 0 0 24px;
    color: var(--k-color-text-secondary);
  }

  &__api {
    margin-top: 32px;
  }
}

.pop-demo__tabs {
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