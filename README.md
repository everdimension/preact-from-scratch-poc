# preact-from-scratch

A minimal PoC virtual DOM UI library built as a learning exercise.

## Running locally

```
npm install
npm run dev
```

## How it works

JSX compiles to `createElement` calls that produce virtual DOM nodes (plain objects). On first render, the vnode tree is converted to real DOM nodes. On subsequent renders, a `diff` function compares the old and new vnode trees and patches only what changed.

## Features

- `createElement` and Fragment support
- Function components (no hooks) and class components with `setState`
- Reconciliation (diffing) of vnodes, props, and children
- Event handling via `on*` props

## Vdom over signals

With fine-grained reactivity (e.g. Solid), these two components are **not** equivalent:

```jsx
function One(props) {
  const doubleCount = props.count * 2;
  return <div>Count: {doubleCount}</div>;
}
function Two(props) {
  return <div>Count: {props.count * 2}</div>;
}
```

`One` breaks reactivity because the derivation happens outside of a tracked context. With a virtual DOM, both are identical — the entire function re-runs on each render, and the diff determines what to update. No rules about where expressions can live.
