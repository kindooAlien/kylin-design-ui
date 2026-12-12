<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeColumn, codeBordered } from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

import basicCode from './demos/basic.vue?raw'
import borderedCode from './demos/bordered.vue?raw'
import sizeCode from './demos/size.vue?raw'
import verticalCode from './demos/vertical.vue?raw'
import spanCode from './demos/span.vue?raw'
import titleExtraCode from './demos/title-extra.vue?raw'

import BasicDemo from './demos/basic.vue'
import BorderedDemo from './demos/bordered.vue'
import SizeDemo from './demos/size.vue'
import VerticalDemo from './demos/vertical.vue'
import SpanDemo from './demos/span.vue'
import TitleExtraDemo from './demos/title-extra.vue'

const tab = ref("demo")
</script>

<template>
  <section class="descriptions-demo">
    <h1>Descriptions 组件用例</h1>
    <p>成组展示多个只读字段，常见于详情页。items 数据驱动，支持 bordered 边框、column 列数、span 跨列、horizontal / vertical 两种布局，样式参考 Element Plus Descriptions。</p>
    <KTab v-model="tab" class="desc__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="items 数据驱动，column 控制每行列数（默认 3，演示区较窄示例用 2 列）" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="带边框" description="bordered 开启后标签列带浅色背景，单元格带边框，适合详情页、审批单等正式场景" :code="borderedCode">
      <BorderedDemo />
    </DemoBlock>

    <DemoBlock title="三种尺寸" description="size 控制单元格内边距：default / middle / small" :code="sizeCode">
      <SizeDemo />
    </DemoBlock>

    <DemoBlock title="垂直布局" description="layout 为 vertical 时标签在内容上方，常与 bordered 搭配" :code="verticalCode">
      <VerticalDemo />
    </DemoBlock>

    <DemoBlock title="跨列 span" description="span 控制占据的列数；超出当前行剩余列自动换行，最后一行不满时末位自动补满（AntD 同款）" :code="spanCode">
      <SpanDemo />
    </DemoBlock>

    <DemoBlock title="标题与额外内容" description="title / extra 展示在列表顶部，extra 通常放操作按钮，也可用 #title、#extra 插槽自定义" :code="titleExtraCode">
      <TitleExtraDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="descriptions-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 列数与末行补满</h3>
        <p class="impl__p">
          一行放 <code>column</code> 组「标签 + 内容」，最后一行不满时要<b>补满</b>：
          在边框模式下少几格会出现缺角，视觉像被削掉一块。
          补位元素也要拿正确的 <code>span</code>，否则表格线会断。
        </p>
        <DocCode :code="codeColumn" lang="ts" title="实现：切行与补位" />

        <h3 class="impl__h3">02 bordered：同结构 + 修饰符，不维护两套模板</h3>
        <p class="impl__p">
          有无边框只差样式：标签列浅底 + 单元格全边框。DOM 结构完全相同，
          靠修饰符切换，避免两套模板各自演化。
          标签列用固定 <code>flex-basis</code>、内容列 <code>flex: 1</code>，
          多行之间标签才会对齐。
        </p>
        <DocCode :code="codeBordered" lang="vue" title="实现：边框模式" />

        <h3 class="impl__h3">03 已知取舍</h3>
        <ul class="impl__list">
          <li><b>不支持单项跨列</b>（<code>span</code> 只能整组设），长文本要自己包容器。</li>
          <li><b>不做响应式列数</b>：窄屏仍按 <code>column</code> 硬分，需要业务自己传小值。</li>
          <li><b>标签宽度固定</b>，超长标签会换行而不是省略。</li>
        </ul>

        <h3 class="impl__h3">04 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 描述列表最后一行为什么要补满？</dt>
          <dd>边框模式下缺格会出现缺角、表格线断裂；补位元素要带正确的 span 一起画边框。</dd>
          <dt>Q2 bordered 与非 bordered 怎么共用一套结构？</dt>
          <dd>DOM 相同，只靠修饰符切样式；标签列固定 basis、内容列 flex:1 保证对齐。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.descriptions-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin: 0 0 24px;
    color: var(--k-color-text-secondary);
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

.desc__tabs {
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
