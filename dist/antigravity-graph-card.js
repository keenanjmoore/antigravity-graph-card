/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const J = globalThis, de = J.ShadowRoot && (J.ShadyCSS === void 0 || J.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, pe = Symbol(), be = /* @__PURE__ */ new WeakMap();
let Re = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== pe) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (de && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = be.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && be.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const qe = (s) => new Re(typeof s == "string" ? s : s + "", void 0, pe), Ne = (s, ...e) => {
  const t = s.length === 1 ? s[0] : e.reduce((i, o, r) => i + ((n) => {
    if (n._$cssResult$ === !0) return n.cssText;
    if (typeof n == "number") return n;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + n + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(o) + s[r + 1], s[0]);
  return new Re(t, s, pe);
}, Fe = (s, e) => {
  if (de) s.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), o = J.litNonce;
    o !== void 0 && i.setAttribute("nonce", o), i.textContent = t.cssText, s.appendChild(i);
  }
}, xe = de ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return qe(t);
})(s) : s;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ye, defineProperty: We, getOwnPropertyDescriptor: Ze, getOwnPropertyNames: Xe, getOwnPropertySymbols: Je, getPrototypeOf: Ke } = Object, k = globalThis, we = k.trustedTypes, Qe = we ? we.emptyScript : "", ae = k.reactiveElementPolyfillSupport, G = (s, e) => s, K = { toAttribute(s, e) {
  switch (e) {
    case Boolean:
      s = s ? Qe : null;
      break;
    case Object:
    case Array:
      s = s == null ? s : JSON.stringify(s);
  }
  return s;
}, fromAttribute(s, e) {
  let t = s;
  switch (e) {
    case Boolean:
      t = s !== null;
      break;
    case Number:
      t = s === null ? null : Number(s);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(s);
      } catch {
        t = null;
      }
  }
  return t;
} }, ue = (s, e) => !Ye(s, e), Ae = { attribute: !0, type: String, converter: K, reflect: !1, useDefault: !1, hasChanged: ue };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), k.litPropertyMetadata ?? (k.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let R = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Ae) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), o = this.getPropertyDescriptor(e, i, t);
      o !== void 0 && We(this.prototype, e, o);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: o, set: r } = Ze(this.prototype, e) ?? { get() {
      return this[t];
    }, set(n) {
      this[t] = n;
    } };
    return { get: o, set(n) {
      const l = o == null ? void 0 : o.call(this);
      r == null || r.call(this, n), this.requestUpdate(e, l, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Ae;
  }
  static _$Ei() {
    if (this.hasOwnProperty(G("elementProperties"))) return;
    const e = Ke(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(G("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(G("properties"))) {
      const t = this.properties, i = [...Xe(t), ...Je(t)];
      for (const o of i) this.createProperty(o, t[o]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, o] of t) this.elementProperties.set(i, o);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const o = this._$Eu(t, i);
      o !== void 0 && this._$Eh.set(o, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const o of i) t.unshift(xe(o));
    } else e !== void 0 && t.push(xe(e));
    return t;
  }
  static _$Eu(e, t) {
    const i = t.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((t) => t(this));
  }
  addController(e) {
    var t;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((t = e.hostConnected) == null || t.call(e));
  }
  removeController(e) {
    var t;
    (t = this._$EO) == null || t.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const i of t.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Fe(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((t) => {
      var i;
      return (i = t.hostConnected) == null ? void 0 : i.call(t);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var i;
      return (i = t.hostDisconnected) == null ? void 0 : i.call(t);
    });
  }
  attributeChangedCallback(e, t, i) {
    this._$AK(e, i);
  }
  _$ET(e, t) {
    var r;
    const i = this.constructor.elementProperties.get(e), o = this.constructor._$Eu(e, i);
    if (o !== void 0 && i.reflect === !0) {
      const n = (((r = i.converter) == null ? void 0 : r.toAttribute) !== void 0 ? i.converter : K).toAttribute(t, i.type);
      this._$Em = e, n == null ? this.removeAttribute(o) : this.setAttribute(o, n), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var r, n;
    const i = this.constructor, o = i._$Eh.get(e);
    if (o !== void 0 && this._$Em !== o) {
      const l = i.getPropertyOptions(o), a = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((r = l.converter) == null ? void 0 : r.fromAttribute) !== void 0 ? l.converter : K;
      this._$Em = o;
      const c = a.fromAttribute(t, l.type);
      this[o] = c ?? ((n = this._$Ej) == null ? void 0 : n.get(o)) ?? c, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, o = !1, r) {
    var n;
    if (e !== void 0) {
      const l = this.constructor;
      if (o === !1 && (r = this[e]), i ?? (i = l.getPropertyOptions(e)), !((i.hasChanged ?? ue)(r, t) || i.useDefault && i.reflect && r === ((n = this._$Ej) == null ? void 0 : n.get(e)) && !this.hasAttribute(l._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: o, wrapped: r }, n) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, n ?? t ?? this[e]), r !== !0 || n !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), o === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (t) {
      Promise.reject(t);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var i;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [r, n] of this._$Ep) this[r] = n;
        this._$Ep = void 0;
      }
      const o = this.constructor.elementProperties;
      if (o.size > 0) for (const [r, n] of o) {
        const { wrapped: l } = n, a = this[r];
        l !== !0 || this._$AL.has(r) || a === void 0 || this.C(r, void 0, n, a);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (i = this._$EO) == null || i.forEach((o) => {
        var r;
        return (r = o.hostUpdate) == null ? void 0 : r.call(o);
      }), this.update(t)) : this._$EM();
    } catch (o) {
      throw e = !1, this._$EM(), o;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((i) => {
      var o;
      return (o = i.hostUpdated) == null ? void 0 : o.call(i);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t) => this._$ET(t, this[t]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
R.elementStyles = [], R.shadowRootOptions = { mode: "open" }, R[G("elementProperties")] = /* @__PURE__ */ new Map(), R[G("finalized")] = /* @__PURE__ */ new Map(), ae == null || ae({ ReactiveElement: R }), (k.reactiveElementVersions ?? (k.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const V = globalThis, Ee = (s) => s, Q = V.trustedTypes, Se = Q ? Q.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, ze = "$lit$", C = `lit$${Math.random().toFixed(9).slice(2)}$`, Le = "?" + C, et = `<${Le}>`, O = document, q = () => O.createComment(""), F = (s) => s === null || typeof s != "object" && typeof s != "function", me = Array.isArray, tt = (s) => me(s) || typeof (s == null ? void 0 : s[Symbol.iterator]) == "function", le = `[ 	
\f\r]`, B = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Me = /-->/g, Pe = />/g, D = RegExp(`>|${le}(?:([^\\s"'>=/]+)(${le}*=${le}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ce = /'/g, ke = /"/g, Ie = /^(?:script|style|textarea|title)$/i, st = (s) => (e, ...t) => ({ _$litType$: s, strings: e, values: t }), u = st(1), z = Symbol.for("lit-noChange"), p = Symbol.for("lit-nothing"), Te = /* @__PURE__ */ new WeakMap(), U = O.createTreeWalker(O, 129);
function je(s, e) {
  if (!me(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Se !== void 0 ? Se.createHTML(e) : e;
}
const it = (s, e) => {
  const t = s.length - 1, i = [];
  let o, r = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", n = B;
  for (let l = 0; l < t; l++) {
    const a = s[l];
    let c, d, h = -1, f = 0;
    for (; f < a.length && (n.lastIndex = f, d = n.exec(a), d !== null); ) f = n.lastIndex, n === B ? d[1] === "!--" ? n = Me : d[1] !== void 0 ? n = Pe : d[2] !== void 0 ? (Ie.test(d[2]) && (o = RegExp("</" + d[2], "g")), n = D) : d[3] !== void 0 && (n = D) : n === D ? d[0] === ">" ? (n = o ?? B, h = -1) : d[1] === void 0 ? h = -2 : (h = n.lastIndex - d[2].length, c = d[1], n = d[3] === void 0 ? D : d[3] === '"' ? ke : Ce) : n === ke || n === Ce ? n = D : n === Me || n === Pe ? n = B : (n = D, o = void 0);
    const _ = n === D && s[l + 1].startsWith("/>") ? " " : "";
    r += n === B ? a + et : h >= 0 ? (i.push(c), a.slice(0, h) + ze + a.slice(h) + C + _) : a + C + (h === -2 ? l : _);
  }
  return [je(s, r + (s[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class Y {
  constructor({ strings: e, _$litType$: t }, i) {
    let o;
    this.parts = [];
    let r = 0, n = 0;
    const l = e.length - 1, a = this.parts, [c, d] = it(e, t);
    if (this.el = Y.createElement(c, i), U.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (o = U.nextNode()) !== null && a.length < l; ) {
      if (o.nodeType === 1) {
        if (o.hasAttributes()) for (const h of o.getAttributeNames()) if (h.endsWith(ze)) {
          const f = d[n++], _ = o.getAttribute(h).split(C), x = /([.?@])?(.*)/.exec(f);
          a.push({ type: 1, index: r, name: x[2], strings: _, ctor: x[1] === "." ? nt : x[1] === "?" ? rt : x[1] === "@" ? at : ee }), o.removeAttribute(h);
        } else h.startsWith(C) && (a.push({ type: 6, index: r }), o.removeAttribute(h));
        if (Ie.test(o.tagName)) {
          const h = o.textContent.split(C), f = h.length - 1;
          if (f > 0) {
            o.textContent = Q ? Q.emptyScript : "";
            for (let _ = 0; _ < f; _++) o.append(h[_], q()), U.nextNode(), a.push({ type: 2, index: ++r });
            o.append(h[f], q());
          }
        }
      } else if (o.nodeType === 8) if (o.data === Le) a.push({ type: 2, index: r });
      else {
        let h = -1;
        for (; (h = o.data.indexOf(C, h + 1)) !== -1; ) a.push({ type: 7, index: r }), h += C.length - 1;
      }
      r++;
    }
  }
  static createElement(e, t) {
    const i = O.createElement("template");
    return i.innerHTML = e, i;
  }
}
function L(s, e, t = s, i) {
  var n, l;
  if (e === z) return e;
  let o = i !== void 0 ? (n = t._$Co) == null ? void 0 : n[i] : t._$Cl;
  const r = F(e) ? void 0 : e._$litDirective$;
  return (o == null ? void 0 : o.constructor) !== r && ((l = o == null ? void 0 : o._$AO) == null || l.call(o, !1), r === void 0 ? o = void 0 : (o = new r(s), o._$AT(s, t, i)), i !== void 0 ? (t._$Co ?? (t._$Co = []))[i] = o : t._$Cl = o), o !== void 0 && (e = L(s, o._$AS(s, e.values), o, i)), e;
}
class ot {
  constructor(e, t) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: t }, parts: i } = this._$AD, o = ((e == null ? void 0 : e.creationScope) ?? O).importNode(t, !0);
    U.currentNode = o;
    let r = U.nextNode(), n = 0, l = 0, a = i[0];
    for (; a !== void 0; ) {
      if (n === a.index) {
        let c;
        a.type === 2 ? c = new W(r, r.nextSibling, this, e) : a.type === 1 ? c = new a.ctor(r, a.name, a.strings, this, e) : a.type === 6 && (c = new lt(r, this, e)), this._$AV.push(c), a = i[++l];
      }
      n !== (a == null ? void 0 : a.index) && (r = U.nextNode(), n++);
    }
    return U.currentNode = O, o;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class W {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, i, o) {
    this.type = 2, this._$AH = p, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = o, this._$Cv = (o == null ? void 0 : o.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = t.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, t = this) {
    e = L(this, e, t), F(e) ? e === p || e == null || e === "" ? (this._$AH !== p && this._$AR(), this._$AH = p) : e !== this._$AH && e !== z && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : tt(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== p && F(this._$AH) ? this._$AA.nextSibling.data = e : this.T(O.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var r;
    const { values: t, _$litType$: i } = e, o = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = Y.createElement(je(i.h, i.h[0]), this.options)), i);
    if (((r = this._$AH) == null ? void 0 : r._$AD) === o) this._$AH.p(t);
    else {
      const n = new ot(o, this), l = n.u(this.options);
      n.p(t), this.T(l), this._$AH = n;
    }
  }
  _$AC(e) {
    let t = Te.get(e.strings);
    return t === void 0 && Te.set(e.strings, t = new Y(e)), t;
  }
  k(e) {
    me(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, o = 0;
    for (const r of e) o === t.length ? t.push(i = new W(this.O(q()), this.O(q()), this, this.options)) : i = t[o], i._$AI(r), o++;
    o < t.length && (this._$AR(i && i._$AB.nextSibling, o), t.length = o);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, t); e !== this._$AB; ) {
      const o = Ee(e).nextSibling;
      Ee(e).remove(), e = o;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class ee {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, o, r) {
    this.type = 1, this._$AH = p, this._$AN = void 0, this.element = e, this.name = t, this._$AM = o, this.options = r, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = p;
  }
  _$AI(e, t = this, i, o) {
    const r = this.strings;
    let n = !1;
    if (r === void 0) e = L(this, e, t, 0), n = !F(e) || e !== this._$AH && e !== z, n && (this._$AH = e);
    else {
      const l = e;
      let a, c;
      for (e = r[0], a = 0; a < r.length - 1; a++) c = L(this, l[i + a], t, a), c === z && (c = this._$AH[a]), n || (n = !F(c) || c !== this._$AH[a]), c === p ? e = p : e !== p && (e += (c ?? "") + r[a + 1]), this._$AH[a] = c;
    }
    n && !o && this.j(e);
  }
  j(e) {
    e === p ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class nt extends ee {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === p ? void 0 : e;
  }
}
class rt extends ee {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== p);
  }
}
class at extends ee {
  constructor(e, t, i, o, r) {
    super(e, t, i, o, r), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = L(this, e, t, 0) ?? p) === z) return;
    const i = this._$AH, o = e === p && i !== p || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, r = e !== p && (i === p || o);
    o && this.element.removeEventListener(this.name, this, i), r && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class lt {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    L(this, e);
  }
}
const he = V.litHtmlPolyfillSupport;
he == null || he(Y, W), (V.litHtmlVersions ?? (V.litHtmlVersions = [])).push("3.3.3");
const ht = (s, e, t) => {
  const i = (t == null ? void 0 : t.renderBefore) ?? e;
  let o = i._$litPart$;
  if (o === void 0) {
    const r = (t == null ? void 0 : t.renderBefore) ?? null;
    i._$litPart$ = o = new W(e.insertBefore(q(), r), r, void 0, t ?? {});
  }
  return o._$AI(s), o;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const H = globalThis;
class N extends R {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var t;
    const e = super.createRenderRoot();
    return (t = this.renderOptions).renderBefore ?? (t.renderBefore = e.firstChild), e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = ht(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = this._$Do) == null || e.setConnected(!0);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this._$Do) == null || e.setConnected(!1);
  }
  render() {
    return z;
  }
}
var Oe;
N._$litElement$ = !0, N.finalized = !0, (Oe = H.litElementHydrateSupport) == null || Oe.call(H, { LitElement: N });
const ce = H.litElementPolyfillSupport;
ce == null || ce({ LitElement: N });
(H.litElementVersions ?? (H.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Be = (s) => (e, t) => {
  t !== void 0 ? t.addInitializer(() => {
    customElements.define(s, e);
  }) : customElements.define(s, e);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ct = { attribute: !0, type: String, converter: K, reflect: !1, hasChanged: ue }, dt = (s = ct, e, t) => {
  const { kind: i, metadata: o } = t;
  let r = globalThis.litPropertyMetadata.get(o);
  if (r === void 0 && globalThis.litPropertyMetadata.set(o, r = /* @__PURE__ */ new Map()), i === "setter" && ((s = Object.create(s)).wrapped = !0), r.set(t.name, s), i === "accessor") {
    const { name: n } = t;
    return { set(l) {
      const a = e.get.call(this);
      e.set.call(this, l), this.requestUpdate(n, a, s, !0, l);
    }, init(l) {
      return l !== void 0 && this.C(n, void 0, s, l), l;
    } };
  }
  if (i === "setter") {
    const { name: n } = t;
    return function(l) {
      const a = this[n];
      e.call(this, l), this.requestUpdate(n, a, s, !0, l);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function fe(s) {
  return (e, t) => typeof t == "object" ? dt(s, e, t) : ((i, o, r) => {
    const n = o.hasOwnProperty(r);
    return o.constructor.createProperty(r, i), n ? Object.getOwnPropertyDescriptor(o, r) : void 0;
  })(s, e, t);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Z(s) {
  return fe({ ...s, state: !0, attribute: !1 });
}
var De, Ue;
(function(s) {
  s.language = "language", s.system = "system", s.comma_decimal = "comma_decimal", s.decimal_comma = "decimal_comma", s.space_comma = "space_comma", s.none = "none";
})(De || (De = {})), function(s) {
  s.language = "language", s.system = "system", s.am_pm = "12", s.twenty_four = "24";
}(Ue || (Ue = {}));
var pt = function(s, e, t, i) {
  i = i || {}, t = t ?? {};
  var o = new Event(e, { bubbles: i.bubbles === void 0 || i.bubbles, cancelable: !!i.cancelable, composed: i.composed === void 0 || i.composed });
  return o.detail = t, s.dispatchEvent(o), o;
}, ut = Object.defineProperty, mt = Object.getOwnPropertyDescriptor, j = (s, e, t, i) => {
  for (var o = i > 1 ? void 0 : i ? mt(e, t) : e, r = s.length - 1, n; r >= 0; r--)
    (n = s[r]) && (o = (i ? n(e, t, o) : n(o)) || o);
  return i && o && ut(e, t, o), o;
};
function He(s) {
  if (s.length === 0) return 0;
  const e = [...s].sort((i, o) => i - o), t = Math.floor(e.length / 2);
  return e.length % 2 !== 0 ? e[t] : (e[t - 1] + e[t]) / 2;
}
function ft(s, e) {
  if (s.length === 0) return 0;
  const i = s.map((o) => Math.pow(o - e, 2)).reduce((o, r) => o + r, 0) / s.length;
  return Math.sqrt(i);
}
let T = class extends N {
  constructor() {
    super(...arguments), this._graphData = [], this._loading = !0, this._hoverPoint = null, this._hoverRafId = null;
  }
  static getStubConfig() {
    return {
      entity: "sensor.temperature",
      name: "Temperature History",
      hours_to_show: 24,
      points_per_hour: 4,
      aggregate_func: "avg",
      curve_mode: "smooth",
      smoothing_factor: 0.5,
      graph_height: 140,
      line_width: 3,
      fill_opacity: 25,
      show_fill: !0,
      show_points: !1,
      show_header: !0,
      show_icon: !0,
      show_name: !0,
      show_state: !0,
      show_min: !0,
      show_max: !0,
      show_avg: !0,
      show_median: !0,
      show_stddev: !1,
      show_trend: !0,
      show_tooltip: !0,
      haptic_feedback: !0,
      theme_preset: "default",
      border_radius: 12,
      card_padding_vertical: 12,
      card_padding_horizontal: 16
    };
  }
  static async getConfigElement() {
    return await Promise.resolve().then(() => xt), document.createElement("antigravity-graph-card-editor");
  }
  setConfig(s) {
    if (!s) throw new Error("Invalid configuration");
    this.config = {
      hours_to_show: 24,
      points_per_hour: 4,
      aggregate_func: "avg",
      curve_mode: "smooth",
      smoothing_factor: 0.5,
      graph_height: 140,
      line_width: 3,
      fill_opacity: 25,
      show_fill: !0,
      show_points: !1,
      point_size: 4,
      show_legend: !0,
      show_axes: !0,
      show_grid: !0,
      show_labels: !0,
      show_units: !0,
      show_bg_gradient: !0,
      animate_on_load: !0,
      auto_scale_bounds: !0,
      show_header: !0,
      show_icon: !0,
      show_name: !0,
      show_state: !0,
      show_min: !0,
      show_max: !0,
      show_avg: !0,
      show_median: !0,
      show_stddev: !1,
      show_trend: !0,
      show_tooltip: !0,
      haptic_feedback: !0,
      theme_preset: "default",
      border_radius: 12,
      card_padding_vertical: 12,
      card_padding_horizontal: 16,
      ...s
    };
  }
  shouldUpdate(s) {
    if (s.has("config") || s.has("_graphData") || s.has("_loading") || s.has("_hoverPoint"))
      return !0;
    if (s.has("hass") && this.config) {
      const e = this._getEntities(), t = s.get("hass");
      if (!t) return !0;
      for (const i of e)
        if (t.states[i] !== this.hass.states[i]) return !0;
    }
    return !1;
  }
  firstUpdated() {
    this._fetchHistory();
  }
  updated(s) {
    s.has("config") && this._fetchHistory();
  }
  _getEntities() {
    return this.config.entities && this.config.entities.length > 0 ? this.config.entities.map((s) => typeof s == "string" ? s : s.entity) : this.config.entity ? [this.config.entity] : [];
  }
  async _fetchHistory() {
    if (!this.hass) return;
    const s = this._getEntities();
    if (s.length === 0) {
      this._loading = !1;
      return;
    }
    this._loading = !0;
    const e = this.config.hours_to_show ?? 24, t = new Date(Date.now() - e * 60 * 60 * 1e3).toISOString();
    try {
      const o = await this.hass.callApi(
        "GET",
        `history/period/${t}?filter_entity_id=${s.join(",")}&significant_changes_only=0&minimal_response`
      ), r = [], n = this.config.points_per_hour ?? 4, l = 3600 * 1e3 / n;
      s.forEach((a, c) => {
        var $e, ve, ye;
        const d = this.hass.states[a], h = o.find((v) => v.length > 0 && v[0].entity_id === a) || [], f = (($e = this.config.entities) == null ? void 0 : $e[c]) || {}, _ = f.name || this.config.name || ((ve = d == null ? void 0 : d.attributes) == null ? void 0 : ve.friendly_name) || a, x = ((ye = d == null ? void 0 : d.attributes) == null ? void 0 : ye.unit_of_measurement) || "";
        let E = f.color || (c === 0 ? "var(--primary-color, #03a9f4)" : `hsl(${c * 90 + 30}, 85%, 55%)`);
        const m = [];
        if (h.forEach((v) => {
          const y = parseFloat(v.state);
          if (!isNaN(y)) {
            const S = new Date(v.last_updated || v.last_changed).getTime();
            m.push({ x: S, y });
          }
        }), d && !isNaN(parseFloat(d.state))) {
          const v = parseFloat(d.state), y = Date.now();
          (m.length === 0 || m[m.length - 1].x < y - 1e4) && m.push({ x: y, y: v });
        }
        const $ = [];
        if (m.length > 0) {
          const v = Date.now() - e * 3600 * 1e3, y = Math.ceil(e * 3600 * 1e3 / l), S = Array.from({ length: y }, () => []);
          for (let P = 0; P < m.length; P++) {
            const b = m[P], w = Math.floor((b.x - v) / l);
            w >= 0 && w < y && S[w].push(b.y);
          }
          const M = this.config.aggregate_func || "avg";
          for (let P = 0; P < y; P++) {
            const b = S[P];
            if (b.length > 0) {
              let w = 0;
              M === "min" ? w = Math.min(...b) : M === "max" ? w = Math.max(...b) : M === "median" ? w = He(b) : M === "sum" ? w = b.reduce((ne, re) => ne + re, 0) : M === "last" ? w = b[b.length - 1] : M === "first" ? w = b[0] : w = b.reduce((ne, re) => ne + re, 0) / b.length, $.push({ x: v + P * l + l / 2, y: w });
            }
          }
        }
        const g = $.map((v) => v.y), _e = g.length ? Math.min(...g) : 0, te = g.length ? Math.max(...g) : 0, se = g.reduce((v, y) => v + y, 0), X = g.length ? se / g.length : 0, ie = He(g), A = ft(g, X), oe = g.length ? g[g.length - 1] : 0, Ge = g.length ? g[0] : 0, Ve = oe - Ge;
        if (this.config.color_thresholds && this.config.color_thresholds.length > 0) {
          const y = [...this.config.color_thresholds].sort((S, M) => M.value - S.value).find((S) => oe >= S.value);
          y && (E = y.color);
        }
        r.push({
          entityId: a,
          name: _,
          unit: x,
          color: E,
          points: $,
          min: Math.round(_e * 10) / 10,
          max: Math.round(te * 10) / 10,
          avg: Math.round(X * 10) / 10,
          median: Math.round(ie * 10) / 10,
          stddev: Math.round(A * 100) / 100,
          current: Math.round(oe * 10) / 10,
          trend: Math.round(Ve * 10) / 10,
          yAxis: f.y_axis || "left"
        });
      }), this._graphData = r;
    } catch (i) {
      console.error("Failed to fetch Home Assistant history data:", i);
    } finally {
      this._loading = !1;
    }
  }
  // Bezier Smooth Spline Generator with Configurable Tension
  _getBezierPath(s) {
    if (s.length < 2) return "";
    const e = (this.config.smoothing_factor ?? 0.5) / 3;
    let t = `M ${s[0].x},${s[0].y}`;
    for (let i = 0; i < s.length - 1; i++) {
      const o = s[i === 0 ? i : i - 1], r = s[i], n = s[i + 1], l = s[i + 2 < s.length ? i + 2 : i + 1], a = r.x + (n.x - o.x) * e, c = r.y + (n.y - o.y) * e, d = n.x - (l.x - r.x) * e, h = n.y - (l.y - r.y) * e;
      t += ` C ${a},${c} ${d},${h} ${n.x},${n.y}`;
    }
    return t;
  }
  _onGraphPointerMove(s, e, t, i, o) {
    if (this._graphData.length === 0 || !this.config.show_tooltip) return;
    const n = s.currentTarget.getBoundingClientRect(), l = s.clientX - n.left;
    this._hoverRafId !== null && cancelAnimationFrame(this._hoverRafId), this._hoverRafId = requestAnimationFrame(() => {
      this._hoverRafId = null;
      const a = Math.max(0, Math.min(1, l / e)), c = i + a * (o - i), d = this._graphData[0];
      if (!d || d.points.length === 0) return;
      const h = d.points;
      let f = 0, _ = h.length - 1;
      for (; f <= _; ) {
        const A = Math.floor((f + _) / 2);
        if (h[A].x < c) f = A + 1;
        else if (h[A].x > c) _ = A - 1;
        else {
          f = A;
          break;
        }
      }
      const x = Math.max(0, Math.min(h.length - 1, f)), E = h[x], m = x > 0 ? h[x - 1] : E, $ = Math.abs(E.x - c) < Math.abs(m.x - c) ? E : m, g = this.config.y_min !== void 0 ? this.config.y_min : Math.min(...h.map((A) => A.y)), te = (this.config.y_max !== void 0 ? this.config.y_max : Math.max(...h.map((A) => A.y))) - g || 1, se = ($.x - i) / (o - i || 1) * e, X = t - ($.y - g) / te * t, ie = new Date($.x).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      this._hoverPoint = {
        x: se,
        y: X,
        val: Math.round($.y * 100) / 100,
        time: ie,
        name: d.name,
        unit: d.unit,
        color: d.color
      };
    });
  }
  _onGraphPointerLeave() {
    this._hoverRafId !== null && (cancelAnimationFrame(this._hoverRafId), this._hoverRafId = null), this._hoverPoint = null;
  }
  render() {
    var l, a;
    if (!this.config || !this.hass) return u``;
    const s = this._getEntities()[0], e = s ? this.hass.states[s] : null, t = `theme-${this.config.theme_preset || "default"}`, i = this.config.card_padding_vertical ?? 12, o = this.config.card_padding_horizontal ?? 16, r = this.config.border_radius ?? 12, n = `
      padding: ${i}px ${o}px;
      border-radius: ${r}px;
      ${this.config.bg_color ? `background-color: ${this.config.bg_color};` : ""}
    `;
    return u`
      <ha-card class="${t}" style="${n}">
        ${this.config.show_header !== !1 ? u`
          <div class="card-header">
            <div class="header-left">
              ${this.config.show_icon !== !1 ? u`
                <div class="icon-box" style="color: ${this.config.icon_color || "var(--primary-color)"}">
                  <ha-icon .icon=${this.config.icon || ((l = e == null ? void 0 : e.attributes) == null ? void 0 : l.icon) || "mdi:chart-bell-curve-cumulative"}></ha-icon>
                </div>
              ` : p}
              ${this.config.show_name !== !1 ? u`
                <div class="title-box">
                  <span class="card-title">${this.config.name || ((a = e == null ? void 0 : e.attributes) == null ? void 0 : a.friendly_name) || "Metric History"}</span>
                  ${this.config.show_state !== !1 && e ? u`
                    <span class="card-state">${e.state} ${e.attributes.unit_of_measurement || ""}</span>
                  ` : p}
                </div>
              ` : p}
            </div>
          </div>
        ` : p}

        ${this._graphData.length > 0 ? this._renderMetricsBadges(this._graphData[0]) : p}

        <div class="graph-viewport">
          ${this._loading ? u`<div class="loading-spinner">Loading history...</div>` : this._renderSvgGraph()}
        </div>

        ${this.config.show_legend !== !1 && this._graphData.length > 1 ? u`
          <div class="legend-container">
            ${this._graphData.map((c) => u`
              <div class="legend-item">
                <span class="legend-dot" style="background: ${c.color}"></span>
                <span class="legend-name">${c.name}</span>
                <span class="legend-val">${c.current} ${c.unit}</span>
              </div>
            `)}
          </div>
        ` : p}
      </ha-card>
    `;
  }
  _renderMetricsBadges(s) {
    const e = s.trend > 0 ? "▲" : s.trend < 0 ? "▼" : "▬", t = s.trend > 0 ? "up" : s.trend < 0 ? "down" : "neutral";
    return u`
      <div class="metrics-row">
        ${this.config.show_trend !== !1 ? u`
          <div class="metric-chip ${t}">
            <span class="metric-label">Trend</span>
            <span class="metric-value">${e} ${Math.abs(s.trend)} ${s.unit}</span>
          </div>
        ` : p}
        ${this.config.show_min !== !1 ? u`
          <div class="metric-chip">
            <span class="metric-label">Min</span>
            <span class="metric-value">${s.min} ${s.unit}</span>
          </div>
        ` : p}
        ${this.config.show_avg !== !1 ? u`
          <div class="metric-chip">
            <span class="metric-label">Avg</span>
            <span class="metric-value">${s.avg} ${s.unit}</span>
          </div>
        ` : p}
        ${this.config.show_median !== !1 ? u`
          <div class="metric-chip">
            <span class="metric-label">Median</span>
            <span class="metric-value">${s.median} ${s.unit}</span>
          </div>
        ` : p}
        ${this.config.show_stddev === !0 ? u`
          <div class="metric-chip">
            <span class="metric-label">StdDev</span>
            <span class="metric-value">±${s.stddev}</span>
          </div>
        ` : p}
        ${this.config.show_max !== !1 ? u`
          <div class="metric-chip">
            <span class="metric-label">Max</span>
            <span class="metric-value">${s.max} ${s.unit}</span>
          </div>
        ` : p}
      </div>
    `;
  }
  _renderSvgGraph() {
    if (this._graphData.length === 0) return u`<div class="no-data">No history data available</div>`;
    const s = this.config.graph_height ?? 140, e = 500, t = this._graphData.flatMap((n) => n.points.map((l) => l.x)), i = Math.min(...t), o = Math.max(...t), r = o - i || 1;
    return u`
      <svg class="svg-graph" 
           viewBox="0 0 ${e} ${s}" 
           preserveAspectRatio="none"
           @pointermove=${(n) => this._onGraphPointerMove(n, e, s, i, o)}
           @pointerleave=${this._onGraphPointerLeave}>
        
        <defs>
          ${this._graphData.map((n, l) => u`
            <linearGradient id="grad-${l}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${n.color}" stop-opacity="${(this.config.fill_opacity ?? 25) / 100}" />
              <stop offset="100%" stop-color="${n.color}" stop-opacity="0.0" />
            </linearGradient>
          `)}
        </defs>

        ${this.config.show_grid !== !1 ? u`
          <line x1="0" y1="${s * 0.25}" x2="${e}" y2="${s * 0.25}" class="grid-line" />
          <line x1="0" y1="${s * 0.5}" x2="${e}" y2="${s * 0.5}" class="grid-line" />
          <line x1="0" y1="${s * 0.75}" x2="${e}" y2="${s * 0.75}" class="grid-line" />
        ` : p}

        ${this._graphData.map((n, l) => {
      if (n.points.length < 2) return p;
      const a = this.config.y_min !== void 0 ? this.config.y_min : Math.min(...n.points.map((m) => m.y)), d = (this.config.y_max !== void 0 ? this.config.y_max : Math.max(...n.points.map((m) => m.y))) - a || 1, h = n.points.map((m) => ({
        x: (m.x - i) / d ? (m.x - i) / r * e : 0,
        y: s - (m.y - a) / d * s
      })), f = this.config.curve_mode || "smooth";
      let _ = "";
      f === "smooth" ? _ = this._getBezierPath(h) : f === "stepped" ? _ = h.reduce((m, $, g) => g === 0 ? `M ${$.x},${$.y}` : `${m} H ${$.x} V ${$.y}`, "") : _ = h.reduce((m, $, g) => g === 0 ? `M ${$.x},${$.y}` : `${m} L ${$.x},${$.y}`, "");
      const x = `${_} L ${h[h.length - 1].x},${s} L ${h[0].x},${s} Z`, E = this.config.line_width ?? 3;
      return u`
            ${this.config.show_fill !== !1 ? u`
              <path d="${x}" fill="url(#grad-${l})" />
            ` : p}
            
            <path d="${_}" 
                  fill="none" 
                  stroke="${n.color}" 
                  stroke-width="${E}" 
                  stroke-linecap="round" 
                  stroke-linejoin="round" />

            ${this.config.show_points ? h.map((m) => u`
              <circle cx="${m.x}" cy="${m.y}" r="${this.config.point_size ?? 4}" fill="${n.color}" stroke="#ffffff" stroke-width="1.5" />
            `) : p}
          `;
    })}

        ${this._hoverPoint ? u`
          <line x1="${this._hoverPoint.x}" y1="0" x2="${this._hoverPoint.x}" y2="${s}" class="hover-guide-line" />
          <circle cx="${this._hoverPoint.x}" cy="${this._hoverPoint.y}" r="6" fill="${this._hoverPoint.color}" stroke="#ffffff" stroke-width="2" />
        ` : p}
      </svg>

      ${this._hoverPoint ? u`
        <div class="hover-tooltip" style="left: ${Math.min(85, Math.max(15, this._hoverPoint.x / e * 100))}%;">
          <span class="tooltip-val" style="color: ${this._hoverPoint.color}">${this._hoverPoint.val} ${this._hoverPoint.unit}</span>
          <span class="tooltip-time">${this._hoverPoint.time}</span>
        </div>
      ` : p}
    `;
  }
};
T.styles = Ne`
    :host {
      display: block;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }

    ha-card {
      position: relative;
      overflow: hidden;
      box-sizing: border-box;
      outline: none;
      transform: translateZ(0);
      will-change: transform, box-shadow;
      transition: all 0.3s ease;
      touch-action: manipulation;
    }

    /* Theme Presets */
    .theme-glassmorphism {
      background: rgba(255, 255, 255, 0.08) !important;
      backdrop-filter: blur(16px) saturate(180%) !important;
      -webkit-backdrop-filter: blur(16px) saturate(180%) !important;
      border: 1px solid rgba(255, 255, 255, 0.15) !important;
      box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.25) !important;
    }

    .theme-neumorphism {
      background: var(--card-background-color, #1e1e1e) !important;
      box-shadow: 6px 6px 14px rgba(0,0,0,0.4), -6px -6px 14px rgba(255,255,255,0.05) !important;
      border: none !important;
    }

    .theme-cyberpunk {
      background: rgba(10, 10, 20, 0.95) !important;
      border: 1px solid #00ffcc !important;
      box-shadow: 0 0 15px rgba(0, 255, 204, 0.35), inset 0 0 15px rgba(255, 0, 128, 0.2) !important;
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .icon-box {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--secondary-background-color, rgba(150, 150, 150, 0.15));
    }

    .title-box {
      display: flex;
      flex-direction: column;
    }

    .card-title {
      font-size: 14px;
      font-weight: bold;
      color: var(--primary-text-color);
    }

    .card-state {
      font-size: 12px;
      opacity: 0.75;
      color: var(--secondary-text-color);
    }

    /* Metrics Chips Row */
    .metrics-row {
      display: flex;
      gap: 8px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }

    .metric-chip {
      display: flex;
      flex-direction: column;
      padding: 4px 10px;
      border-radius: 8px;
      background: var(--secondary-background-color, rgba(150, 150, 150, 0.12));
      font-size: 10px;
    }

    .metric-label {
      opacity: 0.65;
      font-weight: 500;
      color: var(--secondary-text-color);
    }

    .metric-value {
      font-size: 12px;
      font-weight: bold;
      color: var(--primary-text-color);
    }

    .metric-chip.up .metric-value { color: #4caf50; }
    .metric-chip.down .metric-value { color: #f44336; }

    /* SVG Graph Viewport */
    .graph-viewport {
      position: relative;
      width: 100%;
      overflow: visible;
    }

    .svg-graph {
      width: 100%;
      height: 100%;
      overflow: visible;
      touch-action: pan-y;
      cursor: crosshair;
      shape-rendering: geometricPrecision;
      will-change: transform;
      transform: translateZ(0);
    }

    .grid-line {
      stroke: var(--divider-color, rgba(150, 150, 150, 0.15));
      stroke-dasharray: 4 4;
      stroke-width: 1;
    }

    .hover-guide-line {
      stroke: var(--primary-color, #03a9f4);
      stroke-dasharray: 2 2;
      stroke-width: 1.5;
    }

    .hover-tooltip {
      position: absolute;
      top: -30px;
      transform: translateX(-50%);
      background: var(--card-background-color, #222);
      border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.2));
      padding: 4px 8px;
      border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      display: flex;
      flex-direction: column;
      align-items: center;
      pointer-events: none;
      z-index: 10;
    }

    .tooltip-val {
      font-size: 12px;
      font-weight: bold;
    }

    .tooltip-time {
      font-size: 9px;
      opacity: 0.7;
    }

    /* Legend Row */
    .legend-container {
      display: flex;
      gap: 12px;
      margin-top: 8px;
      justify-content: flex-end;
      flex-wrap: wrap;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
    }

    .legend-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .legend-name { opacity: 0.8; }
    .legend-val { font-weight: bold; }

    .loading-spinner, .no-data {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 120px;
      font-size: 12px;
      opacity: 0.6;
    }
  `;
j([
  fe({ attribute: !1 })
], T.prototype, "hass", 2);
j([
  Z()
], T.prototype, "config", 2);
j([
  Z()
], T.prototype, "_graphData", 2);
j([
  Z()
], T.prototype, "_loading", 2);
j([
  Z()
], T.prototype, "_hoverPoint", 2);
T = j([
  Be("antigravity-graph-card")
], T);
window.customCards = window.customCards || [];
window.customCards.push({
  type: "antigravity-graph-card",
  name: "Antigravity Graph Card",
  description: "Ultra high-performance GPU accelerated graph & metrics history card for Home Assistant",
  preview: !0,
  documentationURL: "https://github.com/home-assistant"
});
var gt = Object.defineProperty, _t = Object.getOwnPropertyDescriptor, ge = (s, e, t, i) => {
  for (var o = i > 1 ? void 0 : i ? _t(e, t) : e, r = s.length - 1, n; r >= 0; r--)
    (n = s[r]) && (o = (i ? n(e, t, o) : n(o)) || o);
  return i && o && gt(e, t, o), o;
};
const $t = [
  { name: "entity", selector: { entity: { domain: "sensor" } } },
  { name: "name", selector: { text: {} } },
  { name: "icon", selector: { icon: {} } },
  { name: "hours_to_show", selector: { number: { min: 1, max: 200, mode: "slider", step: 1 } } },
  { name: "points_per_hour", selector: { number: { min: 0.1, max: 70, mode: "slider", step: 0.5 } } },
  { name: "aggregate_func", selector: { select: { options: [
    { value: "avg", label: "Average / Mean" },
    { value: "median", label: "Median (Outlier Protection)" },
    { value: "min", label: "Minimum" },
    { value: "max", label: "Maximum" },
    { value: "sum", label: "Sum (Cumulative Total)" },
    { value: "last", label: "Last Value" },
    { value: "first", label: "First Value" }
  ] } } }
], vt = [
  { name: "curve_mode", selector: { select: { options: [
    { value: "smooth", label: "Bezier Smooth Spline Curve" },
    { value: "straight", label: "Straight Point-to-Point Lines" },
    { value: "stepped", label: "Stepped Discrete Stairs" }
  ] } } },
  { name: "smoothing_factor", selector: { number: { min: 0, max: 1.2, mode: "slider", step: 0.05 } } },
  { name: "graph_height", selector: { number: { min: 40, max: 500, mode: "slider", step: 10 } } },
  { name: "line_width", selector: { number: { min: 0, max: 15, mode: "slider", step: 0.5 } } },
  { name: "fill_opacity", selector: { number: { min: 0, max: 100, mode: "slider", step: 5 } } },
  { name: "point_size", selector: { number: { min: 0, max: 16, mode: "slider", step: 1 } } },
  { name: "show_fill", selector: { boolean: {} } },
  { name: "show_points", selector: { boolean: {} } },
  { name: "show_grid", selector: { boolean: {} } },
  { name: "show_bg_gradient", selector: { boolean: {} } },
  { name: "animate_on_load", selector: { boolean: {} } },
  { name: "auto_scale_bounds", selector: { boolean: {} } }
], yt = [
  { name: "show_header", selector: { boolean: {} } },
  { name: "show_icon", selector: { boolean: {} } },
  { name: "show_name", selector: { boolean: {} } },
  { name: "show_state", selector: { boolean: {} } },
  { name: "show_labels", selector: { boolean: {} } },
  { name: "show_units", selector: { boolean: {} } },
  { name: "show_legend", selector: { boolean: {} } },
  { name: "show_trend", selector: { boolean: {} } },
  { name: "show_min", selector: { boolean: {} } },
  { name: "show_avg", selector: { boolean: {} } },
  { name: "show_median", selector: { boolean: {} } },
  { name: "show_stddev", selector: { boolean: {} } },
  { name: "show_max", selector: { boolean: {} } },
  { name: "show_tooltip", selector: { boolean: {} } },
  { name: "haptic_feedback", selector: { boolean: {} } }
], bt = [
  { name: "theme_preset", selector: { select: { options: [
    { value: "default", label: "Default Card Theme" },
    { value: "glassmorphism", label: "Frosted Glassmorphism" },
    { value: "neumorphism", label: "Soft Neumorphism" },
    { value: "cyberpunk", label: "Neon Cyberpunk" }
  ] } } },
  { name: "border_radius", selector: { number: { min: 0, max: 50, mode: "slider" } } },
  { name: "card_padding_vertical", selector: { number: { min: 0, max: 60, mode: "slider" } } },
  { name: "card_padding_horizontal", selector: { number: { min: 0, max: 80, mode: "slider" } } }
];
let I = class extends N {
  setConfig(s) {
    this._config = s;
  }
  _valueChanged(s) {
    if (!this._config || !this.hass) return;
    const e = s.target;
    e.configValue ? this._config = {
      ...this._config,
      [e.configValue]: e.checked !== void 0 ? e.checked : e.value
    } : this._config = s.detail.value, pt(this, "config-changed", { config: this._config });
  }
  render() {
    return !this.hass || !this._config ? u`` : u`
      <div class="card-config">
        <ha-expansion-panel .header=${"Core Graph Settings"} .expanded=${!0}>
          <ha-form
            .hass=${this.hass}
            .data=${this._config}
            .schema=${$t}
            .computeLabel=${(s) => s.name.replace(/_/g, " ").toUpperCase()}
            @value-changed=${this._valueChanged}
          ></ha-form>
        </ha-expansion-panel>

        <ha-expansion-panel .header=${"Graph Design & Spline Options"}>
          <ha-form
            .hass=${this.hass}
            .data=${this._config}
            .schema=${vt}
            .computeLabel=${(s) => s.name.replace(/_/g, " ").toUpperCase()}
            @value-changed=${this._valueChanged}
          ></ha-form>
        </ha-expansion-panel>

        <ha-expansion-panel .header=${"Metrics Badges & Tooltip Controls"}>
          <ha-form
            .hass=${this.hass}
            .data=${this._config}
            .schema=${yt}
            .computeLabel=${(s) => s.name.replace(/_/g, " ").toUpperCase()}
            @value-changed=${this._valueChanged}
          ></ha-form>
        </ha-expansion-panel>

        <ha-expansion-panel .header=${"Theme Presets & Padding"}>
          <ha-form
            .hass=${this.hass}
            .data=${this._config}
            .schema=${bt}
            .computeLabel=${(s) => s.name.replace(/_/g, " ").toUpperCase()}
            @value-changed=${this._valueChanged}
          ></ha-form>
        </ha-expansion-panel>
      </div>
    `;
  }
};
I.styles = Ne`
    .card-config {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    ha-expansion-panel {
      border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.2));
      border-radius: 8px;
    }
  `;
ge([
  fe({ attribute: !1 })
], I.prototype, "hass", 2);
ge([
  Z()
], I.prototype, "_config", 2);
I = ge([
  Be("antigravity-graph-card-editor")
], I);
const xt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  get AntigravityGraphCardEditor() {
    return I;
  }
}, Symbol.toStringTag, { value: "Module" }));
export {
  T as AntigravityGraphCard
};
