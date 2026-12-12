import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AccueilPage from "./features/accueil/AccueilPage.jsx";
import ContratsPage from "./features/contrats/ContratsPage.jsx";
import DashboardPage from "./features/dashboard/DashboardPage.jsx";
import InscriptionPage from "./features/auth/InscriptionPage.jsx";
import LocatairesPage from "./features/locataires/LocatairesPage.jsx";
import LogementsPage from "./features/logements/LogementsPage.jsx";
import LoginPage from "./features/auth/LoginPage.jsx";
import PaiementsPage from "./features/paiements/PaiementsPage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AccueilPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/inscription" element={<InscriptionPage />} />

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/logements" element={<LogementsPage />} />
          <Route path="/locataires" element={<LocatairesPage />} />
          <Route path="/contrats" element={<ContratsPage />} />
          <Route path="/paiements" element={<PaiementsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
