import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth.js";
import Logo from "./Logo.jsx";
import "./Layout.css";

const ICONES = {
  dashboard: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  logements: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M10 21v-6h4v6" />
    </svg>
  ),
  locataires: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </svg>
  ),
  contrats: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M9 13h6M9 17h4" />
    </svg>
  ),
  paiements: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  ),
  retards: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 3" />
    </svg>
  ),
};

const LIENS = [
  { to: "/dashboard", label: "Tableau de bord", icone: "dashboard" },
  { to: "/logements", label: "Logements", icone: "logements" },
  { to: "/locataires", label: "Locataires", icone: "locataires" },
  { to: "/contrats", label: "Contrats", icone: "contrats" },
  { to: "/paiements", label: "Paiements", icone: "paiements" },
  { to: "/retards", label: "Retards", icone: "retards" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initiales = (user?.nom || "?")
    .split(" ")
    .map((m) => m[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="layout">
      <aside className="layout__sidebar">
        <Link to="/dashboard" className="layout__marque">
          <Logo taille={32} variante="clair" />
          <span className="layout__nom">BailTrack</span>
        </Link>

        <nav className="layout__nav">
          {LIENS.map((lien) => (
            <NavLink
              key={lien.to}
              to={lien.to}
              className={({ isActive }) =>
                `layout__lien ${isActive ? "layout__lien--actif" : ""}`
              }
            >
              <span className="layout__lien-icone">{ICONES[lien.icone]}</span>
              <span className="layout__lien-label">{lien.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="layout__contenu">
        <main className="layout__main">
          <div className="layout__topbar">
            <div className="layout__profil" title={user?.email || ""}>
              <span className="layout__profil-nom">{user?.nom}</span>
              <div className="layout__avatar">{initiales}</div>
              <button
                className="layout__logout"
                onClick={handleLogout}
                title="Déconnexion"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <path d="m16 17 5-5-5-5M21 12H9" />
                </svg>
              </button>
            </div>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
