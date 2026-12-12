<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeGroupCtx, codeTextScale, codeFallback, codeOverflow } from './impl-snippets'
import { apiProps, apiEvents, apiSlots, groupApiProps } from './api-data'
import BasicDemo from './demos/basic.vue'
import basicCode from './demos/basic.vue?raw'
import TypeDemo from './demos/type.vue'
import typeCode from './demos/type.vue?raw'
import DynamicDemo from './demos/dynamic.vue'
import dynamicCode from './demos/dynamic.vue?raw'
import GroupDemo from './demos/group.vue'
import groupCode from './demos/group.vue?raw'

const tab = ref("demo")
</script>

<template>
  <section class="avatar-demo">
    <h1>Avatar 头像</h1>
    <p>
      用来代表用户或事物，支持图片、图标或字符展示。字符型头像超出宽度时自动缩放字号；
      图片加载失败自动回退；组合展示用 AvatarGroup，支持 maxCount 溢出折叠与气泡预览。
    </p>
    <KTab v-model="tab" class="avatar-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基本" description="头像有三种尺寸（small / default / large，或数字 px），两种形状（circle / square）可选" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock
      title="类型"
      description="支持图片、Icon、字符三种类型；icon 和字符型可自定义背景色及文字色；图片加载失败自动回退（icon > 字符 > 默认图标）"
      :code="typeCode"
    >
      <TypeDemo />
    </DemoBlock>

    <DemoBlock title="自动调整字符大小" description="字符较长时按头像宽度自动缩放，gap 控制字符距左右边界的像素" :code="dynamicCode">
      <DynamicDemo />
    </DemoBlock>

    <DemoBlock
      title="AvatarGroup"
      description="头像组合重叠展示；maxCount 超出折叠为 +N，hover 气泡预览溢出成员；size / shape 由组统一下发"
      :code="groupCode"
    >
      <GroupDemo />
    </DemoBlock>

    <section class="avatar-demo__api">
      <h2>API</h2>
      <h3>Avatar</h3>
      <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
      <h3>AvatarGroup</h3>
      <APITable :props="groupApiProps" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 Group 上下文：默认值继承，局部优先</h3>
        <p class="impl__p">
          <code>AvatarGroup</code> 用 <code>provide</code> 下发默认 <code>size/shape</code>，
          子 <code>Avatar</code> 用 <code>inject</code> 取，取值顺序是
          <b>props 显式值 → group 默认值 → 组件默认值</b>。
          key 用 <code>Symbol</code> 避免和业务自己的 provide 撞名。
        </p>
        <DocCode :code="codeGroupCtx" lang="ts" title="实现：上下文继承" />

        <h3 class="impl__h3">02 字符自适应：量完宽度再按比例缩字号</h3>
        <p class="impl__p">
          头像方框尺寸固定、字符长度不定：一个字很宽松、三个字可能溢出。
          CSS 无法让字号自适应"实际渲染宽度"，所以要<b>量一次文字宽度</b>后
          <code>scale = available / textWidth</code>。
        </p>
        <p class="impl__p">
          关键是<b>设下限 0.25</b>：超长文案否则会把字号缩到看不见。
          这是个纯 JS 测量 + 缩放的算法，没有 CSS 等价物。
        </p>
        <DocCode :code="codeTextScale" lang="ts" title="算法：文字缩放" />

        <h3 class="impl__h3">03 形态优先级与失败回退</h3>
        <p class="impl__p">
          优先级：<b>src（图片）→ character（字符）→ icon（图标）→ 默认 user 图标</b>。
          图片 <code>onError</code> 时置内部 <code>failed</code> 并 emit，
          回退到字符/图标，避免破图；<code>failed</code> 必须是内部状态，
          否则每次重渲染都会再试一次图片、闪一下破图。
        </p>
        <DocCode :code="codeFallback" lang="ts" title="实现：回退链" />

        <h3 class="impl__h3">04 溢出折叠：+N 而不是全渲染</h3>
        <p class="impl__p">
          Group 只渲染前 <code>maxCount</code> 项，其余折成一个 <code>+N</code>；
          N = 总数 - maxCount。折叠项复用 Avatar 自身的字符形态，
          所以尺寸/形状自动跟随 group，不必单独写样式。
        </p>
        <DocCode :code="codeOverflow" lang="ts" title="实现：折叠" />

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>文字缩放靠测量</b>：字体异步加载完成后宽度会变，需要在 <code>document.fonts.ready</code> 后重算。</li>
          <li><b>不支持多字符头像的换行/裁剪策略</b>，只有缩小。</li>
          <li><b>折叠是「前 N 个」</b>，不支持按优先级挑选要保留的头像。</li>
          <li><b>图片失败没有默认占位图</b>，只有回退到字符/图标。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 AvatarGroup 怎么让子项共享尺寸？</dt>
          <dd>provide/inject 下发默认值，子项 props 优先、其次 group、最后组件默认；key 用 Symbol 防撞名。</dd>
          <dt>Q2 字符头像怎么防溢出？</dt>
          <dd>测量文字实际宽度后按 <code>available / textWidth</code> 缩放字号，并设下限（0.25）防止缩到看不见。</dd>
          <dt>Q3 图片加载失败怎么处理？</dt>
          <dd>onError 置内部 failed 并 emit，回退到字符/图标；failed 必须记住，否则会反复闪破图。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped>
.avatar-demo {
  padding: 24px;
}

.avatar-demo h1 {
  margin-bottom: 8px;
}

.avatar-demo > p {
  margin: 0 0 24px;
  color: #666;
}

.avatar-demo__api {
  margin-top: 32px;
}

.avatar-demo__api h3 {
  margin: 16px 0 8px;
}

.avatar-demo__tabs {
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
