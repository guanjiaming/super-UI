const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      display: block;
      background: #fff;
    }
    :host([disabled]) {
      opacity: .5;
      pointer-events: none;
    }
    .um-cell {
      position: relative;
      display: flex;
      align-items: center;
      min-height: 48px;
      padding: 8px 16px;
      font-size: 14px;
      color: rgba(0, 0, 0, .85);
      background: #fff;
    }
    .um-cell::after {
      content: '';
      position: absolute;
      left: 16px;
      right: 0;
      bottom: 0;
      height: 1px;
      background: #ebedf0;
      transform: scaleY(.5);
    }
    :host(:last-child) .um-cell::after {
      display: none;
    }
    .um-cell__title {
      flex: 1;
      min-width: 0;
    }
    .um-cell__label {
      display: block;
      margin-top: 4px;
      font-size: 12px;
      line-height: 1.4;
      color: rgba(0, 0, 0, .45);
    }
    .um-cell__label:empty {
      display: none;
    }
    .um-cell__value {
      flex: none;
      max-width: 60%;
      margin-left: 8px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: rgba(0, 0, 0, .45);
    }
    .um-cell__value:empty {
      display: none;
    }
    .um-cell__arrow {
      display: none;
      flex: none;
      width: 6px;
      height: 6px;
      margin-left: 8px;
      border-top: 1px solid #969799;
      border-right: 1px solid #969799;
      transform: rotate(45deg);
    }
    .um-cell.is-arrow {
      cursor: pointer;
    }
    .um-cell.is-arrow .um-cell__arrow {
      display: block;
    }
  </style>
  <div class="um-cell" role="button">
    <div class="um-cell__title">
      <span class="um-cell__title-text"></span>
      <span class="um-cell__label"></span>
    </div>
    <div class="um-cell__value"></div>
    <i class="um-cell__arrow"></i>
  </div>
`;

/**
 * <um-cell> 单元格：列表中的基础信息行。
 *
 * 属性：
 *   title     左侧标题
 *   label     标题下方的描述文字
 *   value     右侧内容
 *   arrow     显示右箭头（点击交互提示，布尔属性）
 *   disabled  禁用（布尔属性）
 *
 * 事件：
 *   click  点击单元格时在宿主元素上触发（原生事件冒泡）
 */
class UmCell extends HTMLElement {
  static get observedAttributes() {
    return ['title', 'label', 'value', 'arrow', 'disabled'];
  }

  constructor() {
    super();

    this._shadowRoot = this.attachShadow({mode: 'closed'});
    this._shadowRoot.appendChild(template.content.cloneNode(true));

    this.$cell = this._shadowRoot.querySelector('.um-cell');
    this.$title = this._shadowRoot.querySelector('.um-cell__title-text');
    this.$label = this._shadowRoot.querySelector('.um-cell__label');
    this.$value = this._shadowRoot.querySelector('.um-cell__value');
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    this.render();
  }

  get title() {
    return this.getAttribute('title') || '';
  }

  get label() {
    return this.getAttribute('label') || '';
  }

  get value() {
    return this.getAttribute('value') || '';
  }

  get arrow() {
    return this.hasAttribute('arrow');
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }

  render() {
    this.$title.textContent = this.title;
    this.$label.textContent = this.label;
    this.$value.textContent = this.value;
    this.$cell.classList.toggle('is-arrow', this.arrow);
    this.$cell.setAttribute('aria-disabled', String(this.disabled));
  }
}

window.customElements.define('um-cell', UmCell);

export default UmCell;
