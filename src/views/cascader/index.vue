<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeColumns, codeExpand, codeEcho, codeCommit, codeInteract, codeFlip, codeClamp } from './impl-snippets'
import BasicDemo from './demos/basic.vue'
import EchoDemo from './demos/echo.vue'
import MultipleDemo from './demos/multiple.vue'
import ChangeOnSelectDemo from './demos/change-on-select.vue'
import HoverDemo from './demos/hover.vue'
import FieldNamesDemo from './demos/field-names.vue'
import DisplayRenderDemo from './demos/display-render.vue'
import SizeDemo from './demos/size.vue'
import DisabledDemo from './demos/disabled.vue'
import PrefixSuffixDemo from './demos/prefix-suffix.vue'
import SearchableDemo from './demos/searchable.vue'
import basicCode from './demos/basic.vue?raw'
import echoCode from './demos/echo.vue?raw'
import multipleCode from './demos/multiple.vue?raw'
import changeOnSelectCode from './demos/change-on-select.vue?raw'
import hoverCode from './demos/hover.vue?raw'
import fieldNamesCode from './demos/field-names.vue?raw'
import displayRenderCode from './demos/display-render.vue?raw'
import sizeCode from './demos/size.vue?raw'
import disabledCode from './demos/disabled.vue?raw'
import prefixSuffixCode from './demos/prefix-suffix.vue?raw'
import searchableCode from './demos/searchable.vue?raw'
import { apiProps, apiEvents, apiSlots } from './api-data'

const tab = ref("demo")
</script>

<template>
  <section class="cascader-demo">
    <h1>Cascader 组件用例</h1>
    <p>
    多级联动选择器；触发器与 KSelect 外观一致，面板按列逐级展开，
    选中后触发器回显路径；支持单选 / 多选、可选任意级与自定义字段名。
    </p>
    <KTab v-model="tab" class="cascader-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="点击选项逐级下钻，点击叶子节点完成选择；触发器显示当前值。" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="回显与清空" description="设置默认值后触发器回显完整路径（label 以 / 连接）；clearable 悬浮出现清空图标。" :code="echoCode">
      <EchoDemo />
    </DemoBlock>

    <DemoBlock title="多选" description="multiple 开启后面板内以 KCheckbox 勾选（父级联动子树、半选态）：点击父级展开下一级、点击 checkbox 勾选子树；触发器以 KTag 回显路径，maxTagCount 超出折叠为 +N，tag 可单独移除。" :code="multipleCode">
      <MultipleDemo />
    </DemoBlock>

    <DemoBlock title="选择任意一级" description="changeOnSelect 开启后，点击任意一级即完成选择并回显完整路径，面板保持展开继续展示下一级；选项前置 KRadio 提示单选语义。" :code="changeOnSelectCode">
      <ChangeOnSelectDemo />
    </DemoBlock>

    <DemoBlock title="悬浮展开" description="expand-trigger 设置为 hover 时，悬浮选项即展开下一级，点击叶子节点完成选择。" :code="hoverCode">
      <HoverDemo />
    </DemoBlock>

    <DemoBlock title="自定义字段名" description="fieldNames 指定 label / value / children 对应的字段名，适配既有数据结构。" :code="fieldNamesCode">
      <FieldNamesDemo />
    </DemoBlock>

    <DemoBlock title="自定义回显格式" description="displayRender 接收各级 label 数组，返回自定义回显文本。" :code="displayRenderCode">
      <DisplayRenderDemo />
    </DemoBlock>

    <DemoBlock title="尺寸" description="size 支持 small / default / large。" :code="sizeCode">
      <SizeDemo />
    </DemoBlock>

    <DemoBlock title="自定义前后缀" description="prefixIcon / suffixIcon 自定义触发器前后缀图标，如 arrow-down-filling、arrow-up-filling。" :code="prefixSuffixCode">
      <PrefixSuffixDemo />
    </DemoBlock>

    <DemoBlock title="可搜索" description="filterable 开启后触发器可输入关键字，面板平铺展示匹配叶子的完整路径（不区分大小写），无匹配时显示空状态；多选模式下勾选后面板保持展开可继续输入。" :code="searchableCode">
      <SearchableDemo />
    </DemoBlock>

    <DemoBlock title="禁用" description="disabled 禁用整个选择器；数据项设置 disabled 后在面板中置灰不可选。" :code="disabledCode">
      <DisabledDemo />
    </DemoBlock>

    <!-- API 文档 -->
    <section class="cascader-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 多列面板的本质：列由「路径」推导</h3>
        <p class="impl__p">
          级联面板不是把每一列都预先建好，而是维护一个 <code>path</code>（每一级选中的 value 数组），
          第 1 列永远是根节点，之后每一列 = <b>上一列选中项的 children</b>，
          断在某一级没有 children，列就到此为止。
        </p>
        <p class="impl__p">
          这样「重新选上级」不需要清空全部状态，只要截断 path，多余的列会自动消失。
        </p>
        <DocCode :code="codeColumns" lang="ts" title="实现：列的计算" />

        <h3 class="impl__h3">02 切换某一级：截断再追加</h3>
        <p class="impl__p">
          <code>expandTo(level, option)</code> 用
          <code>[...path.slice(0, level), valueOf(option)]</code>：
          先丢掉这一级之后的选择，再接上当前项 —— 等同于「从这一级重新分叉」。
          只在末尾 push 的话，改选上级会让后面几列残留旧数据（父级换了、子级还是上一个城市）。
        </p>
        <DocCode :code="codeExpand" lang="ts" title="实现：路径截断" />

        <h3 class="impl__h3">03 打开时回显到「上一级」</h3>
        <p class="impl__p">
          打开面板时用 <code>selectedPath.slice(0, -1)</code> 回显，也就是
          <b>只展开到父级</b>，让用户能在同一级里换兄弟节点。
          如果回显到完整路径，用户打开时只看得到最后一级，想换城市还得先点回上一级 ——
          这是体验上的关键差异。
        </p>
        <DocCode :code="codeEcho" lang="ts" title="实现：打开时的路径回显" />

        <h3 class="impl__h3">04 提交：value 与完整路径都要给</h3>
        <p class="impl__p">
          <code>v-model</code> 只带最末级的 value，但业务经常需要「省/市/区」这样的完整路径，
          所以 <code>select</code> 事件单独把路径上的原始 option 一起抛出去；
          提交后由 <code>finish</code> 统一收起面板。
        </p>
        <DocCode :code="codeCommit" lang="ts" title="实现：提交与事件" />

        <h3 class="impl__h3">05 交互分支：hover 展开 / changeOnSelect / 叶子提交</h3>
        <p class="impl__p">
          <code>expandByHover</code> 控制「鼠标划过是否下钻」：层级浅时体验更好，
          层级深时容易一路炸开。<code>changeOnSelect</code> 允许<b>选中非叶子也提交</b>
          （比如「只选到省」就够了）。
        </p>
        <DocCode :code="codeInteract" lang="ts" title="实现：三种交互分支" />
        <h3 class="impl__h3">附：边界反转（flip）的判断依据与算法</h3>
        <p class="impl__p">
          面板靠近视口边缘要不要翻到对侧，不是一个 if 能拍出来的。
          Popper 的做法是<b>先量四个方向的可用空间，再和「面板需要占的空间」比较</b>，
          然后走三个分支。
        </p>
        <p class="impl__p">
          判断依据：<code>space[dir]</code> 是该方向从触发器边缘到视口边缘的距离，
          <code>need = 面板高度 + gap + margin</code>，两者比较决定翻不翻。
        </p>
        <DocCode :code="codeFlip" lang="ts" title="算法：三支决策" />
        <ul class="impl__list">
          <li><b>分支 1</b>：当前方向不够、对侧够 → 翻（最常见）；</li>
          <li><b>分支 2</b>：两侧都不够但对侧更宽敞 → 也翻，至少露出更多内容，
            好过死挤在窄边；</li>
          <li><b>分支 3</b>：两侧都够 → <b>不动</b>。这是<b>防抖关键</b>：
            没有它，临界位置会随 1px 滚动来回翻，视觉上疯狂跳动。</li>
        </ul>
        <p class="impl__p">
          细节：翻转只改方向、<b>不改对齐变体</b> ——
          <code>bottom-start</code> 翻成 <code>top-start</code> 而不是 <code>top</code>，
          否则面板会横向跳位。
        </p>
        <p class="impl__p">
          翻转解决「朝哪边」，<b>夹取（clamp）解决「落在哪」</b>，两者必须配合：
          只翻转不夹取，极窄屏下面板依然会溢出。
        </p>
        <DocCode :code="codeClamp" lang="ts" title="兜底：夹取与箭头补偿" />



        <h3 class="impl__h3">06 已知取舍</h3>
        <ul class="impl__list">
          <li><b>没有虚拟滚动</b>：某一级选项很多（比如全国区县）时会一次性渲染整列。</li>
          <li><b>回显依赖 <code>findPath</code> 遍历</b>：value 不在当前 options 里时会静默回显为空，
            异步加载选项的场景要自己保证「先有数据再赋 value」。</li>
          <li><b>搜索是前端过滤</b>：没有远程搜索能力（<code>filterMethod</code> 只能过滤已有数据）。</li>
          <li><b>多选是「勾选 + 路径」两套状态</b>，与单选共用一套 <code>path</code>，
            复杂场景（跨级多选 + 半选）容易互相干扰。</li>
        </ul>

        <h3 class="impl__h3">07 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 级联选择器的多列是怎么来的？</dt>
          <dd>维护 <code>path</code>（各级选中值），列 = 根节点 + 逐级 children 推导；改选上级就截断 path，后续列自动失效。</dd>
          <dt>Q2 为什么打开时要回显到父级而不是完整路径？</dt>
          <dd>让用户能直接在同一级换兄弟项；回显到末级会导致「想换城市得先退回上一级」。</dd>
          <dt>Q3 changeOnSelect 解决了什么问题？</dt>
          <dd>允许选中非叶子节点就提交，适配「只选到省」「只选到分类」这类业务。</dd>
          <dt>Q4 回显失败的常见原因？</dt>
          <dd>value 不在当前 options 中（数据未加载或已变更），<code>findPath</code> 找不到路径就会显示为空。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.cascader-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin-bottom: 24px;
    color: var(--k-color-text-secondary);
  }

  &__api {
    margin-top: 24px;

    h2 {
      margin-bottom: 12px;
    }
  }
}

.cascader-demo__tabs {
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
