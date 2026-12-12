<script setup lang="ts">
import { ref } from "vue"
import Notice from '@/components/notice/index.tsx'
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeQueue, codeTimer, codePosition } from './impl-snippets'
import BasicTypesDemo from './demos/basic-types.vue'
import basicTypesCode from './demos/basic-types.vue?raw'
import WithDescriptionDemo from './demos/with-description.vue'
import withDescriptionCode from './demos/with-description.vue?raw'
import DurationDemo from './demos/duration.vue'
import durationCode from './demos/duration.vue?raw'
import ActionsDemo from './demos/actions.vue'
import actionsCode from './demos/actions.vue?raw'
import BatchControlDemo from './demos/batch-control.vue'
import batchControlCode from './demos/batch-control.vue?raw'
import GlobalUsageDemo from './demos/global-usage.vue'
import globalUsageCode from './demos/global-usage.vue?raw'
import { apiEvents } from './api-data'

const tab = ref("demo")
</script>

<template>
  <section class="notice-demo">
    <h1>Notice 组件用例</h1>
    <p>右上角通知提醒，支持队列管理和多种类型。</p>
    <KTab v-model="tab" class="notice-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础类型" description="success / error / info / warning / loading 五种基础类型。" :code="basicTypesCode">
      <BasicTypesDemo />
    </DemoBlock>

    <DemoBlock title="带描述的通知" description="支持 title + description 的两段式结构。" :code="withDescriptionCode">
      <WithDescriptionDemo />
    </DemoBlock>

    <DemoBlock title="自定义时长" description="duration 控制显示时间，0 表示不会自动消失。" :code="durationCode">
      <DurationDemo />
    </DemoBlock>

    <DemoBlock title="带操作按钮" description="action 配置操作按钮，点击后自动关闭通知。" :code="actionsCode">
      <ActionsDemo />
    </DemoBlock>

    <DemoBlock title="批量控制" description="队列最多显示5条，可批量清除所有通知。" :code="batchControlCode">
      <BatchControlDemo />
    </DemoBlock>

    <DemoBlock title="KNotice 全局用法" description="通过全局 KNotice，在任何组件中调用通知。" :code="globalUsageCode">
      <GlobalUsageDemo />
    </DemoBlock>

    <Notice />

    <section class="notice-demo__api">
      <h2>API</h2>
      <APITable :emits="apiEvents" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 与 Message 同构：模块级队列 + FIFO 淘汰</h3>
        <p class="impl__p">
          同样是模块级队列 + 常驻渲染组件，区别是 Notice 有<b>位置</b>与更丰富的结构
          （标题 + 描述 + 自定义内容）。上限 5 条，超出时 FIFO 淘汰最早的一条并回收其计时器。
        </p>
        <DocCode :code="codeQueue" lang="ts" title="实现：队列与淘汰" />

        <h3 class="impl__h3">02 计时器：按 id 存 Map，关闭必须 delete</h3>
        <p class="impl__p">
          与 Message 完全一致的问题与解法：<code>duration: 0</code> 表示常驻；
          关闭时只 <code>clearTimeout</code> 不 <code>delete</code>，Map 会随会话无限增长。
          <code>dismiss</code> 里 <code>findIndex &lt; 0</code> 直接 return，
          因为这条可能已被 FIFO 淘汰过（幂等）。
        </p>
        <DocCode :code="codeTimer" lang="ts" title="实现：计时与幂等关闭" />

        <h3 class="impl__h3">03 四角堆叠：按位置分组渲染</h3>
        <p class="impl__p">
          每条通知带 <code>position</code>，渲染时按位置<b>分组</b>，
          每组一个独立的 <code>TransitionGroup</code>。分组而不是一个大列表，
          四个角的动画与堆叠互不干扰。
        </p>
        <DocCode :code="codePosition" lang="ts" title="实现：按位置分组" />

        <h3 class="impl__h3">04 已知取舍</h3>
        <ul class="impl__list">
          <li><b>上限写死 5 条</b>，未暴露全局配置。</li>
          <li><b>不能原地更新</b>：同一条通知想改内容只能关掉重开。</li>
          <li><b>没有「悬停暂停计时」</b>：内容较长时用户来不及读完就自动消失。</li>
        </ul>

        <h3 class="impl__h3">05 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 Message 与 Notice 的实现差别？</dt>
          <dd>骨架相同（单例队列 + 常驻组件 + 计时器 Map），Notice 多了位置分组与更复杂的结构。</dd>
          <dt>Q2 计时器最容易出的问题？</dt>
          <dd>关闭时只 clear 不 delete 导致 Map 泄漏；以及非幂等关闭造成 onClose 触发两次。</dd>
          <dt>Q3 四角堆叠怎么做？</dt>
          <dd>按 position 分组，每组一个 TransitionGroup，各自独立动画与堆叠。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped>
.notice-demo {
  padding: 24px;
}

.notice-demo__api {
  margin-top: 32px;
}

h1 {
  margin-bottom: 8px;
}

.notice-demo > p {
  margin: 0 0 24px;
  color: var(--k-color-text-secondary);
}

/* 让 DemoBlock 内的按钮横向排列 */
:deep(.demo-block__body) {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.notice-demo__tabs {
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
