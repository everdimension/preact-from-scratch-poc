import { Fragment } from './createElement.js';

/**
 * Creates a real DOM node from a virtual DOM node.
 *
 * @param {object|string|number} vnode - Virtual DOM node or primitive
 * @returns {Node} Real DOM node
 */
function createDOMNode(vnode) {
  // Handle primitives (strings, numbers) - create text nodes
  if (typeof vnode === 'string' || typeof vnode === 'number') {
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

  // Handle function components
  if (typeof type === 'function') {
    const componentVNode = type(props);
    return createDOMNode(componentVNode);
  }

  // Handle regular DOM elements
  const element = document.createElement(type);

  // Set properties/attributes
  for (const [key, value] of Object.entries(props)) {
    if (key === 'children') {
      continue; // Handle children separately
    }

    if (key.startsWith('on') && typeof value === 'function') {
      // Event handlers: onClick -> click
      const eventName = key.slice(2).toLowerCase();
      element.addEventListener(eventName, value);
    } else if (key === 'className') {
      element.setAttribute('class', value);
    } else if (key === 'style' && typeof value === 'object') {
      Object.assign(element.style, value);
    } else if (value !== false && value != null) {
      element.setAttribute(key, value);
    }
  }

  // Recursively create and append children
  for (const child of props.children) {
    element.appendChild(createDOMNode(child));
  }

  return element;
}

/**
 * Renders a virtual DOM tree into a container.
 *
 * @param {object} vnode - Virtual DOM node
 * @param {HTMLElement} container - DOM container to render into
 */
export function render(vnode, container) {
  // For now, just clear and re-render (no diffing yet)
  container.innerHTML = '';
  container.appendChild(createDOMNode(vnode));
}
