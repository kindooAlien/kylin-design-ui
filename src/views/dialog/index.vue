<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeOverlay, codeEscape, codeOpenClose } from './impl-snippets'
import { apiProps, apiEvents, apiSlots } from './api-data'

import BasicDemo from './demos/basic.vue'
import basicCode from './demos/basic.vue?raw'
import SizeDemo from './demos/size.vue'
import sizeCode from './demos/size.vue?raw'
import CustomContentDemo from './demos/custom-content.vue'
import customContentCode from './demos/custom-content.vue?raw'
import NoFooterDemo from './demos/no-footer.vue'
import noFooterCode from './demos/no-footer.vue?raw'
import NoCloseDemo from './demos/no-close.vue'
import noCloseCode from './demos/no-close.vue?raw'
import PersistentDemo from './demos/persistent.vue'
import persistentCode from './demos/persistent.vue?raw'
import AsyncCloseDemo from './demos/async-close.vue'
import asyncCloseCode from './demos/async-close.vue?raw'
import NestedDemo from './demos/nested.vue'
import nestedCode from './demos/nested.vue?raw'
import LongContentDemo from './demos/long-content.vue'
import longContentCode from './demos/long-content.vue?raw'
import BlurMaskDemo from './demos/blur-mask.vue'
import blurMaskCode from './demos/blur-mask.vue?raw'
import CustomOverlayDemo from './demos/custom-overlay.vue'
import customOverlayCode from './demos/custom-overlay.vue?raw'
import CustomSizeDemo from './demos/custom-size.vue'
import customSizeCode from './demos/custom-size.vue?raw'
import TopAlignDemo from './demos/top-align.vue'
import topAlignCode from './demos/top-align.vue?raw'
import CustomStyleDemo from './demos/custom-style.vue'
import customStyleCode from './demos/custom-style.vue?raw'
import CustomHeaderDemo from './demos/custom-header.vue'
import customHeaderCode from './demos/custom-header.vue?raw'
import CustomPaddingDemo from './demos/custom-padding.vue'
import customPaddingCode from './demos/custom-padding.vue?raw'
import DraggableDemo from './demos/draggable.vue'
import draggableCode from './demos/draggable.vue?raw'
import FullscreenDemo from './demos/fullscreen.vue'
import fullscreenCode from './demos/fullscreen.vue?raw'
import AnimationDemo from './demos/animation.vue'
import animationCode from './demos/animation.vue?raw'
import OverlayDemo from './demos/overlay.vue'
import overlayCode from './demos/overlay.vue?raw'

const tab = ref("demo")
</script>

<template>
  <section class="dialog-demo">
    <h1>Dialog 组件用例</h1>
    <p>在保留当前页面状态的情况下，告知用户并承载相关操作。</p>
    <KTab v-model="tab" class="dialog-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="v-model 控制显示/隐藏，支持 open / close / confirm / cancel 事件" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="不同尺寸" description="small / default / large 三种尺寸，尺寸控制内边距大小，配合 width 统一宽度" :code="sizeCode">
      <SizeDemo />
    </DemoBlock>

    <DemoBlock title="自定义内容" description="支持自定义标题、内容和底部按钮" :code="customContentCode">
      <CustomContentDemo />
    </DemoBlock>

    <DemoBlock title="无底部按钮" description="仅展示内容，不需要确认/取消操作" :code="noFooterCode">
      <NoFooterDemo />
    </DemoBlock>

    <DemoBlock title="不显示关闭按钮" description="隐藏右上角的 X 关闭按钮" :code="noCloseCode">
      <NoCloseDemo />
    </DemoBlock>

    <DemoBlock title="禁止点击遮罩关闭" description="close-on-click-overlay 设为 false，遮罩点击不关闭" :code="persistentCode">
      <PersistentDemo />
    </DemoBlock>

    <DemoBlock title="异步关闭" description="confirm 按钮 loading 状态，模拟异步请求后关闭" :code="asyncCloseCode">
      <AsyncCloseDemo />
    </DemoBlock>

    <DemoBlock title="嵌套 Dialog" description="在 Dialog 内再打开一个 Dialog" :code="nestedCode">
      <NestedDemo />
    </DemoBlock>

    <DemoBlock title="长内容滚动" description="内容过长时 body 区域自动滚动" :code="longContentCode">
      <LongContentDemo />
    </DemoBlock>

    <DemoBlock title="遮罩类型（毛玻璃）" description="mask-type 控制遮罩类型：dimmed 暗色蒙层（默认）/ blur 毛玻璃（AntD v6 遮罩 demo 同款，蒙层背景不变 + backdrop-filter: blur(4px)）" :code="blurMaskCode">
      <BlurMaskDemo />
    </DemoBlock>

    <DemoBlock title="自定义遮罩背景" description="overlay-background 自定义遮罩颜色，支持亮色遮罩等场景" :code="customOverlayCode">
      <CustomOverlayDemo />
    </DemoBlock>

    <DemoBlock title="自定义宽高" description="通过 width / height 自定义尺寸，支持任意 CSS 单位" :code="customSizeCode">
      <CustomSizeDemo />
    </DemoBlock>

    <DemoBlock title="顶部对齐" description="align 设为 top，配合 top 属性控制顶部间距" :code="topAlignCode">
      <TopAlignDemo />
    </DemoBlock>

    <DemoBlock title="自定义样式" description="通过 customClass 和 CSS var 自定义对话框外观，如 --k-dialog-bg、--k-dialog-radius 等" :code="customStyleCode">
      <CustomStyleDemo />
    </DemoBlock>

    <DemoBlock title="自定义头部" description="通过 #title slot 自定义标题区域，支持任意内容" :code="customHeaderCode">
      <CustomHeaderDemo />
    </DemoBlock>

    <DemoBlock title="自定义内边距" description="通过 padding 属性统一设置对话框整体内边距" :code="customPaddingCode">
      <CustomPaddingDemo />
    </DemoBlock>

    <DemoBlock title="可拖拽" description="draggable 属性开启，拖拽头部移动对话框" :code="draggableCode">
      <DraggableDemo />
    </DemoBlock>

    <DemoBlock title="可全屏" description="fullscreen 属性开启，头部显示全屏切换按钮" :code="fullscreenCode">
      <FullscreenDemo />
    </DemoBlock>

    <DemoBlock title="动画效果" description="animation 属性支持 scale（默认）/ slide / bounce 三种动画" :code="animationCode">
      <AnimationDemo />
    </DemoBlock>

    <DemoBlock title="KOverlay 单独使用" description="KOverlay 是独立的遮罩组件，可被 Dialog / Drawer 等组件复用，也支持单独使用" :code="overlayCode">
      <OverlayDemo />
    </DemoBlock>

    <section class="dialog-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 层级：交给 KOverlay 统一管理</h3>
        <p class="impl__p">
          遮罩与弹窗本体由同一个 <code>KOverlay</code> 容器管理层级；
          自己算 <code>z-index</code> 的后果是「后开的内容被先开的遮罩盖住」。
          <code>aria-modal="true"</code> 只影响读屏器语义，<b>不会</b>阻止 Tab 跑到背景元素上。
        </p>
        <DocCode :code="codeOverlay" lang="vue" title="实现：遮罩与层级" />

        <h3 class="impl__h3">02 ESC 关闭：与 Drawer 的关键差异</h3>
        <p class="impl__p">
          Drawer 有模块级栈、只有栈顶响应 ESC；Dialog 这里是「单实例自己关」的朴素做法，
          <b>多层 Dialog 同时打开时每层都会响应</b>，一次 ESC 会把叠着的弹窗全关掉。
        </p>
        <DocCode :code="codeEscape" lang="ts" title="实现：ESC 处理" />

        <h3 class="impl__h3">03 副作用生命周期：开挂监听、关移除、卸载再兜一次</h3>
        <p class="impl__p">
          键盘监听随 <code>modelValue</code> 挂载/移除；<b>还必须在 <code>onBeforeUnmount</code> 里再移除一次</b> ——
          父组件用 <code>v-if</code> 直接卸载弹窗时，watch 不会执行到「关闭」分支，监听就残留了。
        </p>
        <DocCode :code="codeOpenClose" lang="ts" title="实现：监听的生命周期" />

        <h3 class="impl__h3">04 已知取舍</h3>
        <ul class="impl__list">
          <li><b>没有焦点陷阱</b>：Tab 会跑到背景页面，无障碍不达标（应先记录原焦点、再把 Tab 限制在弹窗内）。</li>
          <li><b>没有锁 body 滚动</b>：弹窗打开时背后页面仍可滚动。</li>
          <li><b>没有全局栈</b>：多层弹窗时 ESC 行为不区分层级（Drawer 有栈，Dialog 没有）。</li>
          <li><b>没有关闭前拦截</b>：无法实现「有未保存修改时二次确认」。</li>
        </ul>

        <h3 class="impl__h3">05 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 aria-modal 能替代焦点陷阱吗？</dt>
          <dd>不能。它只给读屏器语义提示，键盘 Tab 依旧能跑到背景元素；焦点陷阱要靠 JS 拦截 Tab 循环。</dd>
          <dt>Q2 为什么卸载时还要再移除一次监听？</dt>
          <dd>父组件 v-if 直接销毁组件时，watch 的「关闭」分支不会执行，监听必须由 onBeforeUnmount 兜底清理。</dd>
          <dt>Q3 多层弹窗的 ESC 应该怎么处理？</dt>
          <dd>维护弹层栈，只让栈顶响应（Drawer 已实现；Dialog 当前没有，是已知差异）。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.dialog-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin: 0 0 24px;
    color: var(--k-color-text-secondary);
  }

  &__api {
    margin-top: 32px;
  }
}

.dialog-demo__tabs {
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
