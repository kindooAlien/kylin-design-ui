<script setup lang="ts">
import { ref } from 'vue'
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import {
  codeRegistry,
  codePath,
  codeRules,
  codeWatch,
  codeValidate,
  codeLabel,
} from './impl-snippets'
import BasicDemo from './demos/basic.vue'
import LayoutDemo from './demos/layout.vue'
import CustomRulesDemo from './demos/custom-rules.vue'
import DisabledDemo from './demos/disabled.vue'
import LoginDemo from './demos/login.vue'
import SearchDemo from './demos/search.vue'
import basicCode from './demos/basic.vue?raw'
import layoutCode from './demos/layout.vue?raw'
import customRulesCode from './demos/custom-rules.vue?raw'
import disabledCode from './demos/disabled.vue?raw'
import loginCode from './demos/login.vue?raw'
import searchCode from './demos/search.vue?raw'
import { apiProps, apiEvents, apiSlots, apiItemProps, apiItemSlots } from './api-data'

/** 内容区两个页签：用例（默认）/ 实现原理 */
const tab = ref('demo')
</script>

<template>
  <section class="form-demo">
    <h1>Form 表单</h1>

    <p>
      表单容器：统一 model 数据域、rules 校验与 label 布局；校验基于 async-validator，
      Rule 写法兼容 antd Form 与 Element Plus Form。
    </p>
    <KTab v-model="tab" class="form-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="完整表单" description="集成 Input / InputNumber / Select / DatePicker / Radio / Switch / Rate / Slider 等控件；控件直接 v-model 绑定 model 字段，值变化即校验；validate() 提交校验、resetFields() 重置。" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="表单布局" description="label-position 控制标签位置（left / right / top），inline 开启行内布局。" :code="layoutCode">
      <LayoutDemo />
    </DemoBlock>

    <DemoBlock title="自定义校验规则" description="rules 支持自定义 validator：Promise 风格（resolve 通过 / reject 报错，适合异步接口校验）与回调风格 callback(error)，可与内置规则混用。" :code="customRulesCode">
      <CustomRulesDemo />
    </DemoBlock>

    <DemoBlock title="禁用表单" description="KForm 设置 disabled 后，表单项整体置灰并阻断交互，可动态开关。" :code="disabledCode">
      <DisabledDemo />
    </DemoBlock>

    <DemoBlock title="登录表单" description="用户名 + 密码 + Remember me，通栏提交按钮。" :code="loginCode">
      <LoginDemo />
    </DemoBlock>

    <DemoBlock title="行内搜索表单" description="inline 行内布局配合 KGrid（KRow / KCol 24 栅格）一行放 4 个字段，集成 Input / Select / DatePicker / InputNumber / Cascader / TreeSelect / TimePicker。" :code="searchCode">
      <SearchDemo />
    </DemoBlock>

    <section class="form-demo__api">
      <h2>API</h2>
      <h3>Form</h3>
      <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
      <h3>Form Item</h3>
      <APITable :props="apiItemProps" :slots="apiItemSlots" />
    </section>
      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 字段收集：provide / inject + 注册表</h3>
        <p class="impl__p">
          Form 不遍历子组件找表单项，而是 <code>provide</code> 一份上下文（model、rules、
          labelWidth、disabled），FormItem 注入后<b>把自己登记进注册表</b>。
        </p>
        <ul class="impl__list">
          <li>FormItem 可能被 Grid / Collapse / Drawer 隔开，遍历子节点根本拿不到；</li>
          <li>注册后可以按 <code>prop</code> 精确校验（<code>validateField</code>），
            不必每次全表跑；</li>
          <li>卸载时注销 —— 漏了这步就会去校验已销毁字段，报错甚至内存泄漏。</li>
        </ul>
        <DocCode :code="codeRegistry" lang="ts" title="实现：上下文与字段注册表" />

        <h3 class="impl__h3">02 点路径：profile.age 这类嵌套字段</h3>
        <p class="impl__p">
          字段名支持 <code>a.b.c</code>，取值/写值都按路径下钻；写值时<b>中间节点不存在就自动创建</b>。
          这样 <code>resetFields()</code> 能把 <code>profile.age</code> 还原成初始值，
          而不是把整个 <code>profile</code> 对象替换掉。
        </p>
        <DocCode :code="codePath" lang="ts" title="实现：按路径读写" />

        <h3 class="impl__h3">03 规则合并与 async-validator</h3>
        <p class="impl__p">
          同一个字段的规则来自两处：FormItem 自己写的 <code>rules</code> 与 Form 统一配置的
          <code>rules[prop]</code>，合并时<b>item 级在前</b>，配合
          <code>firstFields: true</code> 优先给出更具体的提示（比如「请输入手机号」而不是「必填」）。
        </p>
        <p class="impl__p">
          每个字段<b>单独建一个 schema</b>，而不是整表建一个：这样单字段校验、错误归属、
          校验时机都能独立控制。
        </p>
        <DocCode :code="codeRules" lang="ts" title="实现：规则合并与单字段校验" />

        <h3 class="impl__h3">04 值一变就校验，但要跳过两种时机</h3>
        <p class="impl__p">
          校验由 <code>watch</code> model 字段触发，但必须跳过两种情况，否则一进页面就一片红：
        </p>
        <ul class="impl__list">
          <li><b>初始赋值 / 回填</b>：<code>oldVal === undefined</code>；</li>
          <li><b>resetFields 写回初始值</b>：<code>val === initialValue</code>。</li>
        </ul>
        <DocCode :code="codeWatch" lang="ts" title="实现：值变化的校验时机" />

        <h3 class="impl__h3">05 校验结果：错误信息从哪来</h3>
        <p class="impl__p">
          校验失败时 <code>async-validator</code> 抛的是
          <code>{ errors: [...], fields: {...} }</code> 结构，取
          <code>errors[0].message</code> 作为展示文案；同时把结果冒泡给 Form
          （<code>emitValidate</code>），Form 汇总后决定整表通过与否。
          <code>validate()</code> 同时支持 Promise 与 callback 两种风格。
        </p>
        <DocCode :code="codeValidate" lang="ts" title="实现：单字段校验与结果冒泡" />

        <h3 class="impl__h3">06 必填星号与错误展示的优先级</h3>
        <p class="impl__p">
          星号位置跟着 <code>labelPosition</code> 走（右对齐布局放文字后、其它布局放前面）；
          错误信息优先级是 <b>手动 <code>error</code> &gt; 自动校验结果</b>，
          并且 <code>showMessage</code>（item 级 / form 级）都能整体关掉展示。
        </p>
        <DocCode :code="codeLabel" lang="vue" title="实现：星号位置与错误展示" />

        <h3 class="impl__h3">07 已知取舍</h3>
        <ul class="impl__list">
          <li><b>没有校验竞态保护</b>：快速连续修改同一个字段时，先发起的异步校验若后返回，
            会覆盖后发起的结果（正确做法是给每次校验打 token/序号，只接受最新一次）。</li>
          <li><b>每次校验都 new 一个 Schema</b>：字段多、校验频繁时有额外构造开销，
            可以按字段缓存。</li>
          <li><b>只有 change 时机</b>：没有 <code>trigger: 'blur'</code> 这类细粒度控制，
            想做「失焦才校验」需要业务自己在控件上挂 blur。</li>
          <li><b>没有 <code>scrollToError</code></b>：长表单提交失败后不会自动滚到第一个错误项
            （虽然已经渲染了 <code>data-k-form-field</code> 属性，具备实现基础）。</li>
        </ul>

        <h3 class="impl__h3">08 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 表单组件怎么把校验规则和能力下发给每个字段？</dt>
          <dd><code>provide/inject</code> 传上下文，FormItem 挂载时把自己（validate / clearValidate / resetField）注册进 Form 的注册表，卸载注销。</dd>
          <dt>Q2 为什么每个字段单独建 schema？</dt>
          <dd>可以按字段独立校验与定位错误，避免整表校验的耦合；配合 <code>firstFields</code> 只取首条错误。</dd>
          <dt>Q3 一进页面就报红怎么解决？</dt>
          <dd>watch 里跳过「初始赋值」和「reset 写回」两种时机；另外 resetFields 要用挂载时的初始值快照，而不是置空。</dd>
          <dt>Q4 异步校验有什么坑？</dt>
          <dd>竞态：旧请求后返回会覆盖新结果，需要序号/token 只采纳最新一次；另外快速输入要防抖。</dd>
          <dt>Q5 item 级 rules 和 form 级 rules 冲突怎么办？</dt>
          <dd>合并成数组，item 级放前面，靠 <code>firstFields</code> 让更具体的规则先生效。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped>
.form-demo {
  padding: 24px;
}

.form-demo__api {
  margin-top: 32px;
}

.form-demo__tabs {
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
