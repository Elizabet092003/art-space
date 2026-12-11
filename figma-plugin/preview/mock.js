(function () {
  var root = document.getElementById('root');
  var pages = [];
  var currentPage = null;

  function rgba(c) {
    if (!c) return 'rgba(0,0,0,0)';
    var a = c.a === undefined ? 1 : c.a;
    return 'rgba(' + Math.round(c.r * 255) + ',' + Math.round(c.g * 255) + ',' + Math.round(c.b * 255) + ',' + a + ')';
  }

  function shadowCss(effects) {
    if (!effects || !effects.length) return 'none';
    return effects.map(function (e) {
      return e.offset.x + 'px ' + e.offset.y + 'px ' + e.radius + 'px ' + e.spread + 'px ' + rgba(e.color);
    }).join(', ');
  }

  function Page(name) {
    this.type = 'PAGE';
    this.name = name;
    this.children = [];
    this.el = document.createElement('div');
    this.el.className = 'page';
    this.el.style.position = 'absolute';
    this.el.style.left = '0px';
    this.el.style.top = '0px';
    this.el.style.display = 'none';
    root.appendChild(this.el);
    var self = this;
    Object.defineProperty(this, 'backgrounds', {
      get: function () { return self._bg || []; },
      set: function (v) {
        self._bg = v;
        self.el.style.background = v && v[0] ? rgba(v[0].color) : 'transparent';
      }
    });
  }

  Page.prototype.appendChild = function (child) {
    if (child.parent && child.parent.children) {
      var i = child.parent.children.indexOf(child);
      if (i >= 0) child.parent.children.splice(i, 1);
    }
    this.children.push(child);
    child.parent = this;
    this.el.appendChild(child.el);
    if (child.apply) child.apply();
    return child;
  };

  var KEYS = {
    name: 'node', x: 0, y: 0, fills: [], strokes: [], strokeWeight: 1, cornerRadius: 0,
    effects: [], clipsContent: false, rotation: 0, opacity: 1,
    layoutMode: 'NONE', primaryAxisSizingMode: 'FIXED', counterAxisSizingMode: 'FIXED',
    counterAxisAlignItems: 'MIN', paddingLeft: 0, paddingRight: 0, paddingTop: 0, paddingBottom: 0,
    itemSpacing: 0, textAutoResize: 'NONE', characters: '',
    fontName: { family: 'Inter', style: 'Regular' }, fontSize: 14,
    lineHeight: { unit: 'PIXELS', value: 20 }, letterSpacing: { unit: 'PIXELS', value: 0 },
    textAlignHorizontal: 'LEFT', textAlignVertical: 'TOP', textDecoration: 'NONE'
  };

  function Node(type) {
    this.type = type;
    this.children = [];
    this.parent = null;
    this.isEllipse = false;
    this._w = 100;
    this._h = 100;
    this._svg = null;
    var data = {};
    for (var k in KEYS) data[k] = KEYS[k];
    this.data = data;
    this.el = document.createElement('div');
    this.el.style.position = 'absolute';
    this.el.style.boxSizing = 'border-box';
    this.el.style.transformOrigin = 'center center';
    var self = this;
    Object.keys(KEYS).forEach(function (key) {
      Object.defineProperty(self, key, {
        get: function () { return data[key]; },
        set: function (v) { data[key] = v; self.apply(); }
      });
    });
    this.apply();
  }

  Node.prototype._autoWidth = function () {
    return (this.type === 'TEXT' && this.data.textAutoResize === 'WIDTH_AND_HEIGHT') ||
      (this.data.layoutMode === 'HORIZONTAL' && this.data.primaryAxisSizingMode === 'AUTO');
  };

  Node.prototype._autoHeight = function () {
    return (this.type === 'TEXT' && (this.data.textAutoResize === 'HEIGHT' || this.data.textAutoResize === 'WIDTH_AND_HEIGHT')) ||
      (this.data.layoutMode === 'VERTICAL' && this.data.primaryAxisSizingMode === 'AUTO');
  };

  Object.defineProperty(Node.prototype, 'width', {
    get: function () {
      if (this._autoWidth()) return this.el.getBoundingClientRect().width;
      return this._w;
    }
  });

  Object.defineProperty(Node.prototype, 'height', {
    get: function () {
      if (this._autoHeight()) return this.el.getBoundingClientRect().height;
      return this._h;
    }
  });

  Node.prototype.resize = function (w, h) {
    this._w = w;
    this._h = h;
    this.apply();
  };

  Node.prototype.apply = function () {
    var d = this.data;
    var el = this.el;
    var inAuto = this.parent && this.parent.data ? this.parent.data.layoutMode !== 'NONE' : false;
    if (inAuto) {
      el.style.position = 'static';
    } else {
      el.style.position = 'absolute';
      el.style.left = d.x + 'px';
      el.style.top = d.y + 'px';
    }

    el.style.width = this._autoWidth() ? 'max-content' : this._w + 'px';
    el.style.height = this._autoHeight() ? 'auto' : this._h + 'px';

    var fill = d.fills && d.fills[0];
    el.style.backgroundImage = 'none';
    if (this.type === 'TEXT') {
      el.style.background = 'transparent';
    } else if (fill && fill.type === 'IMAGE' && fill.imageHash) {
      el.style.background = 'transparent';
      el.style.backgroundImage = 'url(' + fill.imageHash + ')';
      el.style.backgroundSize = fill.scaleMode === 'FILL' ? 'cover' : 'contain';
      el.style.backgroundPosition = 'center';
      el.style.backgroundRepeat = 'no-repeat';
    } else {
      el.style.background = fill ? rgba(fill.color) : 'transparent';
    }

    var stroke = d.strokes && d.strokes[0];
    el.style.border = stroke ? d.strokeWeight + 'px solid ' + rgba(stroke.color) : 'none';
    el.style.borderRadius = this.isEllipse ? '50%' : (d.cornerRadius ? d.cornerRadius + 'px' : '0px');
    el.style.boxShadow = shadowCss(d.effects);
    el.style.overflow = d.clipsContent ? 'hidden' : 'visible';
    el.style.transform = d.rotation ? 'rotate(' + (-d.rotation) + 'deg)' : 'none';
    el.style.opacity = d.opacity === undefined ? 1 : d.opacity;

    if (d.layoutMode !== 'NONE') {
      el.style.display = 'flex';
      el.style.flexDirection = d.layoutMode === 'HORIZONTAL' ? 'row' : 'column';
      el.style.alignItems = d.layoutMode === 'HORIZONTAL' ? 'center' : 'flex-start';
      el.style.gap = d.itemSpacing + 'px';
      el.style.padding = d.paddingTop + 'px ' + d.paddingRight + 'px ' + d.paddingBottom + 'px ' + d.paddingLeft + 'px';
    } else {
      el.style.display = 'block';
    }

    if (this.type === 'TEXT') {
      var fam = d.fontName && d.fontName.family ? d.fontName.family : 'Lora';
      el.style.fontFamily = "'" + fam + "', serif";
      var st = d.fontName ? d.fontName.style : 'Regular';
      el.style.fontWeight = st.indexOf('Semi') >= 0 ? '600' : st.indexOf('Medium') >= 0 ? '500' : '400';
      el.style.fontStyle = st.indexOf('Italic') >= 0 ? 'italic' : 'normal';
      el.style.fontSize = d.fontSize + 'px';
      el.style.lineHeight = (d.lineHeight && d.lineHeight.value ? d.lineHeight.value : d.fontSize * 1.4) + 'px';
      el.style.letterSpacing = ((d.letterSpacing && d.letterSpacing.value) || 0) + 'px';
      el.style.textAlign = (d.textAlignHorizontal || 'LEFT').toLowerCase();
      el.style.textDecoration = d.textDecoration === 'UNDERLINE' ? 'underline' : 'none';
      el.style.textTransform = d.textCase === 'UPPER' ? 'uppercase' : (d.textCase === 'LOWER' ? 'lowercase' : 'none');
      el.style.whiteSpace = d.textAutoResize === 'WIDTH_AND_HEIGHT' ? 'nowrap' : 'pre-wrap';
      el.style.color = fill ? rgba(fill.color) : '#000';
      if (el.textContent !== d.characters) el.textContent = d.characters;
    }
  };

  Node.prototype.appendChild = function (child) {
    if (child.parent) {
      var idx = child.parent.children.indexOf(child);
      if (idx >= 0) child.parent.children.splice(idx, 1);
    }
    this.children.push(child);
    child.parent = this;
    this.el.appendChild(child.el);
    child.apply();
    return child;
  };

  Node.prototype.remove = function () {
    if (this.parent && this.parent.children) {
      var i = this.parent.children.indexOf(this);
      if (i >= 0) this.parent.children.splice(i, 1);
    }
    if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
    this.parent = null;
  };

  Node.prototype.findOne = function (fn) {
    for (var i = 0; i < this.children.length; i++) {
      if (fn(this.children[i])) return this.children[i];
      var found = this.children[i].findOne(fn);
      if (found) return found;
    }
    return null;
  };

  Node.prototype._clone = function () {
    var n = new Node(this.type);
    for (var k in this.data) n.data[k] = this.data[k];
    n._w = this._w;
    n._h = this._h;
    n.isEllipse = this.isEllipse;
    n._svg = this._svg;
    if (this._svg) n.el.innerHTML = this._svg;
    n.apply();
    for (var i = 0; i < this.children.length; i++) {
      n.appendChild(this.children[i]._clone());
    }
    n.apply();
    return n;
  };

  Node.prototype.createInstance = function () {
    var clone = this._clone();
    clone.type = 'INSTANCE';
    currentPage.appendChild(clone);
    return clone;
  };

  function make(type) {
    var n = new Node(type);
    currentPage.appendChild(n);
    return n;
  }

  var figma = {
    root: { children: pages },
    get currentPage() { return currentPage; },
    set currentPage(p) {
      currentPage = p;
      pages.forEach(function (x) { x.el.style.display = x === p ? 'block' : 'none'; });
    },
    createPage: function () {
      var p = new Page('Page ' + (pages.length + 1));
      pages.push(p);
      return p;
    },
    loadAllPagesAsync: function () { return Promise.resolve(); },
    setCurrentPageAsync: function (p) {
      this.currentPage = p;
      return Promise.resolve();
    },
    loadFontAsync: function () {
      return Promise.all([
        document.fonts.load('400 14px Inter'),
        document.fonts.load('500 14px Inter'),
        document.fonts.load('600 14px Inter'),
        document.fonts.load('italic 400 14px Inter')
      ]);
    },
    base64Decode: function (b64) {
      if (typeof b64 === 'string' && b64.indexOf('data:') === 0) {
        return { __b64: b64.slice(b64.indexOf(',') + 1), __uri: b64 };
      }
      return { __b64: b64 };
    },
    createImage: function (bytes) {
      return { hash: (bytes && bytes.__uri) ? bytes.__uri : 'data:image/jpeg;base64,' + (bytes && bytes.__b64) };
    },
    createFrame: function () { return make('FRAME'); },
    createComponent: function () { return make('COMPONENT'); },
    createRectangle: function () { return make('RECTANGLE'); },
    createText: function () { return make('TEXT'); },
    createEllipse: function () {
      var n = make('ELLIPSE');
      n.isEllipse = true;
      n.apply();
      return n;
    },
    createNodeFromSvg: function (svg) {
      var n = make('FRAME');
      n._svg = svg;
      n.el.innerHTML = svg;
      var parsed = new DOMParser().parseFromString(svg, 'image/svg+xml');
      var svgEl = parsed.documentElement;
      var w = parseFloat(svgEl.getAttribute('width')) || 24;
      var h = parseFloat(svgEl.getAttribute('height')) || 24;
      n._w = w;
      n._h = h;
      n.el.style.width = w + 'px';
      n.el.style.height = h + 'px';
      var inner = n.el.firstChild;
      if (inner) inner.style.display = 'block';
      n.apply();
      return n;
    },
    viewport: { scrollAndZoomIntoView: function () {} },
    closePlugin: function (msg) { window.__done = msg; console.log(msg); },
    notify: function (msg) { console.log(msg); }
  };

  window.__MOCK__ = true;
  window.figma = figma;
  var first = new Page('Page 1');
  pages.push(first);
  figma.currentPage = first;
})();
