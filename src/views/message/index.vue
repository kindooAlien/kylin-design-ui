<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeQueue, codeTimer, codeRender, codeDismiss } from './impl-snippets'
import KMessage from '@/components/message/index'
import { apiProps, apiEmits, apiSlots } from './api-data'

import basicCode from './demos/basic.vue?raw'
import vnodeCode from './demos/vnode.vue?raw'
import longCode from './demos/long.vue?raw'
import durationCode from './demos/duration.vue?raw'
import callbacksCode from './demos/callbacks.vue?raw'
import closableCode from './demos/closable.vue?raw'
import effectsCode from './demos/effects.vue?raw'
import iconsCode from './demos/icons.vue?raw'
import customClassCode from './demos/custom-class.vue?raw'
import multipleCode from './demos/multiple.vue?raw'
import overflowCode from './demos/overflow.vue?raw'
import clearCode from './demos/clear.vue?raw'

import BasicDemo from './demos/basic.vue'
import VNodeDemo from './demos/vnode.vue'
import LongDemo from './demos/long.vue'
import DurationDemo from './demos/duration.vue'
import CallbacksDemo from './demos/callbacks.vue'
import ClosableDemo from './demos/closable.vue'
import EffectsDemo from './demos/effects.vue'
import IconsDemo from './demos/icons.vue'
import CustomClassDemo from './demos/custom-class.vue'
import MultipleDemo from './demos/multiple.vue'
import OverflowDemo from './demos/overflow.vue'
import ClearDemo from './demos/clear.vue'

/** 内容区两个页签：用例（默认）/ 实现原理 */
const tab = ref("demo")
</script>

<template>
  <section class="message-demo">
    <h1>Message 组件用例</h1>
    <p>全局提示，常用于主动操作后的反馈。参考 Ant Design message：顶部居中、按内容自适应宽度、图标随类型着色，支持编程式调用。</p>
    <KTab v-model="tab" class="message-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="success / error / warning / info / loading 五种类型，默认 3 秒自动关闭" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="VNode 内容" description="第一个参数支持 VNode，内容里可以嵌图标、加粗等富文本" :code="vnodeCode">
      <VNodeDemo />
    </DemoBlock>

    <DemoBlock title="长文本" description="消息内容较长时自动换行，宽度不超过视口" :code="longCode">
      <LongDemo />
    </DemoBlock>

    <DemoBlock title="自定义时长" description="duration 参数控制显示时长（毫秒），默认 3000，传 0 不自动关闭" :code="durationCode">
      <DurationDemo />
    </DemoBlock>

    <DemoBlock title="回调" description="onClose 在消息关闭时触发（手动 / 自动 / 超限移除均触发）；onClick 在点击消息体时触发" :code="callbacksCode">
      <CallbacksDemo />
    </DemoBlock>

    <DemoBlock title="可关闭" description="默认不显示关闭按钮（与 Ant Design 一致），closable: true 开启" :code="closableCode">
      <ClosableDemo />
    </DemoBlock>

    <DemoBlock title="不同效果" description="light（白色背景 + 浅边框，默认）/ plain（type 浅色背景）/ dark（type 深色背景 + 白色文字）" :code="effectsCode">
      <EffectsDemo />
    </DemoBlock>

    <DemoBlock title="自定义图标" description="icon 传 iconfont 名覆盖默认图标；传空字符串隐藏图标" :code="iconsCode">
      <IconsDemo />
    </DemoBlock>

    <DemoBlock title="自定义样式" description="通过 customClass 追加到消息体根节点做样式定制" :code="customClassCode">
      <CustomClassDemo />
    </DemoBlock>

    <DemoBlock title="多条消息" description="支持同时显示多条消息，自动堆叠" :code="multipleCode">
      <MultipleDemo />
    </DemoBlock>

    <DemoBlock title="超出限制" description="最多同时显示 5 条，超出时最早的消息被移除（并触发其 onClose）" :code="overflowCode">
      <OverflowDemo />
    </DemoBlock>

    <DemoBlock title="手动清除" description="调用 message.clear() 清除所有消息" :code="clearCode">
      <ClearDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="message-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>

    <KMessage />
      </KTabPane>
      <KTabPane k="impl" label="实现原理">
<h3 class="impl__h3">01 命令式 API：模块级单例队列</h3>
        <p class="impl__p">
          <code>message.success('保存成功')</code> 这种调用不需要在模板里挂组件，是因为队列表存在
          <b>模块顶层</b>（<code>ref([])</code>），任何文件 import 到的都是同一个实例；
          页面上只渲染一个 <code>KMessage</code> 组件负责把队列画出来。
        </p>
        <p class="impl__p">
          对比另一种做法（每次调用 <code>createVNode</code> + <code>render</code> 挂一个新实例）：
          队列式的 DOM 与动画统一、全局配置只维护一份、批量关闭只是操作数组；
          逐实例挂载则要自己管容器创建、卸载与内存。
        </p>
        <DocCode :code="codeQueue" lang="ts" title="实现：队列与 open" />

        <h3 class="impl__h3">02 定时器：每条独立计时，关闭必须清理</h3>
        <p class="impl__p">
          每条消息有自己的 <code>duration</code>，所以定时器按 <code>id</code> 存进 <code>Map</code>；
          <code>duration: 0</code> 表示不自动关闭。关闭时如果只 <code>clearTimeout</code>
          不 <code>delete</code>，Map 会随会话越积越大 —— 这是很容易漏的内存点。
        </p>
        <DocCode :code="codeTimer" lang="ts" title="实现：计时与清理" />

        <h3 class="impl__h3">03 渲染侧：只做「把队列画出来」</h3>
        <p class="impl__p">
          <code>KMessage</code> 本身没有状态逻辑，就是 <code>Teleport</code> 到 body +
          <code>TransitionGroup</code> 遍历队列。用 <code>TransitionGroup</code> 的好处是
          增删消息时的进场 / 离场 / 剩余项重排（FLIP）全自动，不必手写高度与位移动画。
        </p>
        <DocCode :code="codeRender" lang="vue" title="实现：渲染与动画" />

        <h3 class="impl__h3">04 三条关闭路径收敛到同一个 dismiss</h3>
        <p class="impl__p">
          自动超时、点关闭按钮、超出上限被淘汰 —— 三条路径都调用同一个 <code>dismiss(id)</code>，因此：
        </p>
        <ul class="impl__list">
          <li><code>onClose</code> 只会触发一次（<code>findIndex</code> 找不到就 return，天然幂等）；</li>
          <li>定时器一定被清掉，不会出现「已关闭的消息又弹一次回调」；</li>
          <li>业务不需要关心这条是<b>怎么</b>消失的，只在 <code>onClose</code> 里收尾。</li>
        </ul>
        <DocCode :code="codeDismiss" lang="ts" title="实现：关闭路径的统一" />

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>队列上限 5 条</b>（<code>MAX</code> 为常量），未暴露成全局配置。</li>
          <li><b>不能原地更新已有消息</b>：<code>loading</code> 想变 <code>success</code>
            只能关掉旧的再开一条（AntD 支持传 <code>key</code> 原地更新）。</li>
          <li><b>没有全局默认值</b>（统一 <code>duration</code> / <code>effect</code>），每条都要传。</li>
          <li><b>队列在模块作用域</b>：SSR 多请求会共享同一份（本项目纯客户端，暂无影响）。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 命令式组件（message / notice）怎么实现的？</dt>
          <dd>模块级单例队列 + 一个常驻渲染组件；调用方只 push 队列，渲染组件负责 Teleport 渲染与增删动画。</dd>
          <dt>Q2 为什么不每次 createVNode 挂新实例？</dt>
          <dd>统一 DOM 与动画、全局配置只维护一份、批量操作只是数组操作；逐实例要自己管容器与卸载。</dd>
          <dt>Q3 自动关闭的定时器要注意什么？</dt>
          <dd>按 id 存 Map，关闭时 clear + delete；手动关闭必须取消定时器，否则会二次触发回调。</dd>
          <dt>Q4 超限淘汰怎么做才不出错？</dt>
          <dd>淘汰也走同一个 dismiss（幂等：找不到就 return），保证 onClose 只触发一次且定时器被清理。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.message-demo {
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

.message-demo__tabs {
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
