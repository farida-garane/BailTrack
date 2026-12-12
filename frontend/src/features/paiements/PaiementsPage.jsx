import { useMemo, useState } from "react";
import {
  LABELS_MOYENS,
  MOYENS_PAIEMENT,
  telechargerRecuPdf,
  useContratsPourPaiement,
  useCreerPaiement,
  usePaiements,
} from "./usePaiements.js";
import "./PaiementsPage.css";

function formaterDate(valeur) {
  if (!valeur) return "—";
  return new Date(valeur).toLocaleDateString("fr-FR");
}

function formaterMontant(valeur) {
  return `${Number(valeur || 0).toLocaleString("fr-FR")} FCFA`;
}

function extraireErreurApi(erreur) {
  const data = erreur?.data;
  if (!data) return erreur?.message || "Une erreur est survenue.";
  if (typeof data.detail === "string") return data.detail;
  if (Array.isArray(data)) return data.join(" ");
  const messages = Object.entries(data).flatMap(([champ, val]) => {
    const texte = Array.isArray(val) ? val.join(" ") : String(val);
    return `${champ} : ${texte}`;
  });
  return messages.join(" | ") || "Une erreur est survenue.";
}

function ModalePaiement({ onFermer }) {
  const { data: contrats = [], isLoading: chargementContrats } =
    useContratsPourPaiement(true);

  const contratsActifs = useMemo(
    () => contrats.filter((c) => c.est_actif),
    [contrats]
  );

  const [contratId, setContratId] = useState("");
  const [montant, setMontant] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [moyenPaiement, setMoyenPaiement] = useState("orange_money");
  const [erreur, setErreur] = useState("");

  const creerMutation = useCreerPaiement();

  const handleChoixContrat = (nouvelId) => {
    setContratId(nouvelId);
    const choisi = contratsActifs.find((c) => String(c.id) === nouvelId);
    if (choisi) {
      setMontant(String(choisi.loyer_mensuel));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    try {
      await creerMutation.mutateAsync({
        contrat: Number(contratId),
        montant: Number(montant),
        date,
        moyen_paiement: moyenPaiement,
      });
      onFermer();
    } catch (err) {
      setErreur(extraireErreurApi(err));
    }
  };

  return (
    <div className="paiements-modale__fond" onClick={onFermer}>
      <div
        className="paiements-modale"
        role="dialog"
        aria-modal="true"
        aria-labelledby="paiement-modale-titre"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="paiements-modale__en-tete">
          <h2 id="paiement-modale-titre">Nouveau paiement</h2>
          <button
            type="button"
            className="paiements-modale__fermer"
            onClick={onFermer}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <form className="paiements-form" onSubmit={handleSubmit}>
          {erreur && <div className="alerte-erreur">{erreur}</div>}

          <div className="paiements-form__champ">
            <label htmlFor="paiement-contrat">Contrat actif</label>
            <select
              id="paiement-contrat"
              required
              value={contratId}
              onChange={(e) => handleChoixContrat(e.target.value)}
              disabled={chargementContrats}
            >
              <option value="">
                {chargementContrats
                  ? "Chargement…"
                  : contratsActifs.length === 0
                  ? "Aucun contrat actif disponible"
                  : "Sélectionner un contrat"}
              </option>
              {contratsActifs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.locataire_nom} — {c.logement_reference} (
                  {formaterMontant(c.loyer_mensuel)})
                </option>
              ))}
            </select>
          </div>

          <div className="paiements-form__grille">
            <div className="paiements-form__champ">
              <label htmlFor="paiement-montant">Montant (FCFA)</label>
              <input
                id="paiement-montant"
                type="number"
                min="1"
                step="1"
                required
                value={montant}
                onChange={(e) => setMontant(e.target.value)}
              />
            </div>

            <div className="paiements-form__champ">
              <label htmlFor="paiement-date">Date</label>
              <input
                id="paiement-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="paiements-form__champ">
            <label htmlFor="paiement-moyen">Moyen de paiement</label>
            <select
              id="paiement-moyen"
              required
              value={moyenPaiement}
              onChange={(e) => setMoyenPaiement(e.target.value)}
            >
              {MOYENS_PAIEMENT.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="paiements-modale__actions">
            <button
              type="button"
              className="btn btn--secondaire"
              onClick={onFermer}
              disabled={creerMutation.isPending}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn--primaire"
              disabled={
                creerMutation.isPending ||
                chargementContrats ||
                contratsActifs.length === 0
              }
            >
              {creerMutation.isPending ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function PaiementsPage() {
  const [page, setPage] = useState(1);
  const [recherche, setRecherche] = useState("");
  const [filtreMoyen, setFiltreMoyen] = useState("tous");
  const [modaleOuverte, setModaleOuverte] = useState(false);
  const [telechargementId, setTelechargementId] = useState(null);
  const [erreurPdf, setErreurPdf] = useState("");

  const { data, isLoading, isError } = usePaiements(page);

  const paiements = useMemo(() => {
    const liste = data?.results ?? (Array.isArray(data) ? data : []);
    const q = recherche.trim().toLowerCase();
    return liste.filter((p) => {
      if (filtreMoyen !== "tous" && p.moyen_paiement !== filtreMoyen) {
        return false;
      }
      if (!q) return true;
      return (
        p.locataire_nom?.toLowerCase().includes(q) ||
        p.logement_reference?.toLowerCase().includes(q)
      );
    });
  }, [data, recherche, filtreMoyen]);

  const total = data?.count ?? paiements.length;
  const aPrecedent = Boolean(data?.previous);
  const aSuivant = Boolean(data?.next);

  const handleTelechargerRecu = async (paiementId) => {
    setErreurPdf("");
    setTelechargementId(paiementId);
    try {
      await telechargerRecuPdf(paiementId);
    } catch (err) {
      setErreurPdf(err.message || "Erreur lors du téléchargement du reçu.");
    } finally {
      setTelechargementId(null);
    }
  };

  if (isLoading) {
    return <div className="paiements__message">Chargement…</div>;
  }

  if (isError) {
    return (
      <div className="paiements__message paiements__message--erreur">
        Impossible de charger les paiements.
      </div>
    );
  }

  return (
    <div className="paiements">
      <div className="paiements__barre-haut">
        <div className="paiements-recherche">
          <svg
            className="paiements-recherche__icone"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            className="paiements-recherche__champ"
            placeholder="Rechercher un locataire ou un logement…"
            aria-label="Rechercher un paiement"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>
      </div>

      <div className="paiements__en-tete">
        <h1 className="paiements__titre">Paiements</h1>
        <div className="paiements__en-tete-actions">
          <select
            className="paiements__filtre-select"
            aria-label="Filtrer par moyen de paiement"
            value={filtreMoyen}
            onChange={(e) => setFiltreMoyen(e.target.value)}
          >
            <option value="tous">Tous les moyens</option>
            {MOYENS_PAIEMENT.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="paiements__btn-ajout"
            onClick={() => setModaleOuverte(true)}
          >
            + Nouveau paiement
          </button>
        </div>
      </div>

      {erreurPdf && <div className="alerte-erreur">{erreurPdf}</div>}

      {paiements.length === 0 ? (
        <div className="paiements__vide">
          {recherche.trim() || filtreMoyen !== "tous"
            ? "Aucun paiement ne correspond aux critères."
            : "Aucun paiement enregistré."}
        </div>
      ) : (
        <div className="paiements__tableau-conteneur">
          <table className="paiements__tableau">
            <thead>
              <tr>
                <th>Date</th>
                <th>Locataire</th>
                <th>Logement</th>
                <th>Moyen</th>
                <th>Montant</th>
                <th className="paiements__col-actions">Reçu</th>
              </tr>
            </thead>
            <tbody>
              {paiements.map((paiement) => (
                <tr key={paiement.id}>
                  <td>{formaterDate(paiement.date)}</td>
                  <td className="paiements__locataire">
                    {paiement.locataire_nom}
                  </td>
                  <td>{paiement.logement_reference}</td>
                  <td>
                    <span className="paiements__moyen">
                      {LABELS_MOYENS[paiement.moyen_paiement] ||
                        paiement.moyen_paiement}
                    </span>
                  </td>
                  <td className="paiements__montant">
                    {formaterMontant(paiement.montant)}
                  </td>
                  <td className="paiements__actions">
                    <button
                      type="button"
                      className="paiements__action"
                      onClick={() => handleTelechargerRecu(paiement.id)}
                      disabled={telechargementId === paiement.id}
                    >
                      {telechargementId === paiement.id
                        ? "Téléchargement…"
                        : "Reçu PDF"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(aPrecedent || aSuivant) && (
        <div className="paiements__pagination">
          <button
            type="button"
            className="btn btn--secondaire btn--petit"
            disabled={!aPrecedent}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Précédent
          </button>
          <span className="paiements__pagination-info">
            Page {page} · {total} paiement{total > 1 ? "s" : ""}
          </span>
          <button
            type="button"
            className="btn btn--secondaire btn--petit"
            disabled={!aSuivant}
            onClick={() => setPage((p) => p + 1)}
          >
            Suivant
          </button>
        </div>
      )}

      {modaleOuverte && (
        <ModalePaiement onFermer={() => setModaleOuverte(false)} />
      )}
    </div>
  );
}
