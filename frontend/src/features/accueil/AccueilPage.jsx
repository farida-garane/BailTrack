import { Link } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import "./AccueilPage.css";

const FONCTIONNALITES = [
  {
    id: "logements",
    titre: "Logements",
    texte: "Fiches de vos biens : adresse, loyer mensuel, statut libre ou occupé.",
    detail: "Vue d'ensemble",
    icone: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
        <path d="M10 21v-6h4v6" />
      </svg>
    ),
  },
  {
    id: "locataires",
    titre: "Locataires",
    texte: "Nom, téléphone, et tout l'historique de leurs contrats et paiements.",
    detail: "Fiche complète",
    icone: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
      </svg>
    ),
  },
  {
    id: "contrats",
    titre: "Contrats",
    texte: "Locataire + logement + loyer + délai de retard. À la fin, le logement redevient libre.",
    detail: "Cycle de location",
    icone: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M9 13h6M9 17h4" />
      </svg>
    ),
  },
  {
    id: "paiements",
    titre: "Paiements",
    texte: "Chaque règlement enregistré, avec reçu PDF à remettre au locataire.",
    detail: "Reçus automatiques",
    icone: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="2" y="6" width="20" height="12" rx="2" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
    ),
  },
  {
    id: "rappels",
    titre: "Rappels automatiques",
    texte: "Le locataire est relancé automatiquement quand un loyer approche de son échéance ou est en retard.",
    detail: "Plus d'oublis de paiement",
    icone: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.7 21a2 2 0 0 1-3.4 0" />
      </svg>
    ),
  },
  {
    id: "retards",
    titre: "Retards",
    texte: "Calculés automatiquement selon le délai de chaque contrat, mois par mois.",
    detail: "Zéro vérification manuelle",
    icone: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 3" />
      </svg>
    ),
  },
];

export default function AccueilPage() {
  return (
    <div className="accueil">
      {/* ---------- Navigation ---------- */}
      <header className="accueil__nav">
        <div className="accueil__nav-interieur">
          <Link to="/" className="accueil__marque">
            <Logo taille={32} />
            <span className="accueil__nom">BailTrack</span>
          </Link>
          <nav className="accueil__liens">
            {FONCTIONNALITES.map((f) => (
              <a key={f.id} href={`#${f.id}`} className="accueil__nav-lien">
                {f.titre}
              </a>
            ))}
          </nav>
          <div className="accueil__nav-actions">
            <Link to="/login" className="accueil__nav-connexion">
              Connexion
            </Link>
            <Link to="/inscription" className="accueil__nav-bouton">
              S'inscrire
            </Link>
          </div>
        </div>
      </header>

      {/* ---------- Hero bleu (remplace la photo) ---------- */}
      <section className="accueil__hero">
        <div className="accueil__hero-contenu">
          <p className="accueil__eyebrow">POUR LES PROPRIÉTAIRES</p>
          <h1 className="accueil__titre">
            Gérez tous vos loyers
            <br />
            depuis un seul endroit
          </h1>
          <p className="accueil__sous-titre">
            Logements, locataires, contrats, paiements et retards :
            BailTrack centralise votre gestion locative.
          </p>

          {/* Barre de recherche façon site immo */}
          <div className="accueil__recherche">
            <div className="accueil__recherche-barre">
              <span className="accueil__recherche-champ">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                Gérez vos loyers simplement
              </span>
              <Link to="/inscription" className="accueil__recherche-bouton">
                Commencer
              </Link>
            </div>
          </div>

          <div className="accueil__actions">
            <Link to="/inscription" className="accueil__cta">
              Commencer 
            </Link>
            <Link to="/login" className="accueil__cta-secondaire">
              Se connecter
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Grille de cartes (façon annonces) ---------- */}
      <section id="fonctionnalites" className="accueil__annonces">
        <div className="accueil__annonces-interieur">
          <h2 className="accueil__section-titre">Tout ce qu'il vous faut</h2>
          <div className="accueil__grille">
            {FONCTIONNALITES.map((f) => (
              <article key={f.id} id={f.id} className="accueil__carte">
                <div className="accueil__carte-visuel">{f.icone}</div>
                <div className="accueil__carte-corps">
                  <h3 className="accueil__carte-titre">{f.titre}</h3>
                  <p className="accueil__carte-texte">{f.texte}</p>
                  <span className="accueil__carte-detail">{f.detail}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="accueil__footer">
        <div className="accueil__footer-interieur">
          <p className="accueil__footer-copy">© 2026 BailTrack</p>
          <a
            className="accueil__store-badge"
            href="#"
            aria-label="Disponible bientôt sur Google Play"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M3.6 2.3 13.7 12 3.6 21.7c-.4-.2-.6-.6-.6-1.1V3.4c0-.5.2-.9.6-1.1zm11.6 9.1L5.5 1.7l11.2 6.4-1.5 3zm1.5 1.3 3.1-1.8c.9-.5.9-1.5 0-2l-3.1-1.8-2.2 2.6 2.2 3zm-1.5 1.3-1.5 3 11.2-6.7-11.2-6.4 1.5 3z" />
            </svg>
            <span>
              <small>Present sur</small>
              <strong>Google Play</strong>
            </span>
          </a>
        </div>
      </footer>
    </div>
  );
}
