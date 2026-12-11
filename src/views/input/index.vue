<script setup lang="ts">
import { ref } from 'vue'
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import {
  codeControlled,
  codeComposition,
  codeFormatter,
  codeModifiers,
  codeMaxlength,
  codePassword,
} from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

import basicCode from './demos/basic.vue?raw'
import clearableCode from './demos/clearable.vue?raw'
import sizesCode from './demos/sizes.vue?raw'
import disabledReadonlyCode from './demos/disabled-readonly.vue?raw'
import formatterCode from './demos/formatter.vue?raw'
import iconsCode from './demos/icons.vue?raw'
import textareaCode from './demos/textarea.vue?raw'
import modifiersCode from './demos/modifiers.vue?raw'

import BasicDemo from './demos/basic.vue'
import ClearableDemo from './demos/clearable.vue'
import SizesDemo from './demos/sizes.vue'
import DisabledReadonlyDemo from './demos/disabled-readonly.vue'
import FormatterDemo from './demos/formatter.vue'
import IconsDemo from './demos/icons.vue'
import TextareaDemo from './demos/textarea.vue'
import ModifiersDemo from './demos/modifiers.vue'

/** 内容区两个页签：用例（默认）/ 实现原理 */
const tab = ref('demo')
</script>

<template>
  <section class="input-demo">
    <h1>Input 组件用例</h1>

    <p>用于文本输入的基础表单组件。支持多种类型、尺寸、状态和自定义功能，适用于各类表单场景。</p>

    <KTab v-model="tab" class="input-demo__tabs">
      <KTabPane k="demo" label="组件用例">
    <DemoBlock title="基础用法" description="支持文本输入、密码输入等不同类型" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="可清除" description="clearable 属性开启清除功能" :code="clearableCode">
      <ClearableDemo />
    </DemoBlock>

    <DemoBlock title="尺寸" description="small（小）、default（默认）、large（大）三种尺寸" :code="sizesCode">
      <SizesDemo />
    </DemoBlock>

    <DemoBlock title="禁用与只读" description="disabled（禁用）、readonly（只读）状态控制" :code="disabledReadonlyCode">
      <DisabledReadonlyDemo />
    </DemoBlock>

    <DemoBlock title="格式化输入" description="formatter 和 parser 实现输入格式化和数据解析" :code="formatterCode">
      <FormatterDemo />
    </DemoBlock>

    <DemoBlock title="带图标的输入框" description="prefix-icon（前置图标）、suffix-icon（后置图标）、slot 方式自定义图标" :code="iconsCode">
      <IconsDemo />
    </DemoBlock>

    <DemoBlock title="多行文本" description="type='textarea' 转换为多行文本输入框" :code="textareaCode">
      <TextareaDemo />
    </DemoBlock>

    <DemoBlock title="v-model 修饰符" description="支持 .trim / .lazy / .number 修饰符" :code="modifiersCode">
      <ModifiersDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="input-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>
      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 受控输入：显示值派生，输入后还要手动写回 DOM</h3>
        <p class="impl__p">
          输入框的 <code>value</code> 绑的是 <code>displayValue</code>（由 props 派生），
          而用户一敲键盘，真实 DOM 的值就被浏览器改掉了。如果只 <code>emit</code> 不写回，
          遇到「规范化后与原始输入不一致」的场景（trim / 限长 / formatter / 数字转换），
          Vue 会因为「新旧值相同」而跳过更新，输入框里留着的仍是用户敲的原始内容。
          所以处理完必须把规范化结果手动写回 <code>target.value</code>。
        </p>
        <DocCode :code="codeControlled" lang="ts" title="实现：受控值与手动回写" />

        <h3 class="impl__h3">02 输入法：composition 三态 + 1 秒兜底</h3>
        <p class="impl__p">
          中文/日文输入法在「拼音还没上屏」时也会触发 <code>input</code>，
          这时就去 trim、限长、emit，会把半成品拼音写进 v-model。
          标准做法是用 <code>compositionstart / compositionend</code> 夹住这段时间，期间跳过处理。
        </p>
        <p class="impl__p">
          这里多了一层<b>兜底定时器</b>：部分浏览器在用中文输入法敲单个 ASCII 字符后
          不触发 <code>compositionend</code>，组件会永远停在组合态、输入框像「卡死」。
          用 1 秒超时强制复位，再重新处理这次输入。上屏后还会做
          <code>normalize('NFKC')</code>（全角转半角）与零宽字符清理。
        </p>
        <DocCode :code="codeComposition" lang="ts" title="实现：composition 处理与兜底" />

        <h3 class="impl__h3">03 formatter / parser：显示值与存储值分离</h3>
        <p class="impl__p">
          两个方向各管一头：<code>formatter</code> 把存储值转成显示值（
          <code>13800138000</code> → <code>138 0013 8000</code>），
          <code>parser</code> 把用户输入还原成存储值（去掉分隔符）。
          只做其中一半，就会出现「显示好看但 v-model 里带格式」或「存的是干净值但显示很乱」。
        </p>
        <DocCode :code="codeFormatter" lang="ts" title="实现：双向转换" />

        <h3 class="impl__h3">04 v-model 修饰符：trim / lazy / number 都是自己实现的</h3>
        <p class="impl__p">
          <code>.trim</code> 与 <code>.number</code> 在写值前统一处理；
          <code>.lazy</code> 则是「input 阶段直接 return，把 update:modelValue 挪到 change」。
          另外组件自带一个 <code>trim</code> 属性（默认 <code>true</code>），
          所以即使不写 <code>.trim</code> 也会去首尾空格 —— 这一点容易踩坑，
          需要保留空格时要显式传 <code>:trim="false"</code>。
        </p>
        <DocCode :code="codeModifiers" lang="ts" title="实现：三种修饰符" />

        <h3 class="impl__h3">05 maxlength 双轨：原生限长 vs 数据层截断</h3>
        <p class="impl__p">
          没有 <code>formatter</code> 时直接把 <code>maxlength</code> 交给原生 input ——
          原生限长能拦住输入，不会先打进去再被删掉。
          一旦有 formatter，显示长度 ≠ 存储长度（多了分隔符），原生限长会按显示长度算，
          所以必须改为在 <code>syncValue</code> 里 <code>slice</code>。
        </p>
        <DocCode :code="codeMaxlength" lang="ts" title="实现：两条限制路径" />

        <h3 class="impl__h3">06 密码显隐：切换后要还原光标</h3>
        <p class="impl__p">
          <code>type</code> 从 <code>password</code> 切成 <code>text</code> 时，浏览器会重置选区。
          用户正在中间改写密码，点一下「眼睛」光标就跳到末尾，体验很差。
          做法是切换前记下 <code>selectionStart / selectionEnd</code>，
          <code>nextTick</code> 后再 <code>setSelectionRange</code> 还原。
        </p>
        <DocCode :code="codePassword" lang="ts" title="实现：显隐切换与光标保持" />

        <h3 class="impl__h3">07 已知取舍</h3>
        <ul class="impl__list">
          <li><b>计数超限用的是硬编码红色</b>（<code>#ff0000</code>），没有走
            <code>--k-color-error</code>，暗色主题下略微刺眼，应统一到 token。</li>
          <li><b>没有 <code>showPassword</code> 之外的可见性控制</b>，
            也没有暴露「当前是否可见」的状态给外部。</li>
          <li><b>textarea 不复用 input 的 wrapper</b>，两条渲染分支各自维护类名，
            新增属性时容易只改一边。</li>
          <li><b>没有输入节流/防抖</b>，远程搜索类场景需要业务自己包一层。</li>
        </ul>

        <h3 class="impl__h3">08 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 为什么受控输入还要手动写回 DOM？</dt>
          <dd>规范化后的值可能与原始输入相同「字符串比较下不等但 DOM 已是新值」，Vue 的 diff 认为无需更新；不写回就会看到未处理的原文。</dd>
          <dt>Q2 中文输入法要怎么处理？</dt>
          <dd><code>compositionstart</code> 置组合态、期间跳过处理，<code>compositionend</code> 再统一上屏；并对不触发 end 的浏览器加超时兜底。</dd>
          <dt>Q3 formatter 与 parser 为什么要成对出现？</dt>
          <dd>一个负责显示、一个负责还原；只做一半会造成「显示值被写进 v-model」或「存储值直接暴露给用户」。</dd>
          <dt>Q4 有 formatter 时为什么不能用原生 maxlength？</dt>
          <dd>原生按显示字符数算，加了分隔符后长度不符，会在数据层再截一次，必须在 <code>syncValue</code> 里做。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.input-demo {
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

.input-demo__tabs {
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