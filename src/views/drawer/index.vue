<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeStack, codeIsTop, codePushed, codeOverlay } from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

import placementCode from './demos/placement.vue?raw'
import sizeCode from './demos/size.vue?raw'
import extraFooterCode from './demos/extra-footer.vue?raw'
import pushCode from './demos/push.vue?raw'
import loadingCode from './demos/loading.vue?raw'
import maskCode from './demos/mask.vue?raw'

import PlacementDemo from './demos/placement.vue'
import SizeDemo from './demos/size.vue'
import ExtraFooterDemo from './demos/extra-footer.vue'
import PushDemo from './demos/push.vue'
import LoadingDemo from './demos/loading.vue'
import MaskDemo from './demos/mask.vue'

const tab = ref("demo")
</script>

<template>
  <section class="drawer-demo">
    <h1>Drawer 组件用例</h1>
    <p>从屏幕四边滑出的浮层面板，适合表单编辑、详情查看等需要较大承载空间又不完全遮挡页面的场景。遮罩、teleport、点击遮罩关闭复用 KOverlay；面板滑入滑出与 KDialog 采用同一套双 rAF 动画模式，关闭时向原方向收起（打开期间方向锁定，不受外部状态变化影响）。</p>
    <KTab v-model="tab" class="drawer-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="placement 控制四个方向弹出：right（默认）/ left / top / bottom" :code="placementCode">
      <PlacementDemo />
    </DemoBlock>

    <DemoBlock title="尺寸" description="size 预设 default 378px / large 736px（与 AntD 一致）；width / height 自定义厚度，支持数字或任意 CSS 长度" :code="sizeCode">
      <SizeDemo />
    </DemoBlock>

    <DemoBlock title="extra 与 footer" description="extra 放标题栏右侧的次要操作；footer 放底部按钮组（表单类抽屉的典型形态）；headerStyle / bodyStyle / footerStyle 可做样式定制" :code="extraFooterCode">
      <ExtraFooterDemo />
    </DemoBlock>

    <DemoBlock title="多层抽屉（push 推开）" description="同方向叠加时，底层抽屉被自动推开（默认 180px，push 数字可自定义 / false 关闭）；ESC 与点遮罩只关闭最上层" :code="pushCode">
      <PushDemo />
    </DemoBlock>

    <DemoBlock title="加载态" description="loading 为 true 时内容区被局部加载态覆盖（组合复用 KLoading 的 local 模式）" :code="loadingCode">
      <LoadingDemo />
    </DemoBlock>

    <DemoBlock title="遮罩类型" description="maskType 控制遮罩类型：dimmed 暗色蒙层（默认）/ blur 毛玻璃（AntD v6 遮罩 demo 同款，蒙层背景不变 + backdrop-filter: blur(4px)）" :code="maskCode">
      <MaskDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="drawer-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 模块级栈：多层抽屉的真相</h3>
        <p class="impl__p">
          抽屉可以叠多层（列表里开详情、详情里再开编辑）。为了让「谁在上面」可判定，
          组件维护一个<b>模块级栈</b>，每个实例拿到自增 id，打开入栈、关闭出栈。
          出栈必须按 id 找而不是 pop —— 关闭顺序不一定与打开顺序一致（可以直接点遮罩关掉下面那层）。
        </p>
        <DocCode :code="codeStack" lang="ts" title="实现：抽屉栈" />

        <h3 class="impl__h3">02 只有栈顶响应 ESC</h3>
        <p class="impl__p">
          这是多层弹层最容易被忽略的一点：如果每层都监听 ESC，
          一次按键会把叠着的抽屉全关掉，用户的感觉是"我想关最上面那个，结果全没了"。
          正确做法是只让<b>栈顶</b>响应。
        </p>
        <DocCode :code="codeIsTop" lang="ts" title="实现：栈顶判定" />

        <h3 class="impl__h3">03 被覆盖时「推开」一段距离</h3>
        <p class="impl__p">
          两层同方向抽屉叠在一起时，下面那层要往反方向平移一段，
          让用户看到"底下还压着一层"。判定方式是看<b>栈里自己后面还有没有同方向抽屉</b>；
          多层叠加只按一层距离处理（与 AntD 一致），否则会推出很远的怪效果。
        </p>
        <DocCode :code="codePushed" lang="ts" title="实现：推开距离" />

        <h3 class="impl__h3">04 遮罩与内容：层级交给 overlay 统一管</h3>
        <p class="impl__p">
          遮罩与抽屉本体由同一个 <code>KOverlay</code> 容器管理层级，
          业务不需要自己算"这次该给多少 z-index"。自己算的后果很典型：
          多层弹窗时后开的内容被先开的遮罩盖住。
        </p>
        <DocCode :code="codeOverlay" lang="vue" title="实现：遮罩与层级" />

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>没有焦点陷阱（focus trap）</b>：打开抽屉后 Tab 仍能跑到背后的页面元素上，
            无障碍不达标；正确做法是记录打开前焦点、把 Tab 循环限制在抽屉内。</li>
          <li><b>没有锁定 body 滚动</b>：抽屉打开时背景页面仍可滚动（
            需要 <code>overflow: hidden</code> 并还原原值）。</li>
          <li><b>ESC 与遮罩关闭的优先级</b>只由 <code>closeOnPressEscape</code> /
            <code>closeOnClickOverlay</code> 两个开关控制，没有"先确认再关闭"的拦截钩子。</li>
          <li><b>栈是模块级</b>：跨 iframe / 微前端隔离的环境无法共享，
            多层结构各自算自己的栈。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 多层弹层怎么保证 ESC 只关最上面那层？</dt>
          <dd>维护模块级栈，只有栈顶实例响应 ESC；出栈按 id 查找，兼容乱序关闭。</dd>
          <dt>Q2 为什么下面那层要平移？</dt>
          <dd>让用户感知到底下还有内容；判定"我后面是否还有同方向抽屉"，多层只推一层距离。</dd>
          <dt>Q3 z-index 为什么要统一管理？</dt>
          <dd>各自算必然出现"后开的内容被先开的遮罩盖住"；由 overlay 统一分配或显式传值。</dd>
          <dt>Q4 模态弹层还缺什么？</dt>
          <dd>焦点陷阱与 body 滚动锁 —— 本项目两者都还没做，是已知缺口。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.drawer-demo {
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

.drawer-demo__tabs {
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
