import { BrowserRouter, Routes, Route } from "react-router-dom";
//import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import PortfolioPage from "./pages/PortfolioPage";
import UploadPage from "./pages/UploadPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AiInsightsPage from "./pages/AiInsightsPage";
import ProtectedRoute from "./components/ProtectedRoute"; 

function App() {
  return (
    <BrowserRouter>
      
      <Routes>
        
        {/*è pubblica: tutti possono vederla */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/*sono PROTETTE:solo con token */}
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

        <Route 
          path="/ai-insights" 
          element={ <ProtectedRoute> <AiInsightsPage /> </ProtectedRoute> } 
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;