<script setup lang="ts">
import { ref } from 'vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import { apiProps, apiEmits, apiSlots } from './api-data'
import { codeColumns, codePlace, codeReadWrite, codeImg, codeRatio, codeObserver } from './impl-snippets'

import basicCode from './demos/basic.vue?raw'
import columnsCode from './demos/columns.vue?raw'
import responsiveCode from './demos/responsive.vue?raw'
import lazyCode from './demos/lazy.vue?raw'
import customCode from './demos/custom.vue?raw'

import BasicDemo from './demos/basic.vue'
import ColumnsDemo from './demos/columns.vue'
import ResponsiveDemo from './demos/responsive.vue'
import LazyDemo from './demos/lazy.vue'
import CustomDemo from './demos/custom.vue'

/** 内容区两个页签：用例（默认）/ 实现原理 */
const tab = ref('demo')
</script>

<template>
  <section class="waterfall-demo">
    <h1>Waterfall 瀑布流</h1>
    <p>
      按图片自身宽高比例动态排列的多列布局：列宽由容器宽度均分，每张图放进当前最矮的一列，列高差接近 0；
      追加数据、窗口缩放、侧边栏折叠都会自动重排，位置变化带过渡动画。
    </p>

    <KTab v-model="tab" class="waterfall-demo__tabs">
      <KTabPane k="demo" label="组件用例">
        <DemoBlock
          title="基础用法"
          description="items 里同时给 width / height，浏览器会按原始比例提前留白；不同比例的图片自动错落排列"
          :code="basicCode"
        >
          <BasicDemo />
        </DemoBlock>

        <DemoBlock
          title="切换列数"
          description="columns 变化后重新计算列宽与每项位置，已有卡片平滑移动到新位置"
          :code="columnsCode"
        >
          <ColumnsDemo />
        </DemoBlock>

        <DemoBlock
          title="响应式列数"
          description="columns 传数组、breakpoints 传断点，按容器宽度（不是窗口宽度）自动切换列数"
          :code="responsiveCode"
        >
          <ResponsiveDemo />
        </DemoBlock>

        <DemoBlock
          title="懒加载与追加数据"
          description="lazy 开启原生懒加载；分页追加时只对新数据做增量布局，旧卡片位置平滑移动"
          :code="lazyCode"
        >
          <LazyDemo />
        </DemoBlock>

        <DemoBlock
          title="自定义卡片"
          description="#item 插槽自定义卡片内容，高度由内容决定，组件按实测高度排布；点击项触发 item-click"
          :code="customCode"
        >
          <CustomDemo />
        </DemoBlock>

        <section class="waterfall-demo__api">
          <h2>API</h2>
          <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
        </section>
      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <!-- ==================== 01 技术路线 ==================== -->
        <h3 class="impl__h3">01 先选路线：四种瀑布流实现方式的对比</h3>
        <p class="impl__p">
          瀑布流看着只是"高低错落"，但落地时有四种完全不同的实现路径，选错后面全是补丁：
        </p>
        <table class="impl__table">
          <thead>
            <tr>
              <th>方案</th>
              <th>要不要 JS</th>
              <th>阅读顺序</th>
              <th>能否动画</th>
              <th>列高差</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>CSS <code>columns</code> 多列</td>
              <td>不要</td>
              <td>按列从上到下</td>
              <td>不能</td>
              <td>取决于填充，可能很悬殊</td>
            </tr>
            <tr>
              <td>Flex 列容器（下标轮询分列）</td>
              <td>不要</td>
              <td>按列从上到下</td>
              <td>不能</td>
              <td>末列可能极短</td>
            </tr>
            <tr>
              <td>CSS Grid + <code>grid-auto-rows: 1px</code> + span</td>
              <td>要（算 span）</td>
              <td>近似按行</td>
              <td>不能（span 变化无过渡）</td>
              <td>中等</td>
            </tr>
            <tr class="is-active">
              <td>绝对定位 + 最短列优先</td>
              <td>要（测量 + 计算）</td>
              <td>近似按行</td>
              <td>能（transform 过渡）</td>
              <td>最小</td>
            </tr>
          </tbody>
        </table>
        <p class="impl__p">
          本组件选<strong>绝对定位 + 最短列优先</strong>。理由不是"最先进"，而是瀑布流真正要满足的三件事它都能做到：
          ① 列高尽量齐；② 图片高度由自身比例决定（不需要外部指定）；③ 追加数据、改列数时位置能平滑过渡，不整屏闪烁。
          CSS 多列方案虽然零 JS，但它是"填满第一列再填第二列"，视觉顺序变成一列到底，而且位置一变就会整块跳动。
        </p>

        <!-- ==================== 02 列数与列宽 ==================== -->
        <h3 class="impl__h3">02 列数与列宽：一切从容器宽度出发</h3>
        <p class="impl__p">
          列数有两种给法：<code>columns: 3</code> 固定三列，或 <code>columns: [1,2,3,4]</code> 配合
          <code>breakpoints</code> 走响应式。判断依据是<strong>容器自己的宽度</strong>
          （<code>el.clientWidth</code>），不是 <code>window.innerWidth</code> ——
          同一个组件可能被放在侧边栏右边的窄区、抽屉里、两栏布局的一栏里，窗口宽度和它实际可用的宽度完全是两回事，
          用窗口宽度判列数是最常见的错法。
        </p>
        <p class="impl__p">
          列宽也不是"均分宽度"，而是要先把列间距扣掉：
          <code>columnWidth = (容器宽 - 横向间距 × (列数 - 1)) / 列数</code>。
          注意是 <code>列数 - 1</code>，因为 4 列之间只有 3 个缝隙；写成 <code>× 列数</code> 会让整体宽度溢出、
          出现横向滚动条，或者最后一列被压窄。
        </p>
        <DocCode :code="codeColumns" lang="ts" title="实现：列数解析与列宽计算" />

        <!-- ==================== 03 最短列优先 ==================== -->
        <h3 class="impl__h3">03 核心算法：最短列优先（贪心）</h3>
        <p class="impl__p">
          算法本身非常简单：维护一个长度为列数的数组 <code>heights</code>，表示每列当前的总高度；
          遍历数据项，每次都放进<strong>当前最矮的那一列</strong>，落点就是该列的当前高度，落完之后把这一列的高度加上"卡片高 + 纵向间距"。
        </p>
        <div class="impl__diagram">
          <div class="impl__col">
            <div class="impl__block" style="height: 56px">1</div>
            <div class="impl__block" style="height: 38px">4</div>
            <div class="impl__block" style="height: 30px">7</div>
          </div>
          <div class="impl__col">
            <div class="impl__block" style="height: 32px">2</div>
            <div class="impl__block" style="height: 64px">5</div>
          </div>
          <div class="impl__col">
            <div class="impl__block" style="height: 78px">3</div>
            <div class="impl__block" style="height: 24px">6</div>
            <div class="impl__block" style="height: 40px">8</div>
          </div>
        </div>
        <p class="impl__hint">
          方块里的数字是落位顺序：1 放第 1 列，2 放第 2 列（当时最矮），3 放第 3 列，4 回到第 1 列……
          于是列内顺序与原数组一致，跨列的视觉顺序却可能错开 —— 这是最短列优先的固有取舍。
        </p>
        <ul class="impl__list">
          <li><b>复杂度</b>：每项扫一遍列数找最矮列，<code>O(N × 列数)</code>。列数通常 2~5，实际就是 <code>O(N)</code>；
            列数很大时可以用小顶堆把找最矮列降到 <code>O(log k)</code>，但工程上不值得。</li>
          <li><b>效果边界</b>：列高差不会超过"最高单块的高度"——因为一旦某列比别列高出一整块，后续项就会优先填进别列。</li>
          <li><b>和"按下标轮询"（<code>i % 列数</code>）的区别</b>：轮询严格按行，但第一列恰好全是竖图时，整列会比别列长一大截；
            最短列优先牺牲了一点顺序感，换来列高基本齐平。</li>
        </ul>
        <DocCode :code="codePlace" lang="ts" title="实现：最短列优先放置 + 容器高度" />

        <!-- ==================== 04 读写分离 ==================== -->
        <h3 class="impl__h3">04 性能关键：读写分离，别在循环里量尺寸</h3>
        <p class="impl__p">
          浏览器渲染一帧的流水线是 <code>JS → Style → Layout → Paint → Composite</code>。
          你在 JS 里改了样式，浏览器会先标记"布局脏了"，等到真正需要布局结果时（比如下一次绘制，或者你读了
          <code>offsetHeight</code>）才统一算一遍。所以<strong>读 <code>offsetHeight</code> 是一个"强制同步布局"的动作</strong>：
          它逼着浏览器立刻把脏样式算完。
        </p>
        <p class="impl__p">
          如果写成"给这一项设宽度 → 读这一项高度 → 给下一项设宽度 → 读下一项高度"，那么每读一次都会触发一次新的布局，
          N 项就是 N 次全页重排 —— 这就是<strong>布局抖动（layout thrashing）</strong>，几百张图时肉眼可见地卡。
          本组件把读写严格分开：
        </p>
        <ol class="impl__list is-ordered">
          <li><b>A 写</b>：把列宽写成一个 CSS 变量挂到容器上（<code>--k-waterfall-col-width</code>），
            这样 N 张卡片的宽度由 CSS 统一消费，<b>只写 1 次</b>，而不是逐项写 <code>style.width</code>。</li>
          <li><b>B 读</b>：连续读 N 个 <code>offsetHeight</code>，中间不夹任何写操作。第一次读触发一次布局，
            后面 N-1 次都是读缓存结果，<b>总共 1 次重排</b>。</li>
          <li><b>C 算</b>：纯 JS 计算位置，不碰 DOM。</li>
          <li><b>D 写</b>：把位置数组交给 Vue，一次性 patch 完所有 <code>transform</code>，<b>最后 1 次布局</b>。</li>
        </ol>
        <p class="impl__p">
          说白了就是 FastDOM 那套"读批、写批"的简化版：<strong>能把写攒起来就攒起来</strong>。
          这也解释了为什么宽度要走 CSS 变量而不是逐项设置——逐项设置本身就是把写操作拆散进了循环。
        </p>
        <DocCode :code="codeReadWrite" lang="ts" title="实现：一次写 → 一次读 → 一次写" />

        <!-- ==================== 05 高度来源 ==================== -->
        <h3 class="impl__h3">05 高度从哪来：复用 KImage，把比例交给它</h3>
        <p class="impl__p">
          瀑布流必须知道每一项多高，可图片是异步加载的。如果卡片在图片到达前高度是 0，
          就会出现「首屏塌陷 → 图片加载完整体跳一次」的 CLS，列位置也会算错。
          所以关键是<strong>图片还没下载时就有正确高度</strong>，而这个高度只能来自图片的宽高比。
        </p>
        <p class="impl__p">
          宽高比有两个来源：① 数据里的原始宽高（最可靠，后端一般都有）；② 图片解码后的内在尺寸（要等加载）。
          所以默认卡片直接复用已有的 <code>KImage</code>：
          <code>width="100%"</code> 定宽度，<code>ratio="w / h"</code> 定高度。
        </p>
        <ul class="impl__list">
          <li>KImage 容器用 CSS <code>aspect-ratio</code> 撑开高度 → 图片没下载完就已经占好位置，
            <b>连占位层的尺寸也是对的</b>（实测：未进入视口的那张图，占位层已经有 102px 高）。</li>
          <li>图片真正到达后原地替换，卡片高度不变 → <b>不会触发重排</b>。</li>
          <li>懒加载也交给 KImage（IntersectionObserver + 未命中不写 <code>src</code>），
            比自己写原生 <code>loading="lazy"</code> 更可控（能指定滚动容器、能降级）。</li>
          <li>加载失败也是 KImage 的兜底（图标 + 文案），高度依旧是 ratio 的高度，不会塌成一条线。</li>
          <li>占位微光、淡入、<code>load</code> / <code>error</code> 事件全部复用，瀑布流里没有任何重复实现。</li>
        </ul>
        <DocCode :code="codeImg" lang="vue" title="实现：默认卡片直接组合 KImage" />
        <p class="impl__p">
          <b>为此给 KImage 补了一个能力（而不是在瀑布流里另写一个 img）：</b>
          KImage 原来的 <code>height</code> 只能传具体高度，而瀑布流手里只有比例。
          所以新增了一个向后兼容的 <code>ratio</code> prop：没给 <code>height</code> 时用
          <code>aspect-ratio</code> 撑开容器。这个能力对其它场景同样有用（如
          <code>&lt;KImage width="100%" :ratio="16 / 9" /&gt;</code> 做固定比例的图位）。
        </p>
        <DocCode :code="codeRatio" lang="ts" title="配套改动：KImage 新增 ratio prop" />
        <p class="impl__p">
          顺带澄清一个曾经误判的点：KImage 的 <code>img</code> 是 <code>height: 100%</code>，
          但<strong>百分比高度在「容器高度由内容撑开（auto）」时会退化成 auto</strong>（CSS 2.1 §10.5），
          所以只给 <code>width</code> 时它本来就能按图片内在比例撑开 —— 真正缺的只是「加载前先占位」，
          而那是用 <code>ratio</code> 解决的，不需要另起一个原生 img。
        </p>
        <p class="impl__p">
          数据项没给宽高时（比如后端只返回了 url），<code>ratio</code> 传 <code>undefined</code>：
          容器高度为 0，图片到达后按内在尺寸撑开，ResizeObserver 感知到卡片变高再重排一次。
          也就是说<strong>不传宽高也能用，只是会看到一次位置纠正</strong>，所以强烈建议带宽高。
        </p>

        <!-- ==================== 06 ResizeObserver ==================== -->
        <h3 class="impl__h3">06 什么时候重排：ResizeObserver + 签名短路</h3>
        <p class="impl__p">需要重排的时机有两类，本质都是"尺寸变了"：</p>
        <ul class="impl__list">
          <li><b>容器宽度变</b>：窗口缩放、侧边栏折叠、父级 flex/grid 重排、Tab 从隐藏变显示 → 列数与列宽都要重算。</li>
          <li><b>卡片高度变</b>：图片加载完成、字体晚加载、插槽内容变化（展开详情/换行）→ 它后面所有项的位置都要重算。</li>
        </ul>
        <p class="impl__p">
          监听用的是 <code>ResizeObserver</code>，直接观察<strong>元素</strong>而不是
          <code>window.resize</code>。原因有三：
          ① 父容器变化但窗口没变时（侧栏折叠）<code>window.resize</code> 根本不触发；
          ② <code>ResizeObserver</code> 的回调由浏览器在布局后统一投递，天然按帧合并，不需要自己写节流；
          ③ 它同时能观察容器和每张卡片，一套逻辑覆盖两类触发源。
        </p>
        <p class="impl__p">
          这里有个必须处理的坑：<strong>容器高度是我们自己写上去的</strong>，而容器也被观察着，
          于是"写高度 → 触发回调 → 再布局 → 再写高度"会无限循环。<b>先算再比</b>可以优雅地打断：
          用"容器宽度 + 每个卡片的实测高度数组"拼一个签名，和上次一样就直接 <code>return</code>。
          这样既挡住了死循环，也顺手省掉了无意义的重渲染。
        </p>
        <DocCode :code="codeObserver" lang="ts" title="实现：观察、合并、签名短路" />
        <h3 class="impl__h3">07 动画：为什么只动 transform</h3>
        <p class="impl__p">
          位置变化用 <code>transform: translate3d(x, y, 0)</code> 表达，而不是 <code>top / left</code>。
          区别在于：<code>top/left</code> 是布局属性，改动会让浏览器重新计算布局（Layout）；
          <code>transform</code> 只影响合成阶段，可以在合成线程上完成，配合
          <code>will-change: transform</code> 提前把元素提升为独立图层，几十张卡片同时位移也不掉帧。
          代价是显存占用，所以列表特别长时要谨慎用 <code>will-change</code>。
        </p>
        <p class="impl__p">
          两个细节：<b>首屏不做过渡</b>（把 <code>transition-duration</code> 设 0 再在首帧后打开），
          否则所有卡片会从左上角一起"飞"到各自位置；<b>新增项先隐藏</b>（还没算出位置时
          <code>opacity: 0</code>），算完再显现，避免新图从左上角划过整屏。
        </p>

        <!-- ==================== 08 取舍 ==================== -->
        <h3 class="impl__h3">08 已知取舍（以及后面可以怎么补）</h3>
        <ul class="impl__list">
          <li><b>没有虚拟滚动</b>：DOM 是"一图一节点"全量渲染，几百张没问题，上千张建议配分页或外部虚拟列表。</li>
          <li><b>每次全量重排</b>：追加数据时从第一项重新算一遍（<code>O(N × 列数)</code>）。理论上可以只算新增项
            （把上次的 <code>heights</code> 存下来续算），但那样列宽变化时反而要特殊处理，先保持简单。</li>
          <li><b>不支持变列宽</b>：Pinterest 那种"主列 2 倍宽"的布局需要给每列配权重，当前只支持等宽列。</li>
          <li><b>位置按数组下标存</b>：列表整体重排（比如倒序）时，所有项都会重新计算位置，不会记忆旧位置。</li>
          <li><b>默认卡片依赖 KImage 的 <code>ratio</code></b>（本次为复用而新增的能力）；业务若已有自己的图片组件，用
            <code>#item</code> 插槽替换即可，瀑布流只关心实测高度。</li>
          <li><b>图片失败的兜底是 KImage 的默认样式</b>（图标 + "加载失败"，高度保持 ratio 高度不塌）；想换样式就用
            <code>#item</code> 插槽自己渲染。</li>
          <li><b>没有内置无限滚动</b>：触底加载交给业务（组件只管"给多少数据排多少"），避免和页面滚动容器耦合。</li>
        </ul>

        <!-- ==================== 09 面试速记 ==================== -->
        <h3 class="impl__h3">09 面试速记：能被追问的 9 个问题</h3>
        <dl class="impl__qa">
          <dt>Q1 瀑布流怎么实现？</dt>
          <dd>绝对定位 + 最短列优先：维护每列高度，逐项放进最矮列，用 <code>transform</code> 定位，容器高度取最高列。</dd>

          <dt>Q2 为什么不用 CSS <code>columns</code>？</dt>
          <dd>它是"填满一列再下一列"，阅读顺序变成按列；而且位置无法过渡动画，改列数时整屏跳变。</dd>

          <dt>Q3 最短列优先的复杂度？</dt>
          <dd><code>O(N × 列数)</code>，列数是常数所以等价 <code>O(N)</code>；列数很多才需要堆优化。</dd>

          <dt>Q4 布局抖动（layout thrashing）怎么避免？</dt>
          <dd>读写分离：先一次性写完宽度（用一个 CSS 变量），再一次性读高度，再一次性写位置。避免"写-读"交替触发 N 次强制同步布局。</dd>

          <dt>Q5 图片没加载完，高度怎么定？</dt>
          <dd>用数据里的原始宽高算出比值，传给 KImage 的 <code>ratio</code>（内部是 CSS <code>aspect-ratio</code>），图片没下载完容器就已经是正确高度；没宽高就退化成按内在尺寸自适应，加载完再纠正一次位置。</dd>

          <dt>Q6 为什么用 ResizeObserver 而不是 <code>window.resize</code>？</dt>
          <dd>它观察元素本身，父容器变化（侧栏折叠、Tab 显示）也能捕捉；回调按帧合并，不用自己写节流。</dd>

          <dt>Q7 ResizeObserver 观察自己的容器会不会死循环？</dt>
          <dd>会（容器高度是自己写的）。用"宽度 + 卡片高度数组"做签名，没变化直接 return 打断循环。</dd>

          <dt>Q8 transform 和 top/left 的区别？</dt>
          <dd><code>top/left</code> 触发布局；<code>transform</code> 只走合成，可交给合成线程，配合 <code>will-change</code> 提升图层。</dd>

          <dt>Q9 上万条数据怎么办？</dt>
          <dd>分页或虚拟滚动（只渲染可视区），布局改成增量计算（保存每列高度续算），并给卡片加固定预估高度减少测量。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.waterfall-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin-bottom: 16px;
    color: var(--k-color-text-secondary);
  }

  &__tabs {
    margin-bottom: 24px;
  }

  &__api {
    margin-top: 24px;

    h2 {
      margin-bottom: 12px;
    }
  }
}

/* ==================== 实现原理页排版 ==================== */
.impl {
  &__h3 {
    margin: 32px 0 12px;
    padding-left: 10px;
    font-size: 15px;
    font-weight: 600;
    line-height: 22px;
    border-left: 3px solid var(--k-color-primary);

    &:first-child {
      margin-top: 16px;
    }
  }

  &__p {
    margin: 0 0 12px;
    font-size: 13.5px;
    line-height: 1.9;
    color: var(--k-color-text);
  }

  &__list {
    margin: 0 0 12px;
    padding-left: 20px;

    li {
      margin: 6px 0;
      font-size: 13.5px;
      line-height: 1.9;
      color: var(--k-color-text);
    }

    &.is-ordered li {
      margin: 8px 0;
    }
  }

  &__hint {
    margin: -4px 0 12px;
    padding: 8px 12px;
    font-size: 12.5px;
    line-height: 1.8;
    color: var(--k-color-text-secondary);
    background: var(--k-color-bg-secondary);
    border-left: 2px solid var(--k-color-border);
    border-radius: 0 4px 4px 0;
  }

  &__p,
  &__list,
  &__hint {
    code {
      padding: 1px 5px;
      margin: 0 1px;
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: 12.5px;
      color: var(--k-color-primary);
      background: var(--k-color-bg-secondary);
      border-radius: 4px;
    }
  }

  /* 四种方案对比表 */
  &__table {
    width: 100%;
    margin: 4px 0 14px;
    border-collapse: collapse;
    font-size: 12.5px;

    th,
    td {
      padding: 8px 10px;
      text-align: left;
      line-height: 1.7;
      border: 1px solid var(--k-color-border);
      color: var(--k-color-text);
    }

    th {
      font-weight: 600;
      background: var(--k-color-bg-secondary);
      color: var(--k-color-text-secondary);
    }

    tr.is-active td {
      background: var(--k-color-primary-light);
      font-weight: 600;
    }

    code {
      padding: 1px 4px;
      font-family: 'SFMono-Regular', Consolas, Menlo, monospace;
      font-size: 12px;
      background: var(--k-color-bg-secondary);
      border-radius: 3px;
    }
  }

  /* 落位示意图 */
  &__diagram {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 14px;
    margin-bottom: 10px;
    background: var(--k-color-bg-secondary);
    border: 1px solid var(--k-color-border);
    border-radius: 8px;
  }

  &__col {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 8px;
  }

  &__block {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 600;
    color: var(--k-color-primary);
    background: var(--k-color-primary-light);
    border: 1px solid var(--k-color-primary);
    border-radius: 4px;
  }

  /* 面试问答 */
  &__qa {
    margin: 0 0 12px;

    dt {
      margin-top: 14px;
      font-size: 13.5px;
      font-weight: 600;
      line-height: 1.9;
      color: var(--k-color-text);
    }

    dd {
      margin: 4px 0 0;
      padding-left: 12px;
      font-size: 13.5px;
      line-height: 1.9;
      color: var(--k-color-text-secondary);
      border-left: 2px solid var(--k-color-border);

      code {
        padding: 1px 5px;
        font-family: 'SFMono-Regular', Consolas, Menlo, monospace;
        font-size: 12.5px;
        color: var(--k-color-primary);
        background: var(--k-color-bg-secondary);
        border-radius: 4px;
      }
    }
  }
}
</style>
