# Super UI

基于原生 **Web Components**（Custom Elements + Shadow DOM）的移动端 UI 组件库。无框架、无运行时依赖，组件即标签，写上就能用。

## 特性

- 零依赖：不依赖 Vue / React 等任何框架
- 原生实现：Custom Elements + Shadow DOM 样式隔离
- 属性驱动：通过 HTML 属性配置组件，事件通过 `CustomEvent` 派发
- 移动端优先：内置下拉刷新、上拉加载、触摸手势等移动端能力

## 快速开始

```bash
npm install
npm run dev
```

浏览器会自动打开组件总览页 `http://localhost:5173`，从那里进入各组件的示例。

其他脚本：

```bash
npm run build     # 构建产物输出到 dist/
npm run preview   # 预览构建产物
```

## 使用

按需引入组件模块（模块加载时会自动注册自定义元素）：

```js
import '@super-ui/packages/Button/Button.js'
```

或引入统一入口：

```js
import UI from './packages/index.js'

console.log(UI.Button, UI.ScrollView, UI.Cell, UI.Tag)
```

```html
<um-button type="primary">主要按钮</um-button>
```

## 目录结构

```
super-ui-github/
├── index.html                 # 组件总览页
├── packages/                  # 组件库源码
│   ├── index.js               # 统一入口
│   ├── Button/Button.js       # <um-button>
│   ├── ScrollView/            # <um-scroll-view>
│   ├── Cell/Cell.js           # <um-cell>
│   └── Tag/Tag.js             # <um-tag>
└── example/                   # 各组件示例页
    ├── button-test.html
    ├── scroll-view-test.html
    ├── cell-test.html
    └── tag-test.html
```

## 组件

### Button `<um-button>`

参考 Ant Design Button 设计，支持类型、尺寸、形状、图标、加载与点击涟漪效果。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `type` | 类型：`default` / `primary` / `dashed` / `text` / `link` | `default` |
| `danger` | 危险按钮（布尔属性），可与各种类型组合 | - |
| `ghost` | 幽灵按钮，背景透明（布尔属性） | - |
| `size` | 尺寸：`large` / `middle` / `small` | `middle` |
| `shape` | 形状：`default` / `round` / `circle` | `default` |
| `block` | 通栏按钮，宽度撑满父容器（布尔属性） | - |
| `disabled` | 禁用（布尔属性） | - |
| `loading` | 加载中，显示转圈并禁止交互（布尔属性） | - |
| `html-type` | 内部 button 的 type：`button` / `submit` / `reset` | `button` |

图标通过具名插槽传入：

```html
<um-button type="primary">
  <svg slot="icon" viewBox="0 0 1024 1024">...</svg>
  搜索
</um-button>
```

事件：点击时在宿主元素上派发 `onClick`，`detail` 为原始鼠标事件。

主题色可通过 CSS 变量覆盖：`--um-color-primary`、`--um-color-primary-hover`、`--um-color-primary-active`、`--um-color-danger`、`--um-color-danger-hover`、`--um-color-danger-active`。

### ScrollView `<um-scroll-view>`

滚动容器，支持下拉刷新与上拉加载。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `use-refresh` | 是否开启下拉刷新，`"false"` 关闭 | 开启 |
| `use-load` | 是否开启上拉加载，`"false"` 关闭 | 开启 |
| `refresh-color` | 刷新提示文字颜色 | `#999999` |
| `refresh-fontsize` | 刷新提示文字字号 | `14` |
| `refresh-threshold` | 触发刷新的下拉距离（px） | `60` |

事件：

| 事件 | 说明 |
| --- | --- |
| `refresh` | 下拉达到阈值并松手，处理完数据后调用 `finishPullingRefresh()` |
| `scroll-end` | 滚动触底，处理完后调用 `finishPullingLoad()`；无更多数据时调用 `finishPullingLoad(true)` |
| `scroll` | 滚动，`detail` 为当前 `scrollTop` |

方法：

| 方法 | 说明 |
| --- | --- |
| `finishPullingRefresh()` | 通知组件本次刷新完成，提示条回弹 |
| `finishPullingLoad(noMore?)` | 通知本次加载完成；`noMore` 为 `true` 时显示"没有更多了"并停止触底加载 |
| `scrollToElement(elOrSelector, time?)` | 平滑滚动到指定元素，默认 300ms |
| `scrollTo(x, y, time?)` | 平滑滚动到指定位置 |

使用示例：

```html
<um-scroll-view id="scrollView" refresh-color="#ff4400">
  <ul class="goods-list">...</ul>
</um-scroll-view>

<script type="module">
  import './packages/ScrollView/UmScrollView.js'

  const scrollView = document.querySelector('#scrollView')

  scrollView.addEventListener('refresh', async () => {
    await fetchData()
    scrollView.finishPullingRefresh()
  })

  scrollView.addEventListener('scroll-end', async () => {
    await loadMore()
    scrollView.finishPullingLoad()     // 或 finishPullingLoad(true) 表示没有更多
  })
</script>
```

> 下拉刷新基于 touch 事件，需在移动设备或浏览器的移动端模拟模式下测试。

### Cell `<um-cell>`

| 属性 | 说明 |
| --- | --- |
| `title` | 左侧标题 |
| `label` | 标题下方的描述文字 |
| `value` | 右侧内容 |
| `arrow` | 显示右箭头（布尔属性） |
| `disabled` | 禁用（布尔属性） |

事件：点击时在宿主元素上冒泡原生 `click`。

```html
<um-cell title="标题" label="描述文字" value="内容" arrow></um-cell>
```

### Tag `<um-tag>`

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `type` | `default` / `primary` / `success` / `warning` / `danger` | `default` |
| `plain` | 浅色描边风格（布尔属性） | - |
| `round` | 圆角风格（布尔属性） | - |

```html
<um-tag type="primary" plain>标签</um-tag>
```

## 浏览器支持

支持 Custom Elements v1 与 Shadow DOM v1 的现代浏览器（Chrome / Edge / Safari / Firefox 最新版），以及 iOS Safari、Android WebView。
