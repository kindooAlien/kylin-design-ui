<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeMount, codePromise, codeSettled, codeUnmount, codeValidator } from './impl-snippets'
import { apiProps, apiEmits, apiSlots, apiMethods } from './api-data'

import alertCode from './demos/alert.vue?raw'
import confirmCode from './demos/confirm.vue?raw'
import promptCode from './demos/prompt.vue?raw'
import vnodeCode from './demos/vnode.vue?raw'
import controlledCode from './demos/controlled.vue?raw'
import maskTypeCode from './demos/mask-type.vue?raw'

import AlertDemo from './demos/alert.vue'
import ConfirmDemo from './demos/confirm.vue'
import PromptDemo from './demos/prompt.vue'
import VNodeDemo from './demos/vnode.vue'
import ControlledDemo from './demos/controlled.vue'
import MaskTypeDemo from './demos/mask-type.vue'

/** 内容区两个页签：用例（默认）/ 实现原理 */
const tab = ref("demo")
</script>

<template>
  <section class="message-box-demo">
    <h1>MessageBox 组件用例</h1>
    <p>模拟系统的消息弹框，用于确认、提醒、输入等交互场景。基于 KDialog 组合封装：外壳复用 Dialog（遮罩 / 动画 / 拖拽 / 底部按钮），内层提供语义图标、内容与可选输入框。支持编程式调用（Promise 语义与 Element Plus MessageBox 一致）与模板受控两种用法。</p>
    <KTab v-model="tab" class="mb-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="Alert 提醒" description="只有确定按钮的提醒弹框；点确定 resolve，点关闭按钮 / ESC reject('close')" :code="alertCode">
      <AlertDemo />
    </DemoBlock>

    <DemoBlock title="Confirm 确认" description="确定 + 取消双按钮，Promise 链式处理确认 / 取消结果" :code="confirmCode">
      <ConfirmDemo />
    </DemoBlock>

    <DemoBlock title="Prompt 输入" description="输入弹框，inputValidator 实时校验（返回 string 为错误文案，非法时确定按钮禁用），确认带出输入值" :code="promptCode">
      <PromptDemo />
    </DemoBlock>

    <DemoBlock title="VNode 内容" description="message 支持 VNode，内容里可嵌图标、富文本" :code="vnodeCode">
      <VNodeDemo />
    </DemoBlock>

    <DemoBlock title="模板受控用法" description="不使用编程式调用，直接在模板里用 v-model 控制显隐，监听 confirm / cancel 事件" :code="controlledCode">
      <ControlledDemo />
    </DemoBlock>

    <DemoBlock title="遮罩类型（毛玻璃）" description="maskType 控制遮罩类型：dimmed 暗色蒙层（默认）/ blur 毛玻璃（透传 KDialog → KOverlay）" :code="maskTypeCode">
      <MaskTypeDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="message-box-demo__api">
      <h2>MessageBox Props</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />

      <h2>编程式 API</h2>
      <table class="methods-table">
        <thead>
          <tr>
            <th style="width: 200px">方法</th>
            <th style="width: 320px">签名</th>
            <th>说明</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in apiMethods" :key="m.name">
            <td>{{ m.name }}</td>
            <td><code>{{ m.signature }}</code></td>
            <td>{{ m.desc }}</td>
          </tr>
        </tbody>
      </table>
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 每次 createApp 挂一个实例（和 Message 不一样）</h3>
        <p class="impl__p">
          <code>messageBox.confirm()</code> 是在调用时 <code>createApp</code> 建一个独立实例、
          挂到一个临时 <code>div</code> 上。这与 <code>Message</code> 的「模块级队列 + 一个常驻组件」
          是两种不同的设计：
        </p>
        <ul class="impl__list">
          <li><b>Message 是通知</b>：可并存多条、位置固定、不需要返回值 → 队列最合适；</li>
          <li><b>MessageBox 是模态交互</b>：同一时刻只该有一个、需要 Promise 结果、
            每个实例的标题/按钮/输入框配置都不同 → 独立实例最直接。</li>
        </ul>
        <DocCode :code="codeMount" lang="ts" title="实现：动态挂载" />

        <h3 class="impl__h3">02 Promise 三态：确定 / 取消 / 关闭</h3>
        <p class="impl__p">
          三种结果对应不同的交互动因，必须区分：
          点「确定」<code>resolve({ action: 'confirm', value })</code>（prompt 带出输入值）、
          点「取消」<code>reject('cancel')</code>、
          关闭按钮 / ESC / 点遮罩 <code>reject('close')</code>。
          业务经常需要把「用户主动取消」和「顺手关掉」分开处理。
        </p>
        <DocCode :code="codePromise" lang="ts" title="实现：三态语义" />

        <h3 class="impl__h3">03 幂等：多条路径只结算一次</h3>
        <p class="impl__p">
          点了确定之后，遮罩点击、ESC、外部调用 <code>close()</code> 都可能再来一次。
          没有 <code>settled</code> 标志就会出现「resolve 之后又 reject」，
          Promise 虽然只认第一次，但卸载逻辑会被执行两次。
          另外单实例靠模块级 <code>activeClose</code> 维护：新调用先关掉旧的、
          <code>messageBox.close()</code> 也走同一个句柄。
        </p>
        <DocCode :code="codeSettled" lang="ts" title="实现：结算幂等与单实例" />

        <h3 class="impl__h3">04 卸载时机：等离场动画播完</h3>
        <p class="impl__p">
          <code>modelValue=false</code> 只是开始关闭；真正的
          <code>app.unmount()</code> 与 <code>container.remove()</code> 要等
          <code>closed</code>（离场动画结束）事件。常见 bug 是关闭后立刻卸载，
          过渡动画被直接吃掉，用户看到「闪一下消失」。
        </p>
        <DocCode :code="codeUnmount" lang="ts" title="实现：动画结束再卸载" />

        <h3 class="impl__h3">05 prompt 的校验：返回值即错误文案</h3>
        <p class="impl__p">
          <code>inputValidator</code> 返回 <code>true/undefined</code> 表示合法、
          返回字符串表示不合法且<b>字符串就是错误文案</b>，同时禁用「确定」。
          这样业务只描述规则，不用自己维护错误状态与按钮 disabled。
        </p>
        <DocCode :code="codeValidator" lang="ts" title="实现：输入校验语义" />

        <h3 class="impl__h3">06 已知取舍</h3>
        <ul class="impl__list">
          <li><b>单实例</b>：第二个 confirm 会直接关掉第一个（<code>reject('close')</code>），
            不支持弹框叠加。</li>
          <li><b>没有 <code>beforeClose</code> 钩子</b>：无法实现「校验不通过就不许关」这类业务拦截。</li>
          <li><b>动态实例不进 Vue 组件树</b>：拿不到父级的 <code>provide</code> /
            全局 <code>app.config.globalProperties</code> 之外的上下文。</li>
          <li><b>每个弹框都要建一次 app</b>，高频调用有创建/销毁开销（Message 的队列没有这个问题）。</li>
        </ul>

        <h3 class="impl__h3">07 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 命令式 confirm 怎么把 Promise 结果带回去？</dt>
          <dd>在 <code>new Promise</code> 里创建实例，把 <code>resolve/reject</code> 挂到结算函数上；确定 resolve、取消/关闭 reject 不同字符串。</dd>
          <dt>Q2 为什么要有 settled 标志？</dt>
          <dd>确定按钮、ESC、遮罩、<code>close()</code> 是四条独立路径，可能重复触发；标志保证只结算一次、卸载只执行一次。</dd>
          <dt>Q3 什么时候 unmount？</dt>
          <dd><code>closed</code>（动画结束）之后，否则离场动画被吃掉；同时要 <code>container.remove()</code> 避免遗留空 div。</dd>
          <dt>Q4 单实例怎么实现？</dt>
          <dd>模块级保存当前实例的关闭句柄，新调用先调用它（以 <code>close</code> 语义 reject），再创建新实例。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.message-box-demo {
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
      margin: 32px 0 16px;
      font-size: 20px;
      font-weight: 600;

      &:first-child {
        margin-top: 0;
      }
    }
  }
}

.methods-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;

  th,
  td {
    padding: 10px 12px;
    text-align: left;
    border-bottom: 1px solid var(--k-color-border);
    vertical-align: top;
  }

  th {
    font-weight: 600;
    color: var(--k-color-text);
    background: var(--k-color-bg-tertiary);
  }

  td code {
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--k-color-bg-tertiary);
    font-size: 12px;
  }
}

.mb-demo__tabs {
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
