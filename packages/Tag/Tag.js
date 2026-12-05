const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      display: inline-block;
      vertical-align: middle;
    }
    .um-tag {
      display: inline-block;
      height: 20px;
      padding: 0 7px;
      font-size: 12px;
      line-height: 18px;
      border: 1px solid #d9d9d9;
      border-radius: 4px;
      color: rgba(0, 0, 0, .65);
      background: #fafafa;
      white-space: nowrap;
    }
    .um-tag--round {
      border-radius: 10px;
    }
    .um-tag--primary {
      color: #fff;
      background: #1890ff;
      border-color: #1890ff;
    }
    .um-tag--success {
      color: #fff;
      background: #52c41a;
      border-color: #52c41a;
    }
    .um-tag--warning {
      color: #fff;
      background: #faad14;
      border-color: #faad14;
    }
    .um-tag--danger {
      color: #fff;
      background: #ff4d4f;
      border-color: #ff4d4f;
    }
    .um-tag--plain.um-tag--primary {
      color: #1890ff;
      background: #e6f7ff;
      border-color: #91d5ff;
    }
    .um-tag--plain.um-tag--success {
      color: #52c41a;
      background: #f6ffed;
      border-color: #b7eb8f;
    }
    .um-tag--plain.um-tag--warning {
      color: #faad14;
      background: #fffbe6;
      border-color: #ffe58f;
    }
    .um-tag--plain.um-tag--danger {
      color: #ff4d4f;
      background: #fff1f0;
      border-color: #ffa39e;
    }
  </style>
  <span class="um-tag"><slot></slot></span>
`;

/**
 * <um-tag> 标签：用于标记和分类。
 *
 * 属性：
 *   type   风格：default | primary | success | warning | danger，默认 default
 *   plain  浅色描边风格（布尔属性）
 *   round  圆角风格（布尔属性）
 */
class UmTag extends HTMLElement {
  static get observedAttributes() {
    return ['type', 'plain', 'round'];
  }

  constructor() {
    super();

    this._shadowRoot = this.attachShadow({mode: 'closed'});
    this._shadowRoot.appendChild(template.content.cloneNode(true));

    this.$tag = this._shadowRoot.querySelector('.um-tag');
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    this.render();
  }

  get type() {
    return this.getAttribute('type') || 'default';
  }

  get plain() {
    return this.hasAttribute('plain');
  }

  get round() {
    return this.hasAttribute('round');
  }

  render() {
    // 重置类名后按属性重新组合，避免样式残留
    this.$tag.className = 'um-tag';
    if (this.type !== 'default') {
      this.$tag.classList.add(`um-tag--${this.type}`);
    }
    if (this.plain) {
      this.$tag.classList.add('um-tag--plain');
    }
    if (this.round) {
      this.$tag.classList.add('um-tag--round');
    }
  }
}

window.customElements.define('um-tag', UmTag);

export default UmTag;
