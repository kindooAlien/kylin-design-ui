<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeRecursive, codeRouter, codeDisabled, codeActiveStyle } from './impl-snippets'
import { apiProps, apiEvents, apiSlots } from './api-data'
import BasicDemo from './demos/basic.vue'
import basicCode from './demos/basic.vue?raw'
import MultiLevelDemo from './demos/multi-level.vue'
import multiLevelCode from './demos/multi-level.vue?raw'
import AccordionDemo from './demos/accordion.vue'
import accordionCode from './demos/accordion.vue?raw'
import DefaultOpenDemo from './demos/default-open.vue'
import defaultOpenCode from './demos/default-open.vue?raw'
import CustomStyleDemo from './demos/custom-style.vue'
import customStyleCode from './demos/custom-style.vue?raw'
import MiscDemo from './demos/misc.vue'
import miscCode from './demos/misc.vue?raw'
import EventLogDemo from './demos/event-log.vue'
import eventLogCode from './demos/event-log.vue?raw'

const tab = ref("demo")
</script>

<template>
  <section class="menu-demo">
    <h1>Menu 组件用例</h1>
    <p>支持 icon、label、value、children（多级）、disabled、suffix。</p>
    <KTab v-model="tab" class="menu-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="icon + label，默认选中第一项" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="多级菜单" description="children 嵌套，点击箭头展开/收起，默认选中第一项" :code="multiLevelCode">
      <MultiLevelDemo />
    </DemoBlock>

    <DemoBlock title="手风琴模式" description="accordion 开启，同一级同时只能展开一个，默认选中第一项" :code="accordionCode">
      <AccordionDemo />
    </DemoBlock>

    <DemoBlock title="默认展开" description="default-open-keys 指定默认展开项，默认选中第一项" :code="defaultOpenCode">
      <DefaultOpenDemo />
    </DemoBlock>

    <DemoBlock title="自定义样式" description="自定义选中背景色、文字色、装饰条色、图标色，以及 item-style 覆盖菜单项样式" :code="customStyleCode">
      <CustomStyleDemo />
    </DemoBlock>

    <DemoBlock title="功能展示" description="value 标识、disabled 禁用、suffix 标签（支持 KTag 对象），默认选中第一项" :code="miscCode">
      <MiscDemo />
    </DemoBlock>

    <DemoBlock title="事件日志" description="select 事件返回完整 item 对象" :code="eventLogCode">
      <EventLogDemo />
    </DemoBlock>

    <section class="menu-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 数据结构：一份 items + 递归渲染</h3>
        <p class="impl__p">
          菜单不是"写几层 <code>KSubMenu</code>"，而是<b>一份 items 数据 + 一个递归渲染函数</b>：
          每个节点自己判断是叶子项还是子菜单，是子菜单就继续渲染 children。
          3 层和 10 层用同一份代码，新增字段也只改一处。
        </p>
        <DocCode :code="codeRecursive" lang="vue" title="实现：递归渲染" />

        <h3 class="impl__h3">02 router 模式：判定顺序不能反</h3>
        <p class="impl__p">
          必须先判「有没有子节点」，再判「有没有 path」。
          顺序反了一个既有 <code>path</code> 又有 <code>children</code> 的项会被渲染成链接，
          <b>点它直接跳走，子菜单永远打不开</b>。
        </p>
        <DocCode :code="codeRouter" lang="vue" title="实现：链接与子菜单的判定" />

        <h3 class="impl__h3">03 一个很实用的推导：路由模式下自动禁用"空项"</h3>
        <p class="impl__p">
          router 模式下，既没有 <code>path</code> 也没有 <code>children</code> 的项点了不会有任何反应。
          与其让用户"点了没反应"，不如直接渲染成禁用态。
          注意 <code>disabled</code> 在点击处还要再拦一次 —— 只加类名挡不住事件。
        </p>
        <DocCode :code="codeDisabled" lang="ts" title="实现：禁用推导" />

        <h3 class="impl__h3">04 激活样式：CSS 变量注入，而不是拼类名</h3>
        <p class="impl__p">
          业务常要自定义选中项的背景/文字/色条。为每种组合生成类名会组合爆炸，
          所以只在<b>激活项</b>上注入 <code>--k-menu-active-*</code> 变量，
          样式层用 <code>var(..., 默认值)</code> 消费 ——
          主题默认与业务覆盖天然兼容，也不需要 <code>!important</code>。
        </p>
        <DocCode :code="codeActiveStyle" lang="ts" title="实现：样式变量" />

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>没有键盘导航与 ARIA</b>：↑/↓/Enter/→ 不能操作菜单，也没有 <code>role="menu"</code>、
            <code>aria-expanded</code>，无障碍不达标。</li>
          <li><b>展开状态没有做成受控</b>：外部无法指定"默认展开哪几个子菜单"（只能靠 <code>defaultOpeneds</code> 之类的初始值）。</li>
          <li><b>手风琴（同时只开一个）依赖 uniqueOpened</b>，多层嵌套时语义容易和业务预期不一致。</li>
          <li><b>递归渲染没有做虚拟化/懒渲染</b>：上千节点会一次性挂载。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 无限级菜单怎么实现？</dt>
          <dd>数据驱动 + 递归渲染：节点自己判断叶子/子菜单，子菜单递归渲染 children，用 level 控制缩进与弹出方向。</dd>
          <dt>Q2 router 模式下点击与跳转怎么协调？</dt>
          <dd>只有「叶子且有 path」才渲染 router-link；有 children 的项必须优先当作子菜单，否则跳转会打断展开。</dd>
          <dt>Q3 选中样式怎么支持业务自定义？</dt>
          <dd>用 CSS 变量在激活项注入，样式层 var() 带回退值，避免类名组合爆炸与 !important。</dd>
          <dt>Q4 菜单的无障碍缺口在哪？</dt>
          <dd>缺键盘导航与 role/aria-expanded，读屏器无法感知层级与展开状态。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.menu-demo {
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

.menu-demo__tabs {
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
