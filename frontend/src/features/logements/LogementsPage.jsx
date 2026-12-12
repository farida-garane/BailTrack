import { useMemo, useState } from "react";
import {
  useCreerLogement,
  useLogements,
  useModifierLogement,
  useSupprimerLogement,
} from "./useLogements.js";
import "./LogementsPage.css";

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

function ModaleFormulaire({ logement, onFermer }) {
  const estEdition = Boolean(logement);
  const [reference, setReference] = useState(logement?.reference || "");
  const [adresse, setAdresse] = useState(logement?.adresse || "");
  const [loyerMensuel, setLoyerMensuel] = useState(
    logement?.loyer_mensuel !== undefined ? String(logement.loyer_mensuel) : ""
  );
  const [erreur, setErreur] = useState("");

  const creerMutation = useCreerLogement();
  const modifierMutation = useModifierLogement();
  const enCours = creerMutation.isPending || modifierMutation.isPending;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    const payload = {
      reference: reference.trim(),
      adresse: adresse.trim(),
      loyer_mensuel: Number(loyerMensuel),
    };
    try {
      if (estEdition) {
        await modifierMutation.mutateAsync({ id: logement.id, donnees: payload });
      } else {
        await creerMutation.mutateAsync(payload);
      }
      onFermer();
    } catch (err) {
      setErreur(extraireErreurApi(err));
    }
  };

  return (
    <div className="logements-modale__fond" onClick={onFermer}>
      <div
        className="logements-modale"
        role="dialog"
        aria-modal="true"
        aria-labelledby="logement-modale-titre"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="logements-modale__en-tete">
          <h2 id="logement-modale-titre">
            {estEdition ? "Modifier le logement" : "Nouveau logement"}
          </h2>
          <button
            type="button"
            className="logements-modale__fermer"
            onClick={onFermer}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <form className="logements-form" onSubmit={handleSubmit}>
          {erreur && <div className="alerte-erreur">{erreur}</div>}

          <div className="logements-form__champ">
            <label htmlFor="logement-reference">Référence</label>
            <input
              id="logement-reference"
              type="text"
              maxLength={100}
              required
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </div>

          <div className="logements-form__champ">
            <label htmlFor="logement-adresse">Adresse ou quartier</label>
            <input
              id="logement-adresse"
              type="text"
              maxLength={255}
              value={adresse}
              onChange={(e) => setAdresse(e.target.value)}
            />
          </div>

          <div className="logements-form__champ">
            <label htmlFor="logement-loyer">Loyer mensuel (FCFA)</label>
            <input
              id="logement-loyer"
              type="number"
              min="0"
              step="1"
              required
              value={loyerMensuel}
              onChange={(e) => setLoyerMensuel(e.target.value)}
            />
          </div>

          <div className="logements-modale__actions">
            <button
              type="button"
              className="btn btn--secondaire"
              onClick={onFermer}
              disabled={enCours}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn--primaire" disabled={enCours}>
              {enCours ? "Enregistrement…" : estEdition ? "Enregistrer" : "Créer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ModaleSuppression({ logement, onFermer }) {
  const [erreur, setErreur] = useState("");
  const supprimerMutation = useSupprimerLogement();

  const handleConfirmer = async () => {
    setErreur("");
    try {
      await supprimerMutation.mutateAsync(logement.id);
      onFermer();
    } catch (err) {
      setErreur(extraireErreurApi(err));
    }
  };

  return (
    <div className="logements-modale__fond" onClick={onFermer}>
      <div
        className="logements-modale"
        role="dialog"
        aria-modal="true"
        aria-labelledby="logement-suppr-titre"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="logements-modale__en-tete">
          <h2 id="logement-suppr-titre">Supprimer le logement</h2>
          <button
            type="button"
            className="logements-modale__fermer"
            onClick={onFermer}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <p className="logements-suppr__texte">
          Supprimer le logement <strong>{logement.reference}</strong> ?
        </p>

        {erreur && <div className="alerte-erreur">{erreur}</div>}

        <div className="logements-modale__actions">
          <button
            type="button"
            className="btn btn--secondaire"
            onClick={onFermer}
            disabled={supprimerMutation.isPending}
          >
            Annuler
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={handleConfirmer}
            disabled={supprimerMutation.isPending}
          >
            {supprimerMutation.isPending ? "Suppression…" : "Supprimer"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LogementsPage() {
  const [page, setPage] = useState(1);
  const [recherche, setRecherche] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("tous");
  const [modaleForm, setModaleForm] = useState(null);
  const [logementASupprimer, setLogementASupprimer] = useState(null);

  const { data, isLoading, isError } = useLogements(page);

  const logements = useMemo(() => {
    const liste = data?.results ?? (Array.isArray(data) ? data : []);
    const q = recherche.trim().toLowerCase();
    return liste.filter((l) => {
      if (filtreStatut !== "tous" && l.statut !== filtreStatut) return false;
      if (!q) return true;
      return (
        l.reference?.toLowerCase().includes(q) ||
        l.adresse?.toLowerCase().includes(q)
      );
    });
  }, [data, recherche, filtreStatut]);

  const total = data?.count ?? logements.length;
  const aPrecedent = Boolean(data?.previous);
  const aSuivant = Boolean(data?.next);

  if (isLoading) {
    return <div className="logements__message">Chargement…</div>;
  }

  if (isError) {
    return (
      <div className="logements__message logements__message--erreur">
        Impossible de charger les logements.
      </div>
    );
  }

  return (
    <div className="logements">
      <div className="logements__barre-haut">
        <div className="logements-recherche">
          <svg
            className="logements-recherche__icone"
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
            className="logements-recherche__champ"
            placeholder="Rechercher un logement…"
            aria-label="Rechercher un logement"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>
      </div>

      <div className="logements__en-tete">
        <h1 className="logements__titre">Logements</h1>
        <div className="logements__en-tete-actions">
          <div className="logements__filtres" role="group" aria-label="Filtrer par statut">
            {[
              { id: "tous", label: "Tous" },
              { id: "libre", label: "Libres" },
              { id: "occupe", label: "Occupés" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`logements__filtre ${
                  filtreStatut === f.id ? "logements__filtre--actif" : ""
                }`}
                onClick={() => setFiltreStatut(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="logements__btn-ajout"
            onClick={() => setModaleForm({ logement: null })}
          >
            + Nouveau logement
          </button>
        </div>
      </div>

      {logements.length === 0 ? (
        <div className="logements__vide">
          {recherche.trim() || filtreStatut !== "tous"
            ? "Aucun logement ne correspond aux critères."
            : "Aucun logement enregistré."}
        </div>
      ) : (
        <div className="logements__tableau-conteneur">
          <table className="logements__tableau">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Adresse</th>
                <th>Loyer mensuel</th>
                <th>Statut</th>
                <th className="logements__col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {logements.map((logement) => (
                <tr key={logement.id}>
                  <td className="logements__reference">{logement.reference}</td>
                  <td>{logement.adresse || "—"}</td>
                  <td className="logements__loyer">
                    {formaterMontant(logement.loyer_mensuel)}
                  </td>
                  <td>
                    <span
                      className={`logements__statut ${
                        logement.statut === "occupe"
                          ? "logements__statut--occupe"
                          : "logements__statut--libre"
                      }`}
                    >
                      {logement.statut === "occupe" ? "Occupé" : "Libre"}
                    </span>
                  </td>
                  <td className="logements__actions">
                    <button
                      type="button"
                      className="logements__action"
                      onClick={() => setModaleForm({ logement })}
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      className="logements__action logements__action--danger"
                      onClick={() => setLogementASupprimer(logement)}
                      disabled={logement.statut === "occupe"}
                      title={
                        logement.statut === "occupe"
                          ? "Impossible de supprimer un logement occupé"
                          : "Supprimer"
                      }
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(aPrecedent || aSuivant) && (
        <div className="logements__pagination">
          <button
            type="button"
            className="btn btn--secondaire btn--petit"
            disabled={!aPrecedent}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Précédent
          </button>
          <span className="logements__pagination-info">
            Page {page} · {total} logement{total > 1 ? "s" : ""}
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

      {modaleForm && (
        <ModaleFormulaire
          logement={modaleForm.logement}
          onFermer={() => setModaleForm(null)}
        />
      )}

      {logementASupprimer && (
        <ModaleSuppression
          logement={logementASupprimer}
          onFermer={() => setLogementASupprimer(null)}
        />
      )}
    </div>
  );
}
