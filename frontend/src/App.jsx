import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import PortfolioPage from "./pages/PortfolioPage";
import UploadPage from "./pages/UploadPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import LoginPage from "./pages/LoginPage";
import ProtectedRoute from "./components/ProtectedRoute"; // <-- Importiamo il buttafuori

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        
        {/* Questa è pubblica: tutti possono vederla */}
        <Route path="/login" element={<LoginPage />} />

        {/* Queste sono PROTETTE: ci entri solo se hai il token */}
        <Route 
          path="/" 
          element={ <ProtectedRoute> <Dashboard /> </ProtectedRoute> } 
        />
        
        <Route 
          path="/dashboard" 
          element={ <ProtectedRoute> <Dashboard /> </ProtectedRoute> } 
        />
        
        <Route 
          path="/portfolio" 
          element={ <ProtectedRoute> <PortfolioPage /> </ProtectedRoute> } 
        />
        
        <Route 
          path="/upload" 
          element={ <ProtectedRoute> <UploadPage /> </ProtectedRoute> } 
        />
        
        <Route 
          path="/analytics" 
          element={ <ProtectedRoute> <AnalyticsPage /> </ProtectedRoute> } 
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;