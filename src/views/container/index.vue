<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeDirection, codeSlots } from './impl-snippets'
import { apiProps, apiSlots } from './api-data'
// 各用例 SFC 与其源码（?raw），供 DemoBlock 展示/复制
import HeaderMainFooterDemo from './demos/header-main-footer.vue'
import headerMainFooterCode from './demos/header-main-footer.vue?raw'
import AsideMainDemo from './demos/aside-main.vue'
import asideMainCode from './demos/aside-main.vue?raw'
import FullLayoutDemo from './demos/full-layout.vue'
import fullLayoutCode from './demos/full-layout.vue?raw'
import DirectionDemo from './demos/direction.vue'
import directionCode from './demos/direction.vue?raw'
import CustomSizeDemo from './demos/custom-size.vue'
import customSizeCode from './demos/custom-size.vue?raw'

const tab = ref("demo")
</script>

<template>
  <section class="container-demo">
    <h1>Container 组件用例</h1>
    <p>布局容器组件，用于快速搭建页面的整体版式结构。</p>
    <KTab v-model="tab" class="ctn-demo__tabs">
      <KTabPane k="demo" label="组件用例">
    <DemoBlock title="上中下" description="Header + Main + Footer，自动纵向。" :code="headerMainFooterCode">
      <HeaderMainFooterDemo />
    </DemoBlock>

    <DemoBlock title="侧栏 + 主体" description="Aside + Main，自动横向。" :code="asideMainCode">
      <AsideMainDemo />
    </DemoBlock>

    <DemoBlock title="完整布局" description="Header + 嵌套 Container(Aside + Main) + Footer。" :code="fullLayoutCode">
      <FullLayoutDemo />
    </DemoBlock>

    <DemoBlock title="direction 覆盖" description="direction='horizontal' 强制横向（即使有 Header）。" :code="directionCode">
      <DirectionDemo />
    </DemoBlock>

    <DemoBlock title="自定义尺寸" description="Header height / Aside width 可调。" :code="customSizeCode">
      <CustomSizeDemo />
    </DemoBlock>

    <section class="container-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :slots="apiSlots" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 方向自动推断：有 aside 就是横向</h3>
        <p class="impl__p">
          不强制传 <code>direction</code>：检测默认插槽里有没有 <code>KAside</code>，
          有就横向、没有就纵向。这是"约定式 API"，代价是需要组件有 <code>name</code>，
          且遇到 Fragment / v-for 包裹时要递归穿透。
        </p>
        <DocCode :code="codeDirection" lang="ts" title="实现：方向推断" />

        <h3 class="impl__h3">02 五段布局：没传的段不渲染</h3>
        <p class="impl__p">
          结构完全由插槽决定，没传的段不渲染（不留空 div），所以高度天然正确。
          <code>main</code> 要 <code>flex: 1</code> + <code>min-width: 0</code>，
          否则 aside 固定宽 + 长内容会撑破横向布局。
        </p>
        <DocCode :code="codeSlots" lang="vue" title="实现：段位渲染" />

        <h3 class="impl__h3">03 已知取舍</h3>
        <ul class="impl__list">
          <li><b>不支持嵌套的复杂布局自动化</b>（如 aside 内再分上下），需要自己再套一层。</li>
          <li><b>方向推断只看一层</b>，插槽里包一层 div 就检测不到 aside 了。</li>
          <li><b>没有响应式折叠</b>（窄屏 aside 自动收起），要业务自己写媒体查询。</li>
        </ul>

        <h3 class="impl__h3">04 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 Container 怎么知道要横向还是纵向？</dt>
          <dd>扫描默认插槽 vnode 找 <code>KAside</code>，有则横向；也可显式传 direction 覆盖。</dd>
          <dt>Q2 为什么 main 要 min-width: 0？</dt>
          <dd>flex 子项默认 min-width: auto 会被内容撑开，导致 aside + main 的布局被顶破。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.container-demo {
  padding: 24px;

  code {
    padding: 1px 4px;
    background: #f0f5fc;
    border-radius: 3px;
    font-size: 12px;
  }

  &__api {
    margin-top: 32px;
  }
}

.ctn-demo__tabs {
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
