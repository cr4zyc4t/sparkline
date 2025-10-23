import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import "./App.css";
import MiniSparkline from "./Sparkline";
import MiniSparkline2 from "./Sparkline2";

const data = [
  null,
  11,
  12,
  13,
  14,
  15,
  null,
  null,
  15,
  17,
  18,
  19,
  20,
  0,
  1,
  2,
  3,
  4,
  20.1,
  20.1,
  5,
  6,
  7,
  8,
  25,
  9,
  10,
  20.1,
  20.1,
  20.1,
  10,
];

function App() {
  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <MiniSparkline
        height={100}
        width={400}
        data={data}
        minY={0}
        maxY={20}
        stroke="#2563eb"
        background="#f9fafb"
        strokeWidth={5}
        padding={0}
      />
      <div style={{ height: 10, width: 100 }}></div>
      <MiniSparkline2
        height={100}
        width={400}
        data={data}
        minY={0}
        maxY={20}
        stroke="#2563eb"
        background="#f9fafb"
        strokeWidth={5}
        padding={0}
      />
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  );
}

export default App;
