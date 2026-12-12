import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth.js";
import Logo from "../../components/Logo.jsx";
import "./auth.css";
import "./LoginPage.css";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifiant, setIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      await login(identifiant, motDePasse);
      navigate("/", { replace: true });
    } catch {
      setErreur("Email/téléphone ou mot de passe incorrect.");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="auth-page auth-page--login">
      <div className="auth-card">
        <div className="auth-logo">
          <Logo taille={72} />
        </div>
        <h1>BailTrack</h1>
        <p className="auth-lien">Connexion propriétaire</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {erreur && <div className="auth-erreur">{erreur}</div>}

          <div className="auth-champ">
            <label htmlFor="identifiant">Email ou téléphone</label>
            <input
              id="identifiant"
              type="text"
              value={identifiant}
              onChange={(e) => setIdentifiant(e.target.value)}
              placeholder=""
              required
              autoComplete="username"
            />
          </div>

          <div className="auth-champ">
            <label htmlFor="mot-de-passe">Mot de passe</label>
            <input
              id="mot-de-passe"
              type="password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button type="submit" disabled={chargement}>
            {chargement ? "Connexion…" : "Se connecter"}
          </button>
        </form>

        <p className="auth-lien">
          Pas encore de compte ? <Link to="/inscription">S'inscrire</Link>
        </p>
      </div>
    </div>
  );
}
