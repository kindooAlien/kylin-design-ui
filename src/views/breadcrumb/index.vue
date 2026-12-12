<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codePriority, codeLast, codeSeparator } from './impl-snippets'
import BasicDemo from './demos/basic.vue'
import IconBarDemo from './demos/icon-bar.vue'
import SeparatorDemo from './demos/separator.vue'
import CollapseDemo from './demos/collapse.vue'
import NavigationDemo from './demos/navigation.vue'
import ShowDemo from './demos/show.vue'
import SlotsDemo from './demos/slots.vue'
import ClickDemo from './demos/click.vue'
import basicCode from './demos/basic.vue?raw'
import iconBarCode from './demos/icon-bar.vue?raw'
import separatorCode from './demos/separator.vue?raw'
import collapseCode from './demos/collapse.vue?raw'
import navigationCode from './demos/navigation.vue?raw'
import showCode from './demos/show.vue?raw'
import slotsCode from './demos/slots.vue?raw'
import clickCode from './demos/click.vue?raw'
import { apiProps, apiEmits, apiSlots } from './api-data'

const tab = ref("demo")
</script>

<template>
  <section class="breadcrumb-demo">
    <h1>Breadcrumb 组件用例</h1>
    <p>显示当前页面在系统层级结构中的位置，并能逐级返回到各上级页面。支持数据驱动、自定义分隔符、图标与折叠省略。</p>
    <KTab v-model="tab" class="bc__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="通过 :items 传入面包屑数据，末项自动高亮为当前页，其余带 path 的项可点击跳转。" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="带图标" description="使用 items[].icon（iconfont 名称）为每个面包屑项添加前缀图标。" :code="iconBarCode">
      <IconBarDemo />
    </DemoBlock>

    <DemoBlock title="自定义分隔符" description="separator 支持任意字符串；iconSeparator 开启后按 iconfont 图标渲染分隔符。" :code="separatorCode">
      <SeparatorDemo />
    </DemoBlock>

    <DemoBlock title="折叠省略" description="maxItems 超过指定数量时折叠隐藏中间项；items-before-collapse / items-after-collapse 控制保留数量。" :code="collapseCode">
      <CollapseDemo />
    </DemoBlock>

    <DemoBlock title="插槽定制" description="#item 完全自定义单项、#separator 自定义分隔符、#more 定制折叠占位；作用域均透出对应数据。" :code="slotsCode">
      <SlotsDemo />
    </DemoBlock>

    <DemoBlock title="路由跳转 & 外部链接" description="to 支持 vue-router 路由对象（string 或 { path }/{ name, query }…），优先于 path 字符串；replace 控制跳转是否不留历史记录；href 跳转外部页面（原生链接，优先级最高）；target 支持新窗口打开（对 href 与对 to/path 内部路由均生效）。" :code="navigationCode">
      <NavigationDemo />
    </DemoBlock>

    <DemoBlock title="动态隐藏（show）" description="items[].show 控制是否显示该项（默认 true）。业务中按权限/状态把 show 设为 false 即可隐藏，隐藏项及其分隔符不渲染，后项顺延、末页高亮保持正确。" :code="showCode">
      <ShowDemo />
    </DemoBlock>

    <DemoBlock title="点击事件" description="点击可点击项触发 click-item，载荷 { item, index, e }；可在监听中阻止默认的路由跳转而改用自定义逻辑。" :code="clickCode">
      <ClickDemo />
    </DemoBlock>

    <!-- API 文档 -->
    <section class="breadcrumb-demo__api">
      <h2>API</h2>
      <h3>KBreadcrumb Props</h3>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 跳转优先级：href &gt; to &gt; path</h3>
        <p class="impl__p">
          三种目标并存：<code>href</code> 走原生链接（可新窗口、可被爬虫识别），
          <code>to</code> / <code>path</code> 走 <code>router-link</code>（不刷新页面）。
          不合成一个统一字段，是因为两者的语义本就不同。
        </p>
        <DocCode :code="codePriority" lang="ts" title="实现：三种跳转目标" />

        <h3 class="impl__h3">02 末项：自动高亮且强制不可点</h3>
        <p class="impl__p">
          末项是"当前页"，即使数据里给了 <code>to</code> 也要降级成文本 ——
          否则用户点最后一个会把当前页再 push 一次，history 里堆满重复记录。
          判定用<b>下标</b>而不是"有没有 to"。
        </p>
        <DocCode :code="codeLast" lang="ts" title="实现：末项处理" />

        <h3 class="impl__h3">03 分隔符：项之间才有，不是 CSS 去掉最后一个</h3>
        <p class="impl__p">
          <code>separator</code> 默认斜杠，<code>iconSeparator</code> 为 true 时按图标名渲染。
          分隔符只在项之间出现，循环里先判 <code>isLast</code> 再决定渲染 ——
          比"渲染完再靠 CSS 隐藏最后一个"更可靠（不会因为换行/布局失效）。
        </p>
        <DocCode :code="codeSeparator" lang="vue" title="实现：分隔符" />

        <h3 class="impl__h3">04 已知取舍</h3>
        <ul class="impl__list">
          <li><b>不自动读取路由生成面包屑</b>：完全由 <code>items</code> 驱动，层级要业务自己拼。</li>
          <li><b>没有折叠（…）能力</b>：层级很深时会撑满一行。</li>
          <li><b>disabled 项只做视觉禁用</b>，仍会渲染成可聚焦元素吗？——当前直接当文本处理，不参与键盘导航。</li>
          <li><b>无 <code>aria-current="page"</code></b>，读屏器不知道哪一项是当前页。</li>
        </ul>

        <h3 class="impl__h3">05 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 面包屑怎么同时支持站内路由和外链？</dt>
          <dd>按 href &gt; to &gt; path 决定渲染 <code>&lt;a&gt;</code> 还是 <code>router-link</code>，语义不同不合并。</dd>
          <dt>Q2 末项为什么强制不可点？</dt>
          <dd>末项是当前页，可点会导致重复 push、history 冗余；判定用下标而不是有无 to。</dd>
          <dt>Q3 分隔符为什么在循环里判？</dt>
          <dd>只在项之间出现，靠 CSS 隐藏最后一个在换行/布局变化时容易失效。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.breadcrumb-demo {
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
      margin: 0 0 20px;
      font-size: 20px;
      font-weight: 600;
    }

    h3 {
      margin: 0 0 12px;
      font-size: 16px;
      font-weight: 600;
    }
  }
}

.bc__tabs {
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
