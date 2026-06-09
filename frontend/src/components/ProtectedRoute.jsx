import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
    // Controllo se esiste il token
    const token = localStorage.getItem("token");

    //Se non c'è il token, l'utente non è loggato rimanda al login
    if (!token) {
        return <Navigate to="/login" />;
    }

    //Se c'è il token
    return children;
}

export default ProtectedRoute;