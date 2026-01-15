import { render } from "./lib";

// Test diffing with a counter that re-renders every second
let count = 0;

function App() {
  return (
    <div>
      <h1>Count: {count}?...</h1>
      <p style={{ color: count % 2 === 0 ? "blue" : "red" }}>
        This text changes color
      </p>
      <ul>
        {Array.from({ length: count % 5 }, (_, i) => (
          <li>Item {i}</li>
        ))}
      </ul>
    </div>
  );
}

setInterval(() => {
  count++;
  console.log({ count });
  render(<App />, document.getElementById("app"));
}, 1000);

render(<App />, document.getElementById("app"));
