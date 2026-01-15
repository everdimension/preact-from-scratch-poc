import { render } from "./lib";
function Greeting({ name }) {
  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>Hello, {name}!</h1>
      <p>This is rendered with our custom library.</p>
    </div>
  );
}

// A component with children
function Card({ title, children }) {
  return (
    <div
      style={{
        border: "1px solid #ccc",
        borderRadius: "8px",
        padding: "16px",
        margin: "16px",
        maxWidth: "400px",
      }}
    >
      <h2 style={{ marginTop: 0 }}>{title}</h2>
      {children}
    </div>
  );
}

function App() {
  return (
    <div>
      <Greeting name="World" />

      <Card title="Features working so far">
        <ul>
          <li>JSX transformation</li>
          <li>Function components</li>
          <li>Props and children</li>
          <li>Style objects</li>
          <li>Event handlers (click the button!)</li>
        </ul>
        <button
          onClick={() => alert("Button clicked!")}
          style={{
            padding: "8px 16px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Click me
        </button>
      </Card>

      <Card title="Next steps">
        <p>Things we still need to implement:</p>
        <ul>
          <li>Diffing / reconciliation</li>
          <li>useState hook</li>
          <li>useEffect hook</li>
          <li>Re-rendering on state change</li>
        </ul>
      </Card>
    </div>
  );
}

render(<App />, document.getElementById("app"));
