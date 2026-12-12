<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeCollect, codeIndicator, codeTiming, codeFallback } from './impl-snippets'
import BasicDemo from './demos/basic.vue'
import UncontrolledDemo from './demos/uncontrolled.vue'
import DataDrivenDemo from './demos/data-driven.vue'
import SettingsDemo from './demos/settings.vue'
import ScrollableDemo from './demos/scrollable.vue'
import EditableDemo from './demos/editable.vue'
import CustomDemo from './demos/custom.vue'
import basicCode from './demos/basic.vue?raw'
import uncontrolledCode from './demos/uncontrolled.vue?raw'
import dataDrivenCode from './demos/data-driven.vue?raw'
import settingsCode from './demos/settings.vue?raw'
import scrollableCode from './demos/scrollable.vue?raw'
import editableCode from './demos/editable.vue?raw'
import customCode from './demos/custom.vue?raw'
import { apiProps, apiEmits, apiSlots, paneProps } from './api-data'

const tab = ref("demo")
</script>

<template>
  <section class="tab-demo">
    <h1>Tab 组件用例</h1>
    <p>传统普通选项卡：选中项文字高亮并带有下划线指示条，点击即可切换。支持 v-model 受控、default-key 非受控与 items 数据驱动三种用法。</p>
    <KTab v-model="tab" class="tabdemo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock
      title="基础用法"
      description="v-model 受控当前激活项，选中项文字高亮，底部下划线指示条平滑滑动跟随。"
      :code="basicCode"
    >
      <BasicDemo />
    </DemoBlock>

    <DemoBlock
      title="非受控"
      description="default-key 指定初始激活项，由组件内部自行维护激活状态。"
      :code="uncontrolledCode"
    >
      <UncontrolledDemo />
    </DemoBlock>

    <DemoBlock
      title="数据驱动"
      description="通过 :items 数组定义选项卡，配合 #pane 插槽渲染面板内容。"
      :code="dataDrivenCode"
    >
      <DataDrivenDemo />
    </DemoBlock>

    <DemoBlock
      title="均分 / 内外边距 / 指示条宽度"
      description="stretch 均分局内宽度；item-padding / item-margin 控制选项内、外边距；indicator 控制下划线指示条宽度（整条 or 跟随文字）。"
      :code="settingsCode"
    >
      <SettingsDemo />
    </DemoBlock>

    <DemoBlock
      title="溢出滚动"
      description="选项卡过多超出宽度时，可通过前后箭头或鼠标拖拽滚动查看。"
      :code="scrollableCode"
    >
      <ScrollableDemo />
    </DemoBlock>

    <DemoBlock
      title="可添加 / 可关闭"
      description="addable 显示“+”添加按钮，closable 在每个选项卡头显示关闭按钮；通过 add / tab-remove 事件动态增删。"
      :code="editableCode"
    >
      <EditableDemo />
    </DemoBlock>

    <DemoBlock
      title="自定义标题与动画"
      description="#label 插槽自定义标题（加粗/换色）；active-color 自定义 hover/激活颜色与下划线；indicator-transition 控制滑行动画；indicator-style 自定义下划线的颜色/高度/圆角。"
      :code="customCode"
    >
      <CustomDemo />
    </DemoBlock>

    <!-- API 文档 -->
    <section class="tab-demo__api">
      <h2>API</h2>

      <h3>KTab Props</h3>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />

      <h3 class="api-sub" >KTabPane Props</h3>
      <APITable :props="paneProps" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 架构：父组件直接读子 vnode</h3>
        <p class="impl__p">
          页签是声明式写的（<code>&lt;KTab&gt;&lt;KTabPane /&gt;&lt;/KTab&gt;</code>），
          父组件<b>不靠子组件注册</b>，而是遍历自己的默认插槽 vnode 树，把
          <code>KTabPane</code> 摘出来拿到 key / label / disabled。
        </p>
        <p class="impl__p">
          为什么不用 provide/inject？因为<b>页签顺序和标签文字必须在渲染前就知道</b>——
          要先画 tab 头才能决定哪个面板显示；而 inject 只能拿到已挂载的实例，
          顺序由挂载时间决定，和书写顺序对不上，首帧还会闪。
        </p>
        <DocCode :code="codeCollect" lang="ts" title="实现：vnode 收集" />

        <h3 class="impl__h3">02 指示条：位置只能实测，算不出来</h3>
        <p class="impl__p">
          下划线的位置与宽度受文字宽度、图标、内边距、字号共同影响，
          <b>纯计算必然对不齐</b>，只能读 <code>offsetLeft / offsetWidth</code>。
          <code>indicator="label"</code> 模式还要减掉左右 padding，让指示条只盖住文字。
        </p>
        <DocCode :code="codeIndicator" lang="ts" title="实现：指示条测量" />

        <h3 class="impl__h3">03 重算时机：必须包在 nextTick 里</h3>
        <p class="impl__p">
          三个时机都要重算：切换激活项、尺寸相关 props 变化、页签增删（关闭一个 tab 后面全部左移）。
          而且<b>所有重算都必须 <code>nextTick</code></b> ——
          否则量到的是上一次布局，指示条会慢一帧、看起来在追赶。
        </p>
        <DocCode :code="codeTiming" lang="ts" title="实现：重算时机与 nextTick" />

        <h3 class="impl__h3">04 activeKey 兜底：选中项被移除之后</h3>
        <p class="impl__p">
          非受控模式下，如果当前 <code>activeKey</code> 已不在 panes 里（比如那一页被关闭），
          要<b>回落到第一个可用页签</b>，否则会出现"所有面板都不显示"的空态。
          受控模式则<b>不做兜底</b>：外部传什么就显示什么，组件不能擅自改外部状态。
        </p>
        <DocCode :code="codeFallback" lang="ts" title="实现：激活项兜底" />

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>指示条依赖 DOM 测量</b>：字体异步加载完成（webfont）后宽度会变，需要额外监听或重算，否则会偏。</li>
          <li><b>没有横向虚拟滚动</b>：页签很多时靠 <code>scrollable</code> 横滚，但没有做"激活项自动滚入视野"。</li>
          <li><b>只支持一层页签</b>：嵌套页签需要自己在面板里再放一个 KTab（本项目文档页就是这么用的）。</li>
          <li><b>页签顺序完全等于书写顺序</b>，不支持排序/拖拽调整。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 Tabs 怎么知道有哪些页签？</dt>
          <dd>父组件递归遍历默认插槽 vnode，识别 <code>KTabPane</code> 并摘出 props —— 同步、有顺序、首帧可用。</dd>
          <dt>Q2 下划线（指示条）怎么定位？</dt>
          <dd>读激活 tab 元素的 <code>offsetLeft / offsetWidth</code>，label 模式再扣掉 padding；纯计算对不齐。</dd>
          <dt>Q3 为什么测量要放在 nextTick？</dt>
          <dd>DOM 还没更新完就量，拿到的是旧布局，指示条会慢一帧。</dd>
          <dt>Q4 关掉当前激活页签后怎么处理？</dt>
          <dd>非受控回落到第一个可用页签；受控交给外部改 modelValue，组件不擅自改。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.tab-demo {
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

    .api-sub {
      margin: 28px 0 12px;
      font-size: 16px;
      font-weight: 600;
    }
  }
}

.tabdemo__tabs {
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
