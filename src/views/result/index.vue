<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeSlots, codeSemantic, codeLoadingTrap, codeReuse } from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

import basicCode from './demos/basic.vue?raw'
import customIconCode from './demos/custom-icon.vue?raw'
import customContentCode from './demos/custom-content.vue?raw'
import page404Code from './demos/page-404.vue?raw'

import BasicDemo from './demos/basic.vue'
import CustomIconDemo from './demos/custom-icon.vue'
import CustomContentDemo from './demos/custom-content.vue'
import Page404Demo from './demos/page-404.vue'

const tab = ref("demo")
</script>

<template>
  <section class="result-demo">
    <h1>Result 组件用例</h1>
    <p>用于对用户的操作结果做反馈展示，如支付成功、提交失败、404 页面等。结构为：图标 → 主标题 → 副标题 → 操作区。</p>
    <KTab v-model="tab" class="result-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="icon 切换 success / info / warning / error 四种状态，图标颜色随语义色变化；title 与 subTitle 分别为主、副标题" :code="basicCode">
      <BasicDemo />
    </DemoBlock>


    <DemoBlock title="自定义图标" description="icon 插槽完全替换默认状态图标（图标 / 图片 / 任意内容均可），title 与 sub-title 也可用同名插槽自定义" :code="customIconCode">
      <CustomIconDemo />
    </DemoBlock>

    <DemoBlock title="自定义内容" description="extra 插槽放操作区（通常为主/次按钮组），随状态切换整体展示" :code="customContentCode">
      <CustomContentDemo />
    </DemoBlock>

    <DemoBlock title="经典 404 页面" description="纯插槽组合出的典型结果页场景" :code="page404Code">
      <Page404Demo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="result-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 四段结构：每段都是「插槽优先、prop 兜底」</h3>
        <p class="impl__p">
          结构固定为 icon → title → subTitle → extra，每段取值顺序一致：
          <b>同名插槽 &gt; prop &gt; 不渲染</b>。prop 覆盖 90% 简单场景，
          插槽兜住富内容（带链接、带标签的副标题）。
        </p>
        <DocCode :code="codeSlots" lang="vue" title="实现：四段渲染" />

        <h3 class="impl__h3">02 语义与图形分离：primary 与 info 同图标不同色</h3>
        <p class="impl__p">
          语义 → 图标是一张静态表；颜色走 class 修饰符，图标本身吃
          <code>currentColor</code>。所以 <code>primary</code> 与 <code>info</code>
          可以共用一个图形、靠语义色区分，新增语义色只需「加映射 + 加一条颜色规则」。
        </p>
        <DocCode :code="codeSemantic" lang="ts" title="设计：语义与图形" />

        <h3 class="impl__h3">03 难点：loading 的定位陷阱（这次真踩到了）</h3>
        <p class="impl__p">
          <code>KLoading</code> 的 local 模式是 <code>position: absolute; inset: 0</code>，
          会找<b>最近的定位祖先</b>铺满它。图标容器一开始没有 <code>position</code>，
          菊花就窜到外层容器 —— 表现为「整块区域被菊花盖住、还错位到别的项上」，
          看起来像整页在 loading。
        </p>
        <p class="impl__p">
          修法是给图标容器建立定位上下文并给固定尺寸（56×56，与语义图标对齐），
          把 absolute 圈死在这个小盒子里。
        </p>
        <DocCode :code="codeLoadingTrap" lang="scss" title="难点：absolute 必须圈住" />

        <h3 class="impl__h3">04 为什么 loading 不自己画菊花</h3>
        <p class="impl__p">
          自绘 spinner 只要十几行 CSS，代价是：节奏/颜色/尺寸与 KLoading 不一致、
          业务统一调整加载态时要改两处、无障碍也要各写一遍。
          所以直接复用 <code>KLoading</code>，KResult 只提供"放菊花的位置"。
        </p>
        <DocCode :code="codeReuse" lang="ts" title="取舍：复用而非自绘" />

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>icon 与 color 不能同时表达语义</b>：传了 <code>color</code> 就完全覆盖语义色。</li>
          <li><b>没有尺寸档位</b>：图标固定 56px，紧凑场景需自己覆盖样式。</li>
          <li><b>没有 <code>status</code> 与 <code>icon</code> 的别名兼容</b>，语义直接绑在 icon 上。</li>
          <li><b>loading 不提供"是否显示进度"</b>，需要百分比时得自己往 extra 里放进度条。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 结果页的四段怎么组织？</dt>
          <dd>图标 / 主标题 / 副标题 / 操作区，每段都是「插槽优先、prop 兜底、空则不渲染」。</dd>
          <dt>Q2 为什么 primary 和 info 图标一样？</dt>
          <dd>语义与图形分离：图形只吃 currentColor，靠修饰符换色；这样新增语义色不必新增图标。</dd>
          <dt>Q3 在 Result 里放 KLoading 要注意什么？</dt>
          <dd>local 模式是 absolute + inset:0，容器必须有 position 与固定尺寸，否则会铺满外层、错位。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.result-demo {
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

.result-demo__tabs {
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
