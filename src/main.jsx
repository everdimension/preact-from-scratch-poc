import { render, Component } from "./lib";

// Test diffing with a counter that re-renders every second
let count = 0;

class StatefulComponent extends Component {
  state = { open: false };

  render() {
    return (
      <div>
        <button
          onClick={() => this.setState((state) => ({ open: !state.open }))}
        >
          {this.state.open ? "Show" : "Hide"} details
        </button>
        {this.state.open ? <p>Summary Content</p> : null}
      </div>
    );
  }
}

function App() {
  return (
    <div
      style={{
        display: "flex",
        gap: "12px",
        flexWrap: "wrap",
      }}
    >
      <article style={{ border: "1px solid", padding: "20px" }}>
        <h2>Stateful Component</h2>
        <StatefulComponent />
      </article>
      <article style={{ border: "1px solid", padding: "20px" }}>
        <h2>Count: {count}</h2>
        <p style={{ color: count % 2 === 0 ? "blue" : "red" }}>
          This text changes color
        </p>
        <ul>
          {Array.from({ length: count % 5 }, (_, i) => (
            <li>Item {i}</li>
          ))}
        </ul>
      </article>
    </div>
  );
}

setInterval(() => {
  count++;
  console.log({ count });
  render(<App />, document.getElementById("app"));
}, 1000);

render(<App />, document.getElementById("app"));
