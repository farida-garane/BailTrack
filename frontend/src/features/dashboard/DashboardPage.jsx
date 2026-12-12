import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../api/client.js";
import { useDashboard } from "./useDashboard.js";
import "./DashboardPage.css";

function CarteKPI({ titre, valeur, detail, accent }) {
  return (
    <div className={`kpi kpi--${accent}`}>
      <span className="kpi__titre">{titre}</span>
      <strong className="kpi__valeur">{valeur}</strong>
      <span className="kpi__detail">{detail}</span>
    </div>
  );
}

function BarreRecherche() {
  const [terme, setTerme] = useState("");
  const [ouvert, setOuvert] = useState(false);

  const { data } = useQuery({
    queryKey: ["logements-recherche"],
    queryFn: async () => {
      const res = await api.get("/logements/");
      return res.results ?? res;
    },
    enabled: ouvert || terme.length > 0,
  });

  const resultats = useMemo(() => {
    const q = terme.trim().toLowerCase();
    const liste = Array.isArray(data) ? data : [];
    if (!q) return [];
    return liste
      .filter(
        (l) =>
          l.reference?.toLowerCase().includes(q) ||
          l.adresse?.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [data, terme]);

  return (
    <div className="recherche">
      <svg className="recherche__icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        className="recherche__champ"
        type="search"
        placeholder="Rechercher un logement…"
        value={terme}
        onChange={(e) => {
          setTerme(e.target.value);
          setOuvert(true);
        }}
        onFocus={() => setOuvert(true)}
        onBlur={() => setTimeout(() => setOuvert(false), 150)}
      />
      {ouvert && terme.trim().length > 0 && (
        <div className="recherche__resultats">
          {resultats.length === 0 ? (
            <p className="recherche__vide">Aucun résultat</p>
          ) : (
            resultats.map((l) => (
              <div key={l.id} className="recherche__item">
                <strong>{l.reference}</strong>
                <span>{l.adresse || "Adresse non précisée"}</span>
                <em>{l.statut === "occupe" ? "Occupé" : "Libre"}</em>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading, isError } = useDashboard();

  if (isLoading) {
    return <div className="dashboard__message">Chargement…</div>;
  }

  if (isError || !data) {
    return <div className="dashboard__message dashboard__message--erreur">
      Impossible de charger les statistiques.
    </div>;
  }

  const { logements, loyers_recus_ce_mois, loyers_en_retard } = data;
  const tauxOccupation =
    logements.total > 0
      ? Math.round((logements.occupes / logements.total) * 100)
      : 0;

  return (
    <div className="dashboard">
      <div className="dashboard__barre-haut">
        <BarreRecherche />
      </div>

      <div className="dashboard__en-tete">
        <h1 className="dashboard__titre">Tableau de bord</h1>
      </div>

      <section className="dashboard__section">
        <h2 className="dashboard__section-titre">Aperçu du mois</h2>
        <div className="dashboard__grille">
          <CarteKPI
            titre="Loyers reçus"
            valeur={`${loyers_recus_ce_mois.toLocaleString("fr-FR")} FCFA`}
            detail="total encaissé"
            accent="recus"
          />
          <CarteKPI
            titre="En retard"
            valeur={`${loyers_en_retard.toLocaleString("fr-FR")} FCFA`}
            detail="montant dû"
            accent="retard"
          />
          <CarteKPI
            titre="Logements occupés"
            valeur={`${logements.occupes} sur ${logements.total}`}
            detail={`${tauxOccupation} % d'occupation`}
            accent="occupe"
          />
          <CarteKPI
            titre="Logements libres"
            valeur={logements.libres}
            detail="disponibles à louer"
            accent="libre"
          />
        </div>
      </section>
    </div>
  );
}
