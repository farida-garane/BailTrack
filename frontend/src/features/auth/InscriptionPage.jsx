import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth.js";
import Logo from "../../components/Logo.jsx";
import "./auth.css";
import "./InscriptionPage.css";

export default function InscriptionPage() {
  const { inscription, login } = useAuth();
  const navigate = useNavigate();

  const [formulaire, setFormulaire] = useState({
    nom: "",
    email: "",
    telephone: "",
    password: "",
    password_confirm: "",
  });
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  const handleChange = (e) => {
    setFormulaire({ ...formulaire, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErreur("");

    if (formulaire.password !== formulaire.password_confirm) {
      setErreur("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setChargement(true);
    try {
      await inscription(formulaire);
      await login(formulaire.email, formulaire.password);
      navigate("/", { replace: true });
    } catch (err) {
      const detail = err?.data?.detail || err?.data?.email?.[0] || err?.data?.password?.[0];
      setErreur(detail || "Inscription impossible. Vérifiez les informations.");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="auth-page auth-page--inscription">
      <div className="auth-card">
        <div className="auth-logo">
          <Logo taille={72} />
        </div>
        <h1>BailTrack</h1>
        <p className="auth-lien">Créer votre compte propriétaire</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {erreur && <div className="auth-erreur">{erreur}</div>}

          <div className="auth-champ">
            <label htmlFor="nom">Nom complet</label>
            <input
              id="nom"
              name="nom"
              type="text"
              value={formulaire.nom}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-champ">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formulaire.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-champ">
            <label htmlFor="telephone">Téléphone</label>
            <input
              id="telephone"
              name="telephone"
              type="tel"
              value={formulaire.telephone}
              onChange={handleChange}
              placeholder=""
            />
          </div>

          <div className="auth-champ">
            <label htmlFor="password"></label>
            <input
              id="password"
              name="password"
              type="password"
              value={formulaire.password}
              onChange={handleChange}
              minLength={8}
              required
              autoComplete="new-password"
            />
          </div>

          <div className="auth-champ">
            <label htmlFor="password_confirm">Confirmer le mot de passe</label>
            <input
              id="password_confirm"
              name="password_confirm"
              type="password"
              value={formulaire.password_confirm}
              onChange={handleChange}
              required
              autoComplete="new-password"
            />
          </div>

          <button type="submit" disabled={chargement}>
            {chargement ? "Création…" : "Créer mon compte"}
          </button>
        </form>

        <p className="auth-lien">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
