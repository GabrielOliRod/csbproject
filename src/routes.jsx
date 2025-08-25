import { BrowserRouter, Route, Routes } from "react-router-dom";
import Tarefas from "./pages/TarefasPage";
import TalentPoolPage from "./pages/TalentPoolPage";

//Página de Rotas
function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
          <Route index element={<Tarefas />} />
          <Route path="/TalentPoolPage" element={<TalentPoolPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;