<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeMinutes, codeGuard, codeDisabled, codeFormat } from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

import basicCode from './demos/basic.vue?raw'
import formatCode from './demos/format.vue?raw'
import rangeCode from './demos/range.vue?raw'
import disabledCode from './demos/disabled.vue?raw'

import BasicDemo from './demos/basic.vue'
import FormatDemo from './demos/format.vue'
import RangeDemo from './demos/range.vue'
import DisabledDemo from './demos/disabled.vue'

const tab = ref("demo")
</script>

<template>
  <section class="time-select-demo">
    <h1>TimeSelect 组件用例</h1>
    <p>基于 KSelect 封装的固定时间点选择器，通过 start / step / end 生成选项，minTime / maxTime 可置灰范围外选项。</p>
    <KTab v-model="tab" class="ts-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="start / step / end 指定起始时间、步长与结束时间，v-model 绑定 HH:mm 字符串" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="时间格式" description="format 控制下拉项与触发框的展示文案（dayjs format），绑定值始终为 HH:mm" :code="formatCode">
      <FormatDemo />
    </DemoBlock>

    <DemoBlock title="固定时间范围" description="两个 KTimeSelect 通过 max-time / min-time 互为约束，先选开始则结束的早期选项置灰" :code="rangeCode">
      <RangeDemo />
    </DemoBlock>

    <DemoBlock title="禁用" description="disabled 后整体不可交互" :code="disabledCode">
      <DisabledDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="time-select-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 核心算法：统一量纲成「分钟数」</h3>
        <p class="impl__p">
          <b>把 <code>"HH:mm"</code> 转成「当天第几分钟」的整数再运算。</b>
          直接对字符串做时间加法会跨小时出错（<code>09:40</code> 加 30 分钟不是 <code>09:70</code>）；
          统一量纲后，生成候选就是一次整数步进循环，格式化是它的逆运算。
        </p>
        <DocCode :code="codeMinutes" lang="ts" title="算法：分钟数换算与枚举" />

        <h3 class="impl__h3">02 致命防御：非法参数会死循环</h3>
        <p class="impl__p">
          进入循环前必须拦住四种非法输入，尤其 <code>stepM &lt;= 0</code> ——
          如果 <code>step</code> 传成 <code>"00:00"</code>，<code>t</code> 永远不增长，
          <b>for 循环会直接卡死页面</b>。这类"参数非法导致死循环"是时间类组件最危险的坑，
          必须在循环外拦掉，而不是在循环里加计数兜底。
        </p>
        <DocCode :code="codeGuard" lang="ts" title="防御：边界判断" />

        <h3 class="impl__h3">03 交互取舍：置灰而不是过滤</h3>
        <p class="impl__p">
          超出 <code>minTime / maxTime</code> 的选项<b>保留在列表里但禁用</b>。
          从列表里删掉会让用户困惑"为什么 10:00 之后直接跳到 14:00"；
          保留 + 置灰能传达"这些时间存在，但你不能选"。
        </p>
        <DocCode :code="codeDisabled" lang="ts" title="实现：禁用判定" />

        <h3 class="impl__h3">04 逆向格式化：必须与解析严格互逆</h3>
        <p class="impl__p">
          <code>toTime</code> 是 <code>toMinutes</code> 的逆运算，且必须补零
          （<code>9:0</code> → <code>09:00</code>）。
          两者不互逆时会出现"生成的选项"与"回显的值"对不上的诡异现象。
        </p>
        <DocCode :code="codeFormat" lang="ts" title="实现：格式化" />

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>只生成当天的固定时间点</b>：不支持跨天区间（比如 22:00 到次日 02:00）。</li>
          <li><b>步进单位是分钟</b>：不支持秒级粒度。</li>
          <li><b>选项数量由区间/步长决定</b>：<code>00:01</code> 步长会产生 1000+ 项，
            而它复用 KSelect，没有虚拟滚动。</li>
          <li><b>没有「禁用具体时间点」的自定义钩子</b>，只能按 min/max 区间控制。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 固定时间点的下拉列表怎么生成？</dt>
          <dd>把 start/step/end 都换成分钟数，整数步进循环枚举，再格式化回 "HH:mm"。</dd>
          <dt>Q2 为什么不能直接对时间字符串做加法？</dt>
          <dd>跨小时/跨天会溢出（09:40 + 30min），必须先统一成同一量纲再运算。</dd>
          <dt>Q3 这类组件最容易出的严重问题？</dt>
          <dd>step 为 0 导致 for 循环死循环卡死页面，必须在进入循环前做参数校验。</dd>
          <dt>Q4 不可选的时间为什么要保留而不是过滤？</dt>
          <dd>保留+置灰能表达"存在但不可选"，过滤会让列表出现跳跃、用户不知发生了什么。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.time-select-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin: 0 0 24px;
    color: var(--k-color-text-secondary);
  }

  :deep(.demo-block__body) {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  &__api {
    margin-top: 56px;
    padding-top: 32px;
    border-top: 1px solid var(--k-color-border);

    h2 {
      margin: 0 0 16px;
      font-size: 20px;
      font-weight: 600;
    }
  }
}

.ts-demo__tabs {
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
