import { Component } from "./Component.js";
import { Fragment } from "./createElement.js";

/**
 * @param {*} vnode
 * @returns {boolean}
 */
function isPrimitive(vnode) {
  const type = typeof vnode;
  return type === "string" || type === "number";
}

/**
 * Sets a property/attribute on a DOM element.
 * @param {HTMLElement} element
 * @param {string} key
 * @param {*} value
 * @param {*} oldValue - Previous value (needed for removing old event listeners)
 */
function setProp(element, key, value, oldValue) {
  if (key === "children") {
    return;
  }

  if (key.startsWith("on") && typeof value === "function") {
    const eventName = key.slice(2).toLowerCase();
    if (oldValue) {
      element.removeEventListener(eventName, oldValue);
    }
    element.addEventListener(eventName, value);
  } else if (key === "className") {
    element.setAttribute("class", value);
  } else if (key === "style" && typeof value === "object") {
    Object.assign(element.style, value);
  } else if (value !== false && value != null) {
    element.setAttribute(key, value);
  }
}

/**
 * Removes a property/attribute from a DOM element.
 * @param {HTMLElement} element
 * @param {string} key
 * @param {*} oldValue - Previous value (needed for removing event listeners)
 */
function removeProp(element, key, oldValue) {
  if (key === "children") {
    return;
  }

  if (key.startsWith("on") && typeof oldValue === "function") {
    const eventName = key.slice(2).toLowerCase();
    element.removeEventListener(eventName, oldValue);
  } else if (key === "className") {
    element.removeAttribute("class");
  } else if (key === "style") {
    element.style.cssText = "";
  } else {
    element.removeAttribute(key);
  }
}

/**
 * Expands a vnode tree by calling all function components.
 * Returns a vnode tree with only primitives and DOM elements.
 *
 * @param {*} vnode
 * @returns {*} Expanded vnode
 */
function expand(vnode) {
  if (isPrimitive(vnode)) {
    return vnode;
  }

  const { type, props } = vnode;

  // Call function components and expand their result
  if (typeof type === "function") {
    if (type.prototype instanceof Component) {
      // pass
    } else {
      const rendered = type(props);
      return expand(rendered);
    }
  }

  // For DOM elements and fragments, expand children
  return {
    type,
    props: {
      ...props,
      children: props.children.map((child) => expand(child)),
    },
  };
}

/**
 * Creates a real DOM node from a virtual DOM node.
 *
 * @param {object|string|number} vnode - Virtual DOM node or primitive
 * @returns {Node} Real DOM node
 */
function createDOMNode(vnode) {
  // Handle primitives (strings, numbers) - create text nodes
  if (typeof vnode === "string" || typeof vnode === "number") {
    return document.createTextNode(String(vnode));
  }

  const { type, props } = vnode;

  // Handle Fragments - return a DocumentFragment
  if (type === Fragment) {
    const fragment = document.createDocumentFragment();
    for (const child of props.children) {
      fragment.appendChild(createDOMNode(child));
    }
    return fragment;
  }

  if (typeof type === "function") {
    if (type.prototype instanceof Component) {
      const componentInstance = new type(props);
      const vnode = componentInstance.render();
      const node = createDOMNode(vnode);
      node._instance = componentInstance;
      componentInstance._dom = node;
      componentInstance._vnode = vnode;
      componentInstance._rerender = () => {
        const newRendered = componentInstance.render();
        diff(componentInstance._vnode, newRendered, componentInstance._dom);
        componentInstance._vnode = newRendered;
      };
      return node;
    } else {
      // Handle function components
      const componentVNode = type(props);
      return createDOMNode(componentVNode);
    }
  }

  // Handle regular DOM elements
  const element = document.createElement(type);

  // Set properties/attributes
  for (const [key, value] of Object.entries(props)) {
    if (key === "children") {
      continue; // Handle children separately
    }

    setProp(element, key, value);
  }

  // Recursively create and append children
  for (const child of props.children) {
    element.appendChild(createDOMNode(child));
  }

  return element;
}

/**
 * @param {object|string|number} oldVnode - Virtual DOM node or primitive
 * @param {object|string|number} newVnode - Virtual DOM node or primitive
 * @param {HTMLElement} domNode - DOM container to render into
 */
export function diff(oldVnode, newVnode, domNode) {
  if (isPrimitive(newVnode) || isPrimitive(oldVnode)) {
    if (isPrimitive(newVnode) && isPrimitive(oldVnode)) {
      domNode.textContent = newVnode;
      return domNode;
    } else {
      // old: "hi", new: <div/>
      // or
      // old: <div/>, new: "hi"
      const node = createDOMNode(newVnode);
      domNode.replaceWith(node);
      return node;
    }
  }
  if (oldVnode.type !== newVnode.type) {
    const node = createDOMNode(newVnode);
    domNode.replaceWith(node);
    return node;
  }

  // Should we diff state here somehow for class components?
  if (typeof oldVnode.type === "function") {
    if (oldVnode.type.prototype instanceof Component) {
      const instance = domNode._instance;
      instance.props = newVnode.props;
      const rendered = instance.render();
      diff(instance._vnode, rendered, domNode);
      instance._vnode = rendered;
      return domNode;
    }
  }

  // Diff props
  const newProps = Object.keys(newVnode.props);
  const oldProps = Object.keys(oldVnode.props);
  const newPropsSet = new Set(newProps);
  const oldPropsSet = new Set(oldProps);
  const newOnly = newProps.filter((key) => !oldPropsSet.has(key));
  const oldOnly = oldProps.filter((key) => !newPropsSet.has(key));
  const both = newProps.filter((key) => oldPropsSet.has(key));
  for (const key of oldOnly) {
    // do we need data about which props are attributes and which
    // props are node properties?
    removeProp(domNode, key, oldVnode.props[key]);
  }
  for (const key of newOnly) {
    setProp(domNode, key, newVnode.props[key], oldVnode.props[key]);
  }
  for (const key of both) {
    if (oldVnode.props[key] !== newVnode.props[key]) {
      setProp(domNode, key, newVnode.props[key], oldVnode.props[key]);
    }
  }

  for (let i = oldVnode.props.children.length - 1; i >= 0; i--) {
    const newChild = newVnode.props.children[i];
    const oldNode = domNode.childNodes[i];
    if (newChild == null) {
      domNode.removeChild(oldNode);
    }
  }
  for (let i = 0; i < newVnode.props.children.length; i++) {
    const newChild = newVnode.props.children[i];
    const oldChild = oldVnode.props.children[i];
    const oldNode = domNode.childNodes[i];
    if (oldChild == null) {
      domNode.appendChild(createDOMNode(newChild));
    } else {
      diff(oldChild, newChild, oldNode);
    }
  }
  return domNode;
}

const containerMap = new WeakMap();

/**
 * Renders a virtual DOM tree into a container.
 *
 * @param {object} vnode - Virtual DOM node
 * @param {HTMLElement} container - DOM container to render into
 */
export function render(vnode, container) {
  const expanded = expand(vnode);
  const isFirstRender = !containerMap.has(container);

  if (isFirstRender) {
    container.innerHTML = "";
    const domNode = createDOMNode(expanded);
    container.appendChild(domNode);
    containerMap.set(container, { vnode: expanded, domNode });
  } else {
    const { vnode: oldVnode, domNode } = containerMap.get(container);
    const newDomNode = diff(oldVnode, expanded, domNode);
    containerMap.set(container, { vnode: expanded, domNode: newDomNode });
  }
}
