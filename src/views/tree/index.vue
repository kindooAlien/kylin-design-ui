<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeFieldProps, codeInternal, codeLazy } from './impl-snippets'
import BasicDemo from './demos/basic.vue'
import ExpandDemo from './demos/expand.vue'
import DisabledDemo from './demos/disabled.vue'
import FieldPropsDemo from './demos/field-props.vue'
import CheckboxDemo from './demos/checkbox.vue'
import LazyDemo from './demos/lazy.vue'
import DraggableDemo from './demos/draggable.vue'
import ExpandIconDemo from './demos/expand-icon.vue'
import GuideDemo from './demos/guide.vue'
import basicCode from './demos/basic.vue?raw'
import expandCode from './demos/expand.vue?raw'
import disabledCode from './demos/disabled.vue?raw'
import fieldPropsCode from './demos/field-props.vue?raw'
import checkboxCode from './demos/checkbox.vue?raw'
import lazyCode from './demos/lazy.vue?raw'
import draggableCode from './demos/draggable.vue?raw'
import expandIconCode from './demos/expand-icon.vue?raw'
import guideCode from './demos/guide.vue?raw'
import { apiProps, apiEmits, apiSlots } from './api-data'

const tab = ref("demo")
</script>

<template>
  <section class="tree-demo">
    <h1>Tree 组件用例</h1>
    <p>用层级结构展示信息，可展开或收起。支持数据驱动、单选高亮、复选框多选、异步加载、拖拽排序、禁用节点与字段映射。</p>
    <KTab v-model="tab" class="tree-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="点击含子节点的行展开/收起，点击叶子节点选中（v-model 双向绑定）。" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="默认展开" description="default-expand-all 展开全部节点；也可用 default-expanded-keys 指定初始展开的节点。" :code="expandCode">
      <ExpandDemo />
    </DemoBlock>

    <DemoBlock title="禁用节点" description="数据项设置 disabled: true 后，该节点不可选中也不可展开收起。" :code="disabledCode">
      <DisabledDemo />
    </DemoBlock>

    <DemoBlock title="字段映射" description="后端返回的字段名不一致时，通过 fieldProps 做归一化映射，无需手动转换数据。" :code="fieldPropsCode">
      <FieldPropsDemo />
    </DemoBlock>

    <DemoBlock title="复选框多选" description="showCheckbox 开启复选框，父子级联：勾选父节点全选子孙、子节点全部勾选时父节点自动勾上，部分勾选呈现半选态；v-model:checked-keys 收集结果。" :code="checkboxCode">
      <CheckboxDemo />
    </DemoBlock>

    <DemoBlock title="异步加载" description="传入 load 函数进入懒加载模式：挂载时调 load(null) 拉取根层，展开未带子级的节点时按需调 load(node)；箭头处显示 loading 态。数据项 leaf: true 标记叶子不再请求；加载失败收起再展开可重试。" :code="lazyCode">
      <LazyDemo />
    </DemoBlock>

    <DemoBlock title="拖拽排序与移动" description="draggable 开启后每个节点最前展示 drag 把手，按住可拖动：落在目标上 1/4 插到其前、中间变为其子级、下 1/4 插到其后；禁止落入自己或自己的子孙。drop 事件返回 { dragNode, targetNode, type }，可在其中同步后端。" :code="draggableCode">
      <DraggableDemo />
    </DemoBlock>

    <DemoBlock title="自定义展开图标" description="通过 expanded-icon / collapsed-icon 自定义展开与收起状态下的图标（iconfont 名称）：如展开显示 minus-bold、收起显示 add-bold；未配置时使用默认箭头并带旋转动画。" :code="expandIconCode">
      <ExpandIconDemo />
    </DemoBlock>

    <DemoBlock title="缩进连接线" description="show-line 开启后显示层级连接线：纵向参考线与上一级图标居中对齐，每层子级再从父级竖线引一段横向肘段连到节点内容前，文件夹下无论子文件夹还是文件都有横向线与其相连；可与其他能力（复选框、异步加载、拖拽等）自由组合。" :code="guideCode">
      <GuideDemo />
    </DemoBlock>

    <!-- API 文档 -->
    <section class="tree-demo__api">
      <h2>API</h2>
      <h3>KTree Props</h3>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 字段映射：不改数据也能适配</h3>
        <p class="impl__p">
          后端给的树字段名各不相同（<code>id/key</code>、<code>label/name/title</code>、
          <code>children/sub</code>）。组件不要求调用方改造数据，而是把「取哪个字段」
          收敛成一层 <code>fieldProps</code> 配置，所有取值都走它。
        </p>
        <DocCode :code="codeFieldProps" lang="ts" title="实现：字段映射" />

        <h3 class="impl__h3">02 内部数据源：深拷贝一份出来</h3>
        <p class="impl__p">
          组件内部维护一份树数据（外部 <code>data</code> 变化时同步）。
          原因有两个：<b>展开状态与懒加载回来的子节点要往树上写</b>，
          直接改 props 违反单向数据流；外部还可能传不可变数据（每次请求换新引用），
          内部需要稳定引用做缓存。
        </p>
        <DocCode :code="codeInternal" lang="ts" title="实现：内部数据同步" />

        <h3 class="impl__h3">03 懒加载：传了 load 就是懒模式</h3>
        <p class="impl__p">
          判断很直接：<code>typeof load === 'function'</code> 即进入懒加载。
          展开时先看节点是否已有 <code>children</code>（有就不再请求），
          请求回来的子节点挂到<b>内部拷贝</b>上，不污染外部数据。
        </p>
        <DocCode :code="codeLazy" lang="ts" title="实现：懒加载" />

        <h3 class="impl__h3">04 勾选的语义：checkedKeys 是「全量数组」</h3>
        <p class="impl__p">
          <code>v-model:checked-keys</code> 返回的是<b>包含父节点与叶子节点在内的全量 id 列表</b>，
          而不是「只有叶子」。这决定了业务侧的使用方式：
        </p>
        <ul class="impl__list">
          <li>提交表单时通常需要自己过滤出叶子节点（<code>leaf</code> 为 true 或没有子节点）；</li>
          <li>回显时传入的父节点 id 会连带其子树一起呈现选中效果，所以存半套 id 也能"看起来对"，
            但结构一旦变化就会对不上 —— 建议始终存全量。</li>
        </ul>

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>没有半选（indeterminate）视觉</b>：父节点只有在全部子节点被选中时才表现为选中，
            部分选中与未选中当前外观一致，交互上缺少"部分选中"的提示。</li>
          <li><b>没有虚拟滚动</b>：展开大量节点会一次性渲染，几千节点需要虚拟列表方案。</li>
          <li><b>没有 <code>checkStrictly</code></b>：父子勾选总是联动，无法「只选自己、不影响子节点」。</li>
          <li><b>深拷贝整棵树</b>：超大树（上万节点）在水合时有明显开销，应改为按需节点拷贝。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 树组件怎么适配不同字段名的数据？</dt>
          <dd>收一层 <code>fieldProps</code> 映射（id / label / children / disabled / leaf），内部所有取值都走它，外部数据不用改。</dd>
          <dt>Q2 为什么要深拷贝内部数据？</dt>
          <dd>懒加载与展开要写数据，不能改 props；且外部可能每次传新引用，需要稳定引用做缓存。</dd>
          <dt>Q3 懒加载的判定与防重？</dt>
          <dd><code>typeof load === 'function'</code> 即懒模式；展开前先判断是否已有 children，避免重复请求。</dd>
          <dt>Q4 checkedKeys 为什么要把父节点也放进去？</dt>
          <dd>便于回显整棵子树；但如果只存半套 id，数据结构变化后会对不上，建议始终存全量。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.tree-demo {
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

.tree-demo__tabs {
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
