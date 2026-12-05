const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      display: inline-block;
      vertical-align: middle;
      /* 主题变量，可通过 CSS 覆盖 */
      --um-color-primary: #1890ff;
      --um-color-primary-hover: #40a9ff;
      --um-color-primary-active: #096dd9;
      --um-color-danger: #ff4d4f;
      --um-color-danger-hover: #ff7875;
      --um-color-danger-active: #d9363e;
    }
    .um-button {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      height: 32px;
      padding: 4px 15px;
      font-size: 14px;
      font-weight: 400;
      line-height: 1.5715;
      color: rgba(0, 0, 0, .65);
      background: #fff;
      border: 1px solid #d9d9d9;
      border-radius: 4px;
      cursor: pointer;
      user-select: none;
      white-space: nowrap;
      overflow: hidden;
      text-decoration: none;
      box-sizing: border-box;
      touch-action: manipulation;
      transition: all .3s cubic-bezier(.645, .045, .355, 1);
    }
    .um-button:focus {
      outline: 0;
    }
    .um-button:focus-visible {
      box-shadow: 0 0 0 4px rgba(24, 144, 255, .1);
    }
    /* ---------- 类型 ---------- */
    .um-button--primary {
      color: #fff;
      background: var(--um-color-primary);
      border-color: var(--um-color-primary);
      text-shadow: 0 -1px 0 rgba(0, 0, 0, .12);
      box-shadow: 0 2px 0 rgba(0, 0, 0, .045);
    }
    .um-button--primary:hover {
      color: #fff;
      background: var(--um-color-primary-hover);
      border-color: var(--um-color-primary-hover);
    }
    .um-button--primary:active {
      color: #fff;
      background: var(--um-color-primary-active);
      border-color: var(--um-color-primary-active);
    }
    .um-button:hover {
      color: var(--um-color-primary-hover);
      border-color: var(--um-color-primary-hover);
    }
    .um-button:active {
      color: var(--um-color-primary-active);
      border-color: var(--um-color-primary-active);
    }
    .um-button--dashed {
      border-style: dashed;
    }
    .um-button--text {
      border-color: transparent;
      background: transparent;
    }
    .um-button--text:hover {
      color: rgba(0, 0, 0, .85);
      background: rgba(0, 0, 0, .06);
      border-color: transparent;
    }
    .um-button--text:active {
      color: rgba(0, 0, 0, .85);
      background: rgba(0, 0, 0, .1);
      border-color: transparent;
    }
    .um-button--link {
      color: var(--um-color-primary);
      border-color: transparent;
      background: transparent;
    }
    .um-button--link:hover {
      color: var(--um-color-primary-hover);
      border-color: transparent;
      background: transparent;
    }
    .um-button--link:active {
      color: var(--um-color-primary-active);
      border-color: transparent;
      background: transparent;
    }
    /* ---------- 危险 ---------- */
    .um-button--danger {
      color: var(--um-color-danger);
      border-color: var(--um-color-danger);
    }
    .um-button--danger:hover {
      color: var(--um-color-danger-hover);
      border-color: var(--um-color-danger-hover);
    }
    .um-button--danger:active {
      color: var(--um-color-danger-active);
      border-color: var(--um-color-danger-active);
    }
    .um-button--primary.um-button--danger {
      color: #fff;
      background: var(--um-color-danger);
      border-color: var(--um-color-danger);
    }
    .um-button--primary.um-button--danger:hover {
      color: #fff;
      background: var(--um-color-danger-hover);
      border-color: var(--um-color-danger-hover);
    }
    .um-button--primary.um-button--danger:active {
      color: #fff;
      background: var(--um-color-danger-active);
      border-color: var(--um-color-danger-active);
    }
    .um-button--text.um-button--danger,
    .um-button--link.um-button--danger {
      background: transparent;
      border-color: transparent;
    }
    .um-button--text.um-button--danger:hover {
      background: rgba(255, 77, 79, .1);
    }
    .um-button:focus-visible.um-button--danger,
    .um-button:focus-visible.um-button--primary.um-button--danger {
      box-shadow: 0 0 0 4px rgba(255, 77, 79, .1);
    }
    /* ---------- 幽灵 ---------- */
    .um-button--ghost {
      color: #fff;
      background: transparent;
      border-color: #fff;
    }
    .um-button--ghost:hover {
      color: var(--um-color-primary-hover);
      border-color: var(--um-color-primary-hover);
    }
    .um-button--ghost:active {
      color: var(--um-color-primary-active);
      border-color: var(--um-color-primary-active);
    }
    .um-button--primary.um-button--ghost {
      color: var(--um-color-primary);
      border-color: var(--um-color-primary);
    }
    .um-button--primary.um-button--ghost:hover {
      color: var(--um-color-primary-hover);
      border-color: var(--um-color-primary-hover);
    }
    .um-button--primary.um-button--ghost:active {
      color: var(--um-color-primary-active);
      border-color: var(--um-color-primary-active);
    }
    .um-button--danger.um-button--ghost {
      color: var(--um-color-danger);
      border-color: var(--um-color-danger);
    }
    .um-button--danger.um-button--ghost:hover {
      color: var(--um-color-danger-hover);
      border-color: var(--um-color-danger-hover);
    }
    .um-button--primary.um-button--danger.um-button--ghost {
      background: transparent;
    }
    /* ---------- 尺寸 ---------- */
    .um-button--small {
      height: 24px;
      padding: 0 7px;
      font-size: 14px;
    }
    .um-button--large {
      height: 40px;
      padding: 6.4px 15px;
      font-size: 16px;
    }
    /* ---------- 形状 ---------- */
    .um-button--round {
      border-radius: 9999px;
    }
    .um-button--circle {
      width: 32px;
      padding: 0;
      border-radius: 50%;
    }
    .um-button--small.um-button--circle {
      width: 24px;
    }
    .um-button--large.um-button--circle {
      width: 40px;
    }
    /* ---------- 通栏 ---------- */
    .um-button--block {
      display: flex;
      width: 100%;
    }
    /* ---------- 图标与加载 ---------- */
    .um-button__icon {
      display: none;
      flex: none;
    }
    .is-has-icon .um-button__icon {
      display: inline-flex;
    }
    .is-no-text .um-button__text {
      display: none;
    }
    .um-button__spin {
      display: none;
      flex: none;
      width: 14px;
      height: 14px;
      border: 2px solid;
      border-color: currentColor currentColor transparent transparent;
      border-radius: 50%;
      animation: um-spin 1s linear infinite;
    }
    .is-loading .um-button__spin {
      display: block;
    }
    .is-loading .um-button__icon {
      display: none;
    }
    .is-loading {
      opacity: .65;
      pointer-events: none;
    }
    @keyframes um-spin {
      to {
        transform: rotate(360deg);
      }
    }
    /* ---------- 点击涟漪 ---------- */
    .um-button__wave {
      position: absolute;
      border-radius: 50%;
      background: currentColor;
      opacity: 0;
      pointer-events: none;
      animation: um-wave .6s ease-out;
    }
    @keyframes um-wave {
      0% {
        transform: scale(0);
        opacity: .35;
      }
      100% {
        transform: scale(1);
        opacity: 0;
      }
    }
    /* ---------- 禁用 ---------- */
    .um-button:disabled {
      color: rgba(0, 0, 0, .25);
      background: #f5f5f5;
      border-color: #d9d9d9;
      box-shadow: none;
      text-shadow: none;
      cursor: not-allowed;
    }
  </style>
  <button class="um-button" type="button" part="button">
    <span class="um-button__icon"><slot name="icon"></slot></span>
    <span class="um-button__text"><slot id="textSlot"></slot></span>
    <span class="um-button__spin"></span>
  </button>
`;

/**
 * <um-button> 按钮，参考 Ant Design Button 设计。
 *
 * 属性：
 *   type      类型：default | primary | dashed | text | link，默认 default
 *   danger    危险按钮（布尔属性）
 *   ghost     幽灵按钮，背景透明（布尔属性）
 *   size      尺寸：large | middle | small，默认 middle
 *   shape     形状：default | round | circle，默认 default
 *   block     通栏按钮，宽度撑满父容器（布尔属性）
 *   disabled  禁用（布尔属性）
 *   loading   加载中，显示转圈并禁止交互（布尔属性）
 *   html-type 内部 button 的 type：button | submit | reset，默认 button
 *
 * 图标：通过具名插槽传入，如 <svg slot="icon">...</svg>
 *
 * 事件：
 *   onClick  点击时在宿主元素上派发，detail 为原始鼠标事件
 */
class UmButton extends HTMLElement {
  static get observedAttributes() {
    return ['type', 'danger', 'ghost', 'size', 'shape', 'block', 'disabled', 'loading', 'html-type'];
  }

  constructor() {
    super();

    this._shadowRoot = this.attachShadow({mode: 'closed'});
    this._shadowRoot.appendChild(template.content.cloneNode(true));

    this.$button = this._shadowRoot.querySelector('.um-button');
    this.$iconSlot = this._shadowRoot.querySelector('slot[name="icon"]');
    this.$textSlot = this._shadowRoot.querySelector('#textSlot');

    // 图标/文本插槽内容变化时同步占位显隐
    this.$iconSlot.addEventListener('slotchange', () => this._toggleIcon());
    this.$textSlot.addEventListener('slotchange', () => this._toggleText());

    this.$button.addEventListener('click', this._handleClick.bind(this));
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    this.render();
  }

  /* ---------------- 属性读取 ---------------- */

  get type() {
    return this.getAttribute('type') || 'default';
  }

  get size() {
    return this.getAttribute('size') || 'middle';
  }

  get shape() {
    return this.getAttribute('shape') || 'default';
  }

  get danger() {
    return this.hasAttribute('danger');
  }

  get ghost() {
    return this.hasAttribute('ghost');
  }

  get block() {
    return this.hasAttribute('block');
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }

  get loading() {
    return this.hasAttribute('loading');
  }

  get htmlType() {
    return this.getAttribute('html-type') || 'button';
  }

  /* ---------------- 渲染 ---------------- */

  render() {
    const $button = this.$button;

    // 重置状态类后按属性重新组合，避免类名残留
    $button.className = 'um-button';
    if (this.type !== 'default') {
      $button.classList.add(`um-button--${this.type}`);
    }
    if (this.size !== 'middle') {
      $button.classList.add(`um-button--${this.size}`);
    }
    if (this.shape !== 'default') {
      $button.classList.add(`um-button--${this.shape}`);
    }
    if (this.danger) $button.classList.add('um-button--danger');
    if (this.ghost) $button.classList.add('um-button--ghost');
    if (this.block) $button.classList.add('um-button--block');
    if (this.loading) $button.classList.add('is-loading');

    $button.disabled = this.disabled;
    $button.type = this.htmlType;
    $button.setAttribute('aria-busy', String(this.loading));

    this._toggleIcon();
    this._toggleText();
  }

  _toggleIcon() {
    const hasIcon = this.querySelector('[slot="icon"]') !== null;
    this.$button.classList.toggle('is-has-icon', hasIcon);
  }

  _toggleText() {
    const hasText = this.$textSlot.assignedNodes().length > 0;
    this.$button.classList.toggle('is-no-text', !hasText);
  }

  /* ---------------- 交互 ---------------- */

  _handleClick(e) {
    if (this.disabled || this.loading) return;

    this._spawnWave(e);

    this.dispatchEvent(new CustomEvent('onClick', {detail: e, bubbles: true}));
  }

  /**
   * 从点击位置扩散一圈涟漪（键盘触发时从中心扩散）
   */
  _spawnWave(e) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = this.$button.getBoundingClientRect();
    const diameter = Math.max(rect.width, rect.height) * 2;
    const x = e.detail === 0 ? rect.width / 2 : e.clientX - rect.left;
    const y = e.detail === 0 ? rect.height / 2 : e.clientY - rect.top;

    const wave = document.createElement('span');
    wave.className = 'um-button__wave';
    wave.style.width = diameter + 'px';
    wave.style.height = diameter + 'px';
    wave.style.left = (x - diameter / 2) + 'px';
    wave.style.top = (y - diameter / 2) + 'px';

    wave.addEventListener('animationend', () => wave.remove());
    this.$button.appendChild(wave);
  }
}

window.customElements.define('um-button', UmButton);

export default UmButton;
