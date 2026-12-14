import { Route, Routes, Navigate } from "react-router-dom";
import Servicos from "./pages/Servicos.jsx";
import Barbeiros from "./pages/Barbeiros.jsx";
import Horarios from "./pages/Horarios.jsx";
import Confirmar from "./pages/Confirmar.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/servicos" replace/>} />
      <Route path="/servicos" element={<Servicos />} />
      <Route path="/barbeiros" element={<Barbeiros />} />
      <Route path="/horarios" element={<Horarios /> } />
      <Route path="/confirmar" element={<Confirmar /> } />
    </Routes>
  );
}

export default App;
