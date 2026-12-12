<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeBack, codeSlots } from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

import basicCode from './demos/basic.vue?raw'
import extraCode from './demos/extra.vue?raw'
import mainContentCode from './demos/main-content.vue?raw'
import breadcrumbCode from './demos/breadcrumb.vue?raw'

import BasicDemo from './demos/basic.vue'
import ExtraDemo from './demos/extra.vue'
import MainContentDemo from './demos/main-content.vue'
import BreadcrumbDemo from './demos/breadcrumb.vue'

const tab = ref("demo")
</script>

<template>
  <section class="page-header-demo">
    <h1>PageHeader 组件用例</h1>
    <p>声明页面的标题与层级入口，页面路径比较简单时，推荐用页头替代面包屑。</p>
    <KTab v-model="tab" class="ph__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="点击左侧返回区域（图标 / 标题）触发 back 事件，#content 插槽放置页面主标题" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="额外操作" description="icon 传空字符串可隐藏返回图标，#extra 插槽放置右侧操作按钮" :code="extraCode">
      <ExtraDemo />
    </DemoBlock>

    <DemoBlock title="主内容" description="#default 插槽放置页头下方正文，与标题行自然衔接" :code="mainContentCode">
      <MainContentDemo />
    </DemoBlock>

    <DemoBlock title="面包屑导航" description="层级较多时，通过 #breadcrumb 插槽用面包屑展示完整路径" :code="breadcrumbCode">
      <BreadcrumbDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="page-header-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 返回：只 emit，不碰路由</h3>
        <p class="impl__p">
          组件只 <code>emit('back')</code>，不自己调 <code>router.back()</code>。
          因为"返回"的业务含义不唯一（返回上一页 / 返回首页 / 返回列表），
          控制权交给业务更安全。<code>icon=""</code> 表示隐藏图标 ——
          用空串表达"不要"比再加一个 <code>showIcon</code> 更省一个属性。
        </p>
        <DocCode :code="codeBack" lang="vue" title="实现：返回事件" />

        <h3 class="impl__h3">02 三段布局：中间段必须能被压缩</h3>
        <p class="impl__p">
          左返回 + 中间内容 + 右操作。中间段要 <code>flex: 1</code> 且
          <code>min-width: 0</code>，否则长标题会把右侧操作挤出容器 ——
          flex 布局最经典的溢出坑。
        </p>
        <DocCode :code="codeSlots" lang="vue" title="实现：三段布局" />

        <h3 class="impl__h3">03 已知取舍</h3>
        <ul class="impl__list">
          <li><b>不内置面包屑</b>：需要的话自己往 <code>#content</code> 里放 KBreadcrumb。</li>
          <li><b>没有 tab 切换区</b>（AntD PageHeader 有 footer 放 tabs），需要业务自己接。</li>
          <li><b>返回按钮不带确认拦截</b>，未保存提示要业务在 <code>@back</code> 里处理。</li>
        </ul>

        <h3 class="impl__h3">04 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 页头为什么不自己调 router.back()？</dt>
          <dd>"返回"语义不唯一（上一页/首页/列表），只 emit 让业务决定。</dd>
          <dt>Q2 三段布局的坑在哪？</dt>
          <dd>中间段需 <code>flex:1 + min-width:0</code>，否则长内容把右侧操作挤出容器。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.page-header-demo {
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

.ph__tabs {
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
