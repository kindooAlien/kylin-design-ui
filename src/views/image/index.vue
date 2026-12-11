<script setup lang="ts">
import { ref } from 'vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import KImage from '@/components/image/index'
import KButton from '@/components/button/index'
import DocCode from '@/components/doc-code.vue'
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import { apiProps, apiEmits, apiSlots } from './api-data'
import { codeLazy, codeState, codeFade, codeViewer, codeLock } from './impl-snippets'

import basicCode from './demos/basic.vue?raw'
import ratioCode from './demos/ratio.vue?raw'
import fitCode from './demos/fit.vue?raw'
import errorCode from './demos/error.vue?raw'
import placeholderCode from './demos/placeholder.vue?raw'
import lazyCode from './demos/lazy.vue?raw'
import progressiveCode from './demos/progressive.vue?raw'
import previewCode from './demos/preview.vue?raw'

import BasicDemo from './demos/basic.vue'
import RatioDemo from './demos/ratio.vue'
import FitDemo from './demos/fit.vue'
import ErrorDemo from './demos/error.vue'
import PlaceholderDemo from './demos/placeholder.vue'
import LazyDemo from './demos/lazy.vue'
import ProgressiveDemo from './demos/progressive.vue'
import PreviewDemo from './demos/preview.vue'

/** 内容区两个页签：用例（默认）/ 实现原理 */
const tab = ref('demo')

/* ============ 实现原理页里的「懒加载实测」============ */
const lazyImgs = [
  'https://picsum.photos/id/1015/600/400',
  'https://picsum.photos/id/1016/600/400',
  'https://picsum.photos/id/1018/600/400',
  'https://picsum.photos/id/1039/600/400',
]
/** 统计「真正完成加载」的张数：只有在进入视口后才应该增长 */
const lazyHit = ref(0)
/** 换 key 重建子树，用于重新计数 */
const demoKey = ref(0)

const onLazyLoad = () => {
  lazyHit.value += 1
}

const resetDemo = () => {
  lazyHit.value = 0
  demoKey.value += 1
}
</script>

<template>
  <section class="image-demo">
    <h1>Image 组件用例</h1>
    <p>展示一张图片，支持 object-fit 填充模式、shimmer 微光加载占位、失败回退与视口懒加载，图片加载完成后淡入显示。</p>

    <KTab v-model="tab" class="image-demo__tabs">
      <KTabPane k="demo" label="组件用例">
        <DemoBlock title="基础用法" description="width / height 控制容器尺寸，图片按容器自适应缩放，加载完成后淡入显示" :code="basicCode">
          <BasicDemo />
        </DemoBlock>

        <DemoBlock
          title="按比例占位 ratio"
          description="只给宽度、用 ratio 给宽高比（宽/高），容器高度由 aspect-ratio 自动撑开，图片未加载完就已占好位置，不产生 CLS"
          :code="ratioCode"
        >
          <RatioDemo />
        </DemoBlock>

        <DemoBlock title="填充模式 fit" description="fit 同原生 object-fit，决定图片在固定尺寸容器内的裁剪与缩放方式" :code="fitCode">
          <FitDemo />
        </DemoBlock>

        <DemoBlock title="加载失败" description="加载失败默认展示图标与“加载失败”文案，可通过 #error 插槽自定义；load / error 事件可监听加载结果" :code="errorCode">
          <ErrorDemo />
        </DemoBlock>

        <DemoBlock title="占位内容" description="加载完成前展示占位内容，默认为 shimmer 微光扫过动画，可通过 #placeholder 插槽自定义" :code="placeholderCode">
          <PlaceholderDemo />
        </DemoBlock>

        <DemoBlock title="懒加载" description="开启 lazy 后，图片进入视口（或 scroll-container 指定容器）才发起真实请求" :code="lazyCode">
          <LazyDemo />
        </DemoBlock>

        <DemoBlock title="渐进加载" description="通过 #placeholder 插槽自定义占位内容，可放水彩动画、文字或 KProgress 进度条；点击开始生成模拟进度完成后展示图片" :code="progressiveCode">
          <ProgressiveDemo />
        </DemoBlock>

        <DemoBlock title="图片预览" description="通过 preview-src-list 开启点击预览，预览器支持缩放、1:1、旋转、多图切换、滚轮缩放与键盘操作" :code="previewCode">
          <PreviewDemo />
        </DemoBlock>

        <!-- API 文档表格 -->
        <section class="image-demo__api">
          <h2>API</h2>
          <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
        </section>
      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <!-- ==================== 结构总览 ==================== -->
        <h3 class="impl__h3">01 结构：一个容器 + 三个状态层</h3>
        <p class="impl__p">
          KImage 的 DOM 很薄，只有一个定位容器和最多四层内容，全部状态都由 CSS class 推导出来，
          组件本身不碰任何动画细节：
        </p>
        <ul class="impl__list">
          <li><code>.k-image</code>：容器，<code>position: relative</code> + <code>overflow: hidden</code>，尺寸由 <code>width / height</code> 给到<b>容器</b>而不是图片；只给宽度时可用 <code>ratio</code> 让 CSS <code>aspect-ratio</code> 把高度撑开。所以图片没加载完时容器尺寸已是确定的（不留白、不抖动，也就是不产生 CLS）。</li>
          <li><code>img.k-image__inner</code>：真实图片，<code>width/height: 100%</code> 铺满容器，<code>object-fit</code> 接 <code>fit</code>，<code>opacity: 0</code> 起步。</li>
          <li><code>.k-image__placeholder</code>：绝对定位 <code>inset: 0</code> 盖在图片上，加载中才有。</li>
          <li><code>.k-image__error</code>：失败兜底层，和占位层同款定位。</li>
          <li><code>KImageViewer</code>：仅当 <code>preview-src-list</code> 非空时渲染，点图打开全屏预览。</li>
        </ul>

        <p class="impl__p">三个状态之间只有三条边，没有别的中间态：</p>
        <div class="impl__state">
          <div class="impl__state-row">
            <span class="impl__state-node">loading</span>
            <span class="impl__state-arrow">onLoad →</span>
            <span class="impl__state-node is-ok">loaded</span>
          </div>
          <div class="impl__state-row">
            <span class="impl__state-node">loading</span>
            <span class="impl__state-arrow">onError →</span>
            <span class="impl__state-node is-bad">failed</span>
          </div>
          <div class="impl__state-row">
            <span class="impl__state-node is-any">任意状态</span>
            <span class="impl__state-arrow">src 变化 →</span>
            <span class="impl__state-node">loading</span>
          </div>
        </div>

        <!-- ==================== 懒加载 ==================== -->
        <h3 class="impl__h3">02 懒加载：IntersectionObserver 而不是 scroll 监听</h3>
        <p class="impl__p">
          <b>朴素做法的问题。</b>老写法是监听 <code>scroll</code> 后对每张图调
          <code>getBoundingClientRect()</code>。这一步是<b>同步读取布局</b>，会强制浏览器把待处理的样式与布局算完
          （强制重排），滚动时每帧都在触发；再叠加节流，也只是降低频率，无法消除「读取 → 重排」这个根因，
          而且还要自己处理 <code>resize</code>、嵌套滚动容器、容器内部裁剪这些边界。
        </p>
        <p class="impl__p">
          <b>IntersectionObserver 的原理。</b>它把「元素是否可见」这件事交给浏览器的渲染流程去做：
          浏览器在计算布局之后，用「目标元素矩形 ∩ root 矩形 ∩ 各级祖先的裁剪矩形」得到交集，
          只有交集面积跨过 <code>threshold</code> 阈值时才回调。回调是<b>异步批量</b>投递的（与帧对齐），
          不参与渲染关键路径，所以既不需要你在主线程轮询，也不会引起重排。KImage 里用了三个关键决策：
        </p>
        <ul class="impl__list">
          <li><b>观察容器而不是 img</b>：未加载时 img 没有内容尺寸，容器却因为给了 <code>width/height</code> 而尺寸稳定，判定才可靠。</li>
          <li><b>命中一次就 disconnect</b>：图片只需加载一次，持续观察等于每次滚动都要回调判断，纯浪费。</li>
          <li><b>不写 src，而不是先写再换</b>：未命中时 <code>realSrc</code> 返回空串，浏览器根本不会发请求；
            如果用 <code>data-src</code> + 命中后赋值，也成立，但要额外维护属性同步，而且容易在 SSR/复用时漏掉。</li>
        </ul>
        <DocCode :code="codeLazy" lang="ts" title="实现：懒加载的观察与一次性断开" />

        <p class="impl__p"><b>几个容易被追问的点：</b></p>
        <ul class="impl__list">
          <li><b>root 为 null 时，祖先滚动容器的裁剪仍然参与计算。</b>所以下面这个 <code>overflow: auto</code> 的列表里，
            不需要传 <code>scroll-container</code>，滚动到可视区之前图片同样是「不相交」的。</li>
          <li><code>scroll-container</code> 传选择器时，root 必须是目标元素的<b>祖先</b>，否则交集恒为空、永远不加载。</li>
          <li><code>threshold</code> 默认 0，含义是「只要有 1 个像素进入 root」就算相交，所以图片刚贴边就会触发；
            想提前加载应改用 <code>rootMargin: '200px'</code>（向下预加载 200px）。</li>
          <li><b>降级</b>：<code>typeof IntersectionObserver === 'undefined'</code> 时直接置为已进入，退化成立即加载，
            而不是等到报错。</li>
        </ul>

        <p class="impl__p">
          <b>顺手做个实测</b>：下面是 4 张 <code>lazy</code> 图片放在固定高度的滚动容器里，
          计数器统计的是真正完成加载的张数 —— 往下滚才会增长。
        </p>
        <div class="impl__demo">
          <div class="impl__demo-bar">
            <span>已完成加载：<b>{{ lazyHit }}</b> / {{ lazyImgs.length }}</span>
            <KButton size="mini" @click="resetDemo">重新计数</KButton>
          </div>
          <div :key="demoKey" class="impl__demo-scroll">
            <div v-for="(img, i) in lazyImgs" :key="img" class="impl__demo-item">
              <span class="impl__demo-idx">第 {{ i + 1 }} 张（滚到这里才请求）</span>
              <KImage :src="img" width="100%" :height="150" fit="cover" lazy alt="懒加载实测" @load="onLazyLoad" />
            </div>
          </div>
        </div>

        <p class="impl__p">
          <b>那为什么不直接用原生 <code>loading="lazy"</code>？</b>原生属性的预加载距离由浏览器自行决定，
          无法指定滚动容器、无法统计/降级，早期 Safari 的兼容也不一致；
          组件库要做「行为可控」的懒加载，一般都会自己实现一层（也可以两者叠加）。
        </p>

        <!-- ==================== 三态与淡入 ==================== -->
        <h3 class="impl__h3">03 加载态与淡入：为什么要 opacity</h3>
        <p class="impl__p">
          图片是「渐进解码」的，大图在没下载完时浏览器可能先画出上半截。如果直接把 <code>img</code> 放在那里，
          用户会看到图片一块块刷出来。这里的做法是：<b>图片默认 <code>opacity: 0</code></b>，
          <code>onLoad</code> 之后加上 <code>is-loaded</code> 类，靠 CSS 过渡淡入 —— 视觉上是「整张图一次出现」，
          而且动画完全交给合成层，不占用 JS 时间。
        </p>
        <DocCode :code="codeState" lang="ts" title="实现：三种状态的切换与 class 推导" />
        <p class="impl__p">
          <b>这里有两个坑值得记住：</b>一是 <code>src</code> 变化时必须把状态<b>重置回 loading</b>，
          否则换图会残留上一张的 <code>is-loaded</code>，新图直接以不透明状态出现；二是
          浏览器<b>缓存命中</b>时 <code>load</code> 事件依然会触发，但如果 <code>img</code> 在绑定监听前就已经加载完
          （SSR 预渲染、或节点被复用时），就会错过事件 —— 严谨写法需要在 <code>onMounted</code> 里补一次
          <code>img.complete</code> 检查。当前实现是纯客户端渲染 + 每次创建新节点，暂时没走到这条路径，属于已知缺口。
        </p>

        <!-- ==================== 占位动画 ==================== -->
        <h3 class="impl__h3">04 shimmer 占位：为什么用 transform</h3>
        <p class="impl__p">
          微光效果是一条斜向的白色渐变带扫过。实现上有三种常见写法：改 <code>background-position</code>、
          改 <code>left</code>、改 <code>transform: translateX</code>。前两种都会触发<b>重绘甚至重排</b>，
          而 <code>transform</code> 只作用于合成层，动画在主线程之外完成，滚动时最不容易掉帧。
          所以 KImage 用 <code>::before</code> 画渐变、再用 <code>translateX(-100% → 100%)</code> 循环移动它。
        </p>
        <DocCode :code="codeFade" lang="scss" title="实现：淡入 + 微光扫过动画" />
        <p class="impl__p">
          顺带一提：如果要做「真实下载进度」的占位（页面里的「渐进加载」示例），<code>img</code> 标签拿不到进度，
          必须换成 <code>XMLHttpRequest</code> / <code>fetch</code> 读 <code>Content-Length</code>，
          再用 <code>URL.createObjectURL(blob)</code> 生成地址喂给图片 —— 代价是多一次内存拷贝和手动 revoke。
        </p>

        <!-- ==================== 失败兜底 ==================== -->
        <h3 class="impl__h3">05 失败兜底：onError 能得到什么</h3>
        <ul class="impl__list">
          <li><code>error</code> 事件会在 HTTP 4xx/5xx、网络中断、地址非法、图片解码失败时触发，
            <b>但浏览器不会告诉你具体原因</b>（出于安全，拿不到状态码），只能确定「没拿到可用像素」。</li>
          <li>辅助判断：<code>img.naturalWidth === 0</code> 说明确实没解码成功；若 <code>complete === true</code>
            且 <code>naturalWidth &gt; 0</code> 则是正常加载完成。</li>
          <li>失败后直接把 <code>img</code> 从 DOM 移除（<code>v-if</code>），避免出现浏览器默认的破图图标 + alt 文字，
            改由 <code>.k-image__error</code> 或 <code>#error</code> 插槽接管。</li>
          <li>跨域不影响 <code>&lt;img&gt;</code> 的加载（img 不受 CORS 限制），只有 <code>canvas.drawImage</code>
            读取像素、或 <code>crossorigin</code> 属性参与时才会被 CORS 拦住。</li>
        </ul>

        <!-- ==================== 预览器 ==================== -->
        <h3 class="impl__h3">06 预览器：缩放、旋转与 1:1</h3>
        <p class="impl__p">
          预览器没有操作 width/height 做缩放，而是对图片整体做 <code>transform: scale(s) rotate(r)</code>。
          CSS 的 transform 从右往左作用（先旋转再缩放），对中心对称的缩放来说顺序不影响结果，
          但对「以鼠标为原点缩放」这类进阶需求就必须自己算 <code>transform-origin</code> 的偏移了。
        </p>
        <p class="impl__p">
          最容易写错的是 <b>1:1（原始尺寸）</b>：目标缩放比例不是固定值，而是
          <code>naturalWidth ÷ 当前「未缩放的适配显示宽度」</code>；而当前显示宽度要用
          <code>getBoundingClientRect()</code> 除以当前 <code>scale</code> 反推回来。旋转 90°/270° 时
          视觉上的宽高互换，所以取的是 <code>rect.height</code>。
        </p>
        <DocCode :code="codeViewer" lang="ts" title="实现：1:1 换算与滚轮缩放" />
        <p class="impl__p">
          另外三个细节：滚轮缩放必须 <code>preventDefault()</code> 才不会带着页面一起滚
          （元素级 <code>wheel</code> 监听默认不是 passive，所以生效；如果挂在 <code>window</code> 上，
          Chrome 默认 passive，必须显式传 <code>{ passive: false }</code>）；
          键盘事件挂在 <code>window</code> 上而不是弹层上，因为用户可能没点过任何元素；
          打开时锁 <code>body</code> 滚动，关闭时要<b>还原成原来的值</b>而不是置空，否则会破坏页面自己设的
          <code>overflow: hidden</code>。
        </p>
        <DocCode :code="codeLock" lang="ts" title="实现：滚动锁与键盘监听的生命周期" />

        <!-- ==================== 面试速记 ==================== -->
        <h3 class="impl__h3">07 面试速记：这个组件能被追问的 7 个问题</h3>
        <dl class="impl__qa">
          <dt>Q1 图片懒加载怎么实现？</dt>
          <dd>IntersectionObserver 观察容器，命中即 <code>disconnect</code>；未命中时不渲染 <code>src</code>，浏览器不会发请求。</dd>

          <dt>Q2 IntersectionObserver 为什么比 scroll 监听好？</dt>
          <dd>判定在浏览器渲染流程里完成，回调异步批量、不进关键路径；scroll 写法要同步读布局，强制重排，还得自己处理节流、resize、嵌套滚动。</dd>

          <dt>Q3 threshold / rootMargin 是什么？</dt>
          <dd>threshold 是触发所需的最小相交比例（0 表示露一点就算），rootMargin 把 root 的判定框向外扩，实现「提前多少像素开始加载」。</dd>

          <dt>Q4 怎么避免图片加载时的闪烁？</dt>
          <dd>图片默认透明，<code>load</code> 后加 class 淡入；占位层绝对定位覆盖，切换时零布局变化。</dd>

          <dt>Q5 怎么避免 CLS（布局抖动）？</dt>
          <dd>宽高给容器而不是图片，图片 100% 铺满；更进一步可以按宽高比 <code>aspect-ratio</code> 让容器自动撑高。</dd>

          <dt>Q6 预览器的 1:1 怎么算？</dt>
          <dd><code>naturalWidth / (rect.width / scale)</code>，并做 <code>MIN_SCALE~MAX_SCALE</code> 钳制；旋转 90° 时用 height 参与换算。</dd>

          <dt>Q7 大图还能怎么优化？</dt>
          <dd><code>img.decode()</code> 先解码再上屏、<code>srcset/sizes</code> 按屏幕选图、<code>fetchpriority</code> 区分首屏图、CDN 按宽高裁剪、<code>loading="lazy"</code> 与自定义 IO 叠加。</dd>
        </dl>

        <!-- ==================== 已知取舍 ==================== -->
        <h3 class="impl__h3">08 已知取舍（后面可以补的）</h3>
        <ul class="impl__list">
          <li>没有处理 <code>img.complete</code> 竞态：极端情况下（缓存 + 节点复用）可能错过 <code>load</code> 事件。</li>
          <li>没有 <code>srcset / sizes</code> 与 <code>fetchpriority</code> 支持，高清屏会拉到同一张图。</li>
          <li>没有 <code>rootMargin</code> 参数，无法配置「提前多少像素预加载」，只能等真正进视口。</li>
          <li>没有 <code>img.decode()</code>：解码发生在主线程，超大图首次上屏可能有轻微卡顿。</li>
          <li>占位尺寸依赖调用方提供尺寸：传 <code>width / height</code> 或 <code>ratio</code>；两者都不传时容器高度由图片内在尺寸决定，加载前会塌陷（有 CLS 风险）。</li>
        </ul>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.image-demo {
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
  }

  &__p,
  &__list {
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

  /* 状态机示意 */
  &__state {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px 16px;
    margin-bottom: 12px;
    background: var(--k-color-bg-secondary);
    border: 1px solid var(--k-color-border);
    border-radius: 8px;
    font-size: 12.5px;
  }

  &__state-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__state-node {
    padding: 2px 10px;
    font-family: 'SFMono-Regular', Consolas, Menlo, monospace;
    border: 1px solid var(--k-color-border);
    border-radius: 4px;
    background: var(--k-color-bg);
    color: var(--k-color-text);

    &.is-ok {
      color: var(--k-color-primary);
      border-color: var(--k-color-primary);
    }

    &.is-bad {
      color: var(--k-color-error);
      border-color: var(--k-color-error);
    }

    &.is-any {
      color: var(--k-color-text-secondary);
      border-style: dashed;
    }
  }

  &__state-arrow {
    color: var(--k-color-text-secondary);
  }

  /* 懒加载实测 */
  &__demo {
    margin: 12px 0 20px;
    border: 1px solid var(--k-color-border);
    border-radius: 8px;
    overflow: hidden;
  }

  &__demo-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 14px;
    font-size: 13px;
    color: var(--k-color-text-secondary);
    background: var(--k-color-bg-secondary);
    border-bottom: 1px solid var(--k-color-border);

    b {
      color: var(--k-color-primary);
    }
  }

  &__demo-scroll {
    display: flex;
    flex-direction: column;
    gap: 12px;
    max-height: 300px;
    padding: 14px;
    overflow-y: auto;
  }

  &__demo-item {
    flex-shrink: 0;

    .k-image {
      display: block;
    }
  }

  &__demo-idx {
    display: block;
    margin-bottom: 6px;
    font-size: 12.5px;
    color: var(--k-color-text-secondary);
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
