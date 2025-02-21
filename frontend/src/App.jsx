import { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import Phonebook from "./pages/Phonebook";
import "./App.css";
import Phonebook2 from "./pages/Phonebook2";
import Test from "./Test";


function Home() {
  return <h2>Home Page</h2>;
}

function About() {
  return <h2>About Page</h2>;
}

function App() {
  const [count, setCount] = useState(0);

  return (
    <Router>
        <div>
          <a href="https://vite.dev" target="_blank">
            <img src={viteLogo} className="logo" alt="Vite logo" />
          </a>
          <a href="https://react.dev" target="_blank">
            <img src={reactLogo} className="logo react" alt="React logo" />
          </a>
        </div>
        <h1>Vite + React</h1>
        <nav>
          <Link to="/">Home</Link> |
          <Link to="/about">About</Link> |
          <Link to="/phonebook2">phonebook2</Link> |
          <Link to="/phonebook">Phonebook</Link>  |
          <Link to="/test">Test</Link> |
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/phonebook" element={<Phonebook />}/>
          <Route path="/phonebook2" element={<Phonebook2 />}/>
          <Route path="/test" element={<Test />}/>
        </Routes>
        
      </Router>
  );
}

export default App;
