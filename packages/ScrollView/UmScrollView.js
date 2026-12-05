const template = document.createElement('template');
template.innerHTML = `
  <style>
    .um-scroll-view {
      height: 100%;
      width: 100%;
      overflow-y: scroll!important;
      user-select: none;
      -webkit-overflow-scrolling: touch;
    }
    .um-scroll-inner {
       position: relative;
    }
    .pulling-refresh {
      position: absolute;
      left: 0;
      width: 100%;
      overflow: hidden;
      font-size: 14px;
      text-align: center;
      -webkit-transform: translateY(-100%);
      transform: translateY(-100%);
    }
    .pulling-load {
      line-height: 1em;
      font-size: 14px;
      text-align: center;
      padding: 10px 0;
    }
  </style>
  <div id="scrollView" class="um-scroll-view">
    <div id="scrollInner" class="um-scroll-inner">
      <div id="pullRefresh" class="pulling-refresh">下拉即可刷新</div>
        <slot></slot>
      <div id="pullLoad" class="pulling-load">上拉加载更多</div>
    </div>
  </div>
`;

/**
 * <um-scroll-view> 自定义元素：滚动容器，支持下拉刷新与上拉加载。
 *
 * 属性：
 *   use-refresh        是否开启下拉刷新，默认开启（"false" 时关闭）
 *   use-load           是否开启上拉加载，默认开启（"false" 时关闭）
 *   refresh-color      下拉刷新提示文字颜色
 *   refresh-fontsize   下拉刷新提示文字字号
 *   refresh-threshold  触发下拉刷新的滑动距离（px），默认 60
 *
 * 事件（在宿主元素上监听）：
 *   refresh     下拉刷新被触发，处理完成后调用 finishPullingRefresh()
 *   scroll-end  滚动触底（可加载更多），处理完成后调用 finishPullingLoad()
 *   scroll      滚动，detail 为当前 scrollTop
 *
 * 方法：
 *   finishPullingRefresh()    通知组件本次刷新已完成
 *   finishPullingLoad(true)   通知组件本次加载已完成；传 false 表示没有更多数据
 *   scrollToElement(el, time) 平滑滚动到指定元素（元素或选择器）
 *   scrollTo(x, y, time)      平滑滚动到指定位置
 */
class UmScrollView extends HTMLElement {
  static get observedAttributes() {
    return ['use-refresh', 'use-load', 'refresh-color', 'refresh-fontsize', 'refresh-threshold'];
  }

  constructor() {
    super();

    this._shadowRoot = this.attachShadow({mode: 'closed'});
    this._shadowRoot.appendChild(template.content.cloneNode(true));

    this.$scrollView = this._shadowRoot.querySelector('#scrollView');
    this.$scrollInner = this._shadowRoot.querySelector('#scrollInner');
    this.$pullRefresh = this._shadowRoot.querySelector('#pullRefresh');
    this.$pullLoad = this._shadowRoot.querySelector('#pullLoad');

    /** 下拉阻尼系数：手指滑动距离除以它得到实际位移 */
    this.c = 6.5;
    /** 触发刷新后提示条停留的高度(px) */
    this.stop = 42;
    /** 触底加载的提前量(px) */
    this.loadThreshold = 60;

    this.touchClientYStart = null;
    this.touchClientYEnd = null;
    this.moveY = 0;
    this.scrollTopY = 0;
    /** 上一次下拉刷新是否已完成 */
    this.isFinishRefresh = true;
    /** 上一次上拉加载是否已完成 */
    this.isFinishLoadMore = true;
    /** scroll 事件防抖定时器 */
    this.timerId = null;
    /** 平滑滚动动画帧 id */
    this.animationId = null;

    this._onTouchStart = this._onTouchStart.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onTouchEnd = this._onTouchEnd.bind(this);
    this._onScroll = this._onScroll.bind(this);
  }

  /**
   * 当自定义元素第一次被加入到文档时被调用。
   */
  connectedCallback() {
    this.render();
    this._bindEvents();
  }

  disconnectedCallback() {
    this._unbindEvents();
    clearTimeout(this.timerId);
    cancelAnimationFrame(this.animationId);
  }

  /**
   * 属性变化时更新样式并重新绑定事件（如动态开关刷新/加载）。
   */
  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    this.render();
    if (this.isConnected) {
      this._unbindEvents();
      this._bindEvents();
    }
  }

  /* ---------------- 属性读取 ---------------- */

  /**
   * 是否开启下拉刷新
   */
  get isUseRefresh() {
    return this.getAttribute('use-refresh') !== 'false';
  }

  /**
   * 是否开启上拉加载
   */
  get isUseLoad() {
    return this.getAttribute('use-load') !== 'false';
  }

  /**
   * 下拉刷新提示文字颜色
   */
  get refreshColor() {
    return this.getAttribute('refresh-color') || '#999999';
  }

  /**
   * 下拉刷新提示文字字号
   */
  get refreshFontSize() {
    return parseInt(this.getAttribute('refresh-fontsize'), 10) || 14;
  }

  /**
   * 触发下拉刷新的门槛，非法值回退到 60
   */
  get refreshThreshold() {
    const threshold = parseInt(this.getAttribute('refresh-threshold'), 10);
    return isNaN(threshold) ? 60 : threshold;
  }

  /* ---------------- 渲染 ---------------- */

  render() {
    // 刷新提示条样式
    this.$pullRefresh.style.color = this.refreshColor;
    this.$pullRefresh.style.fontSize = this.refreshFontSize + 'px';
    this.$pullRefresh.style.lineHeight = this.stop + 'px';

    // 按属性开关显隐提示条
    this.$pullRefresh.style.display = this.isUseRefresh ? '' : 'none';
    this.$pullLoad.style.display = this.isUseLoad ? '' : 'none';
  }

  /**
   * 设置下拉刷新提示文字
   */
  setPullingRefreshText(text) {
    this.$pullRefresh.innerText = text;
  }

  /**
   * 设置上拉加载提示文字
   */
  setPullLoadText(text) {
    this.$pullLoad.innerText = text;
  }

  /* ---------------- 事件绑定 ---------------- */

  _bindEvents() {
    this._unbindEvents();
    if (this.isUseRefresh) {
      this.$scrollView.addEventListener('touchstart', this._onTouchStart);
      // passive: false 才能在 touchmove 中调用 preventDefault 接管手势
      this.$scrollView.addEventListener('touchmove', this._onTouchMove, {passive: false});
      this.$scrollView.addEventListener('touchend', this._onTouchEnd);
    }
    if (this.isUseLoad) {
      this.$scrollView.addEventListener('scroll', this._onScroll);
    }
  }

  _unbindEvents() {
    this.$scrollView.removeEventListener('touchstart', this._onTouchStart);
    this.$scrollView.removeEventListener('touchmove', this._onTouchMove);
    this.$scrollView.removeEventListener('touchend', this._onTouchEnd);
    this.$scrollView.removeEventListener('scroll', this._onScroll);
  }

  _dispatch(type, detail) {
    this.dispatchEvent(new CustomEvent(type, {detail, bubbles: true}));
  }

  /* ---------------- 下拉刷新 ---------------- */

  _onTouchStart(e) {
    this.touchClientYStart = e.touches[0].clientY;
    this.scrollTopY = this.$scrollView.scrollTop;
  }

  _onTouchMove(e) {
    if (!this.isFinishRefresh) return; // 上一次刷新还没完成
    this.touchClientYEnd = e.touches[0].clientY;
    // 在顶部且手指向下滑动时接管手势，模拟下拉
    if (this.touchClientYEnd - this.touchClientYStart > 0 && this.$scrollView.scrollTop <= 0) {
      if (e.cancelable) e.preventDefault();
      // 减去起始 scrollTop 是为了补偿手势先消耗掉的原生滚动距离
      this.moveY = Math.max(0,
        Math.floor((this.touchClientYEnd - this.touchClientYStart - this.scrollTopY) / this.c));
      this.$scrollInner.style.transform = 'translateY(' + this.moveY + 'px)';
      this.$scrollInner.style.transition = 'transform 0s';
      if (this.moveY >= this.refreshThreshold) { // 达到阈值：振动并提示松开
        if (navigator.vibrate) navigator.vibrate(200);
        this.setPullingRefreshText('松开立即刷新');
      } else {
        this.setPullingRefreshText('下拉即可刷新');
      }
    }
  }

  _onTouchEnd() {
    if (!this.isFinishRefresh) return; // 上一次刷新还没完成
    if (this.moveY < this.refreshThreshold) {
      // 未达到阈值，回弹复位
      this._resetTouchState();
      this.$scrollInner.style.transform = '';
      this.$scrollInner.style.transition = 'transform 1s cubic-bezier(.35,.81,.26,1)';
    } else {
      // 触发下拉刷新
      this.isFinishRefresh = false;
      this.setPullingRefreshText('正在刷新中...');
      this.$scrollInner.style.transform = 'translateY(' + this.stop + 'px)';
      this.$scrollInner.style.transition = 'transform 300ms ease-out';
      this._dispatch('refresh');
    }
  }

  /**
   * 告诉组件本次下拉刷新已经完成（由使用方在数据返回后调用）。
   */
  finishPullingRefresh() {
    this.setPullingRefreshText('刷新完成');
    setTimeout(() => {
      this.isFinishRefresh = true;
      this._resetTouchState();
      this.$scrollInner.style.transform = '';
      this.$scrollInner.style.transition = 'transform 600ms cubic-bezier(.35,.81,.26,1)';
    }, 750);
  }

  _resetTouchState() {
    this.touchClientYStart = 0;
    this.touchClientYEnd = 0;
    this.moveY = 0;
    this.scrollTopY = 0;
  }

  /* ---------------- 上拉加载 ---------------- */

  _onScroll() {
    if (this.timerId) return;
    this.timerId = setTimeout(() => {
      const scrollTop = this.$scrollView.scrollTop;
      // 触发 scroll 事件
      this._dispatch('scroll', scrollTop);
      // 触底判断：达到则触发加载更多
      if (this.isFinishLoadMore &&
          scrollTop + this.$scrollView.offsetHeight + this.loadThreshold >= this.$scrollInner.offsetHeight) {
        this.isFinishLoadMore = false;
        this.setPullLoadText('正在加载中...');
        this._dispatch('scroll-end');
      }
      clearTimeout(this.timerId);
      this.timerId = null;
    }, 100);
  }

  /**
   * 告诉组件本次上拉加载已经完成（由使用方调用）。
   * @param {boolean} [noMore=false] 传 true 表示没有更多数据，之后不再触发触底加载
   */
  finishPullingLoad(noMore = false) {
    if (noMore) {
      this.isFinishLoadMore = false;
      this.setPullLoadText('没有更多了');
    } else {
      this.isFinishLoadMore = true;
      this.setPullLoadText('上拉加载更多');
    }
  }

  /* ---------------- 滚动控制 ---------------- */

  /**
   * 平滑滚动到指定元素（支持传入元素或选择器，兼容 slotted 内容）。
   */
  scrollToElement(selector, time = 300) {
    let element;
    if (typeof selector === 'string') {
      element = document.querySelector(selector);
    } else if (selector instanceof Element) {
      element = selector;
    }
    if (!element) {
      console.error('未找到对应元素');
      return;
    }
    // 用 getBoundingClientRect 差值计算元素相对滚动容器的位置，
    // 避免 slotted 内容 offsetTop 相对 body 导致的偏移错误
    const y = element.getBoundingClientRect().top -
      this.$scrollView.getBoundingClientRect().top +
      this.$scrollView.scrollTop;
    this.scrollTo(0, y, time);
  }

  /**
   * 平滑滚动到指定位置，time 为 0 时直接跳转。
   */
  scrollTo(x = 0, y = 0, time = 0) {
    const startPoint = {x: this.$scrollView.scrollLeft, y: this.$scrollView.scrollTop};
    const endPoint = {x, y};

    const deltaX = Math.abs(endPoint.x - startPoint.x);
    const deltaY = Math.abs(endPoint.y - startPoint.y);
    // 位移过小无需动画
    if (deltaX < 1 && deltaY < 1) time = 0;

    if (!time) {
      this.$scrollView.scrollTo(endPoint.x, endPoint.y);
      return;
    }

    this._animateMove(startPoint, endPoint, time);
  }

  _animateMove(startPoint, endPoint, duration) {
    const startTime = getNow();
    const destTime = startTime + duration;

    const step = () => {
      const now = getNow();
      if (now >= destTime) {
        cancelAnimationFrame(this.animationId);
        this.$scrollView.scrollTo(endPoint.x, endPoint.y);
        return;
      }

      const progress = (now - startTime) / duration;
      const easing = this._easingFn(progress);

      const newPoint = {};
      Object.keys(endPoint).forEach((key) => {
        const startValue = startPoint[key];
        const endValue = endPoint[key];
        newPoint[key] = (endValue - startValue) * easing + startPoint[key];
      });
      this.$scrollView.scrollTo(newPoint.x, newPoint.y);

      this.animationId = requestAnimationFrame(step);
    };

    cancelAnimationFrame(this.animationId);
    step();
  }

  /**
   * 缓动函数：quintic ease-out
   */
  _easingFn(t) {
    return 1 + --t * t * t * t * t;
  }
}

function getNow() {
  return window.performance && window.performance.now
    ? window.performance.now()
    : +new Date();
}

window.customElements.define('um-scroll-view', UmScrollView);

export default UmScrollView;
