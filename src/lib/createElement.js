/**
 * Creates a virtual DOM node (vnode).
 * This is what JSX compiles to.
 *
 * <div className="foo">Hello</div>
 * becomes:
 * createElement('div', { className: 'foo' }, 'Hello')
 *
 * @param {string|Function} type - Tag name or component function
 * @param {object} props - Properties/attributes
 * @param  {...any} children - Child elements
 * @returns {object} Virtual DOM node
 */
export function createElement(type, props, ...children) {
  return {
    type,
    props: {
      ...props,
      // Flatten children and filter out nulls/booleans (like React does)
      children: children
        .flat(Infinity)
        .filter((child) => child != null && child !== true && child !== false),
    },
  };
}

/**
 * Fragment allows returning multiple elements without a wrapper.
 * <Fragment><div/><div/></Fragment> or <><div/><div/></>
 */
export const Fragment = Symbol('Fragment');
