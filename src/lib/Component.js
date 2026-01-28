export class Component {
  constructor(props) {
    this.props = props;
  }

  setState(newStateOrFn) {
    if (typeof newStateOrFn === "function") {
      this.state = newStateOrFn(this.state);
    } else {
      Object.assign(this.state, newStateOrFn);
    }
    // _rerender is set by createDOMNode in render.js
    this._rerender();
  }
}
