import { Routes, Route } from "react-router-dom";

function App() {
  return (
    <Routes>
      {/* De momento, solo una página de prueba. Iremos añadiendo las demás. */}
      <Route path="/" element={<h1>The Midnight Lounge</h1>} />
    </Routes>
  );
}

export default App;