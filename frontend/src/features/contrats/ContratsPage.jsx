import { useMemo, useState } from "react";
import {
  useContrats,
  useCreerContrat,
  useModifierContrat,
  useOptionsContrats,
  useSupprimerContrat,
  useTerminerContrat,
} from "./useContrats.js";
import "./ContratsPage.css";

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

function ModaleFormulaire({ contrat, onFermer }) {
  const estEdition = Boolean(contrat);
  const { locataires, logements, isLoading: chargementOptions } =
    useOptionsContrats(!estEdition);

  const logementsLibres = useMemo(
    () => logements.filter((l) => l.statut === "libre"),
    [logements]
  );

  const [locataireId, setLocataireId] = useState(
    contrat?.locataire ? String(contrat.locataire) : ""
  );
  const [logementId, setLogementId] = useState(
    contrat?.logement ? String(contrat.logement) : ""
  );
  const [dateDebut, setDateDebut] = useState(
    contrat?.date_debut || new Date().toISOString().slice(0, 10)
  );
  const [loyerMensuel, setLoyerMensuel] = useState(
    contrat?.loyer_mensuel !== undefined ? String(contrat.loyer_mensuel) : ""
  );
  const [delaiRetard, setDelaiRetard] = useState(
    contrat?.delai_retard_jours !== undefined
      ? String(contrat.delai_retard_jours)
      : "5"
  );
  const [erreur, setErreur] = useState("");

  const creerMutation = useCreerContrat();
  const modifierMutation = useModifierContrat();
  const enCours = creerMutation.isPending || modifierMutation.isPending;

  const handleChoixLogement = (nouvelId) => {
    setLogementId(nouvelId);
    const choisi = logementsLibres.find((l) => String(l.id) === nouvelId);
    if (choisi && !loyerMensuel) {
      setLoyerMensuel(String(choisi.loyer_mensuel));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    try {
      if (estEdition) {
        await modifierMutation.mutateAsync({
          id: contrat.id,
          donnees: {
            date_debut: dateDebut,
            loyer_mensuel: Number(loyerMensuel),
            delai_retard_jours: Number(delaiRetard),
          },
        });
      } else {
        await creerMutation.mutateAsync({
          locataire: Number(locataireId),
          logement: Number(logementId),
          date_debut: dateDebut,
          loyer_mensuel: Number(loyerMensuel),
          delai_retard_jours: Number(delaiRetard),
        });
      }
      onFermer();
    } catch (err) {
      setErreur(extraireErreurApi(err));
    }
  };

  return (
    <div className="contrats-modale__fond" onClick={onFermer}>
      <div
        className="contrats-modale"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contrat-modale-titre"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="contrats-modale__en-tete">
          <h2 id="contrat-modale-titre">
            {estEdition ? "Modifier le contrat" : "Nouveau contrat"}
          </h2>
          <button
            type="button"
            className="contrats-modale__fermer"
            onClick={onFermer}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <form className="contrats-form" onSubmit={handleSubmit}>
          {erreur && <div className="alerte-erreur">{erreur}</div>}

          {estEdition ? (
            <div className="contrats-form__resume">
              <span>
                <strong>Locataire :</strong> {contrat.locataire_nom}
              </span>
              <span>
                <strong>Logement :</strong> {contrat.logement_reference}
              </span>
            </div>
          ) : (
            <>
              <div className="contrats-form__champ">
                <label htmlFor="contrat-locataire">Locataire</label>
                <select
                  id="contrat-locataire"
                  required
                  value={locataireId}
                  onChange={(e) => setLocataireId(e.target.value)}
                  disabled={chargementOptions}
                >
                  <option value="">
                    {chargementOptions ? "Chargement…" : "Sélectionner un locataire"}
                  </option>
                  {locataires.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div className="contrats-form__champ">
                <label htmlFor="contrat-logement">Logement libre</label>
                <select
                  id="contrat-logement"
                  required
                  value={logementId}
                  onChange={(e) => handleChoixLogement(e.target.value)}
                  disabled={chargementOptions}
                >
                  <option value="">
                    {chargementOptions
                      ? "Chargement…"
                      : logementsLibres.length === 0
                      ? "Aucun logement libre disponible"
                      : "Sélectionner un logement"}
                  </option>
                  {logementsLibres.map((log) => (
                    <option key={log.id} value={log.id}>
                      {log.reference} — {formaterMontant(log.loyer_mensuel)}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div className="contrats-form__grille">
            <div className="contrats-form__champ">
              <label htmlFor="contrat-debut">Date de début</label>
              <input
                id="contrat-debut"
                type="date"
                required
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
              />
            </div>

            <div className="contrats-form__champ">
              <label htmlFor="contrat-delai">Délai de retard (jours)</label>
              <input
                id="contrat-delai"
                type="number"
                min="0"
                step="1"
                required
                value={delaiRetard}
                onChange={(e) => setDelaiRetard(e.target.value)}
              />
            </div>
          </div>

          <div className="contrats-form__champ">
            <label htmlFor="contrat-loyer">Loyer mensuel (FCFA)</label>
            <input
              id="contrat-loyer"
              type="number"
              min="0"
              step="1"
              required
              value={loyerMensuel}
              onChange={(e) => setLoyerMensuel(e.target.value)}
            />
          </div>

          <div className="contrats-modale__actions">
            <button
              type="button"
              className="btn btn--secondaire"
              onClick={onFermer}
              disabled={enCours}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn--primaire"
              disabled={
                enCours || (!estEdition && (chargementOptions || logementsLibres.length === 0))
              }
            >
              {enCours ? "Enregistrement…" : estEdition ? "Enregistrer" : "Créer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ModaleConfirmation({
  titre,
  message,
  boutonLabel,
  boutonClasse,
  onConfirmer,
  onFermer,
  enCours,
  erreur,
}) {
  return (
    <div className="contrats-modale__fond" onClick={onFermer}>
      <div
        className="contrats-modale"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="contrats-modale__en-tete">
          <h2>{titre}</h2>
          <button
            type="button"
            className="contrats-modale__fermer"
            onClick={onFermer}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <p className="contrats-confirm__texte">{message}</p>

        {erreur && <div className="alerte-erreur">{erreur}</div>}

        <div className="contrats-modale__actions">
          <button
            type="button"
            className="btn btn--secondaire"
            onClick={onFermer}
            disabled={enCours}
          >
            Annuler
          </button>
          <button
            type="button"
            className={`btn ${boutonClasse}`}
            onClick={onConfirmer}
            disabled={enCours}
          >
            {enCours ? "Traitement…" : boutonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ContratsPage() {
  const [page, setPage] = useState(1);
  const [recherche, setRecherche] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("tous");
  const [modaleForm, setModaleForm] = useState(null);
  const [contratATerminer, setContratATerminer] = useState(null);
  const [contratASupprimer, setContratASupprimer] = useState(null);
  const [erreurAction, setErreurAction] = useState("");

  const { data, isLoading, isError } = useContrats(page);
  const terminerMutation = useTerminerContrat();
  const supprimerMutation = useSupprimerContrat();

  const contrats = useMemo(() => {
    const liste = data?.results ?? (Array.isArray(data) ? data : []);
    const q = recherche.trim().toLowerCase();
    return liste.filter((c) => {
      if (filtreStatut === "actif" && !c.est_actif) return false;
      if (filtreStatut === "termine" && c.est_actif) return false;
      if (!q) return true;
      return (
        c.locataire_nom?.toLowerCase().includes(q) ||
        c.logement_reference?.toLowerCase().includes(q)
      );
    });
  }, [data, recherche, filtreStatut]);

  const total = data?.count ?? contrats.length;
  const aPrecedent = Boolean(data?.previous);
  const aSuivant = Boolean(data?.next);

  const handleTerminer = async () => {
    if (!contratATerminer) return;
    setErreurAction("");
    try {
      await terminerMutation.mutateAsync(contratATerminer.id);
      setContratATerminer(null);
    } catch (err) {
      setErreurAction(extraireErreurApi(err));
    }
  };

  const handleSupprimer = async () => {
    if (!contratASupprimer) return;
    setErreurAction("");
    try {
      await supprimerMutation.mutateAsync(contratASupprimer.id);
      setContratASupprimer(null);
    } catch (err) {
      setErreurAction(extraireErreurApi(err));
    }
  };

  if (isLoading) {
    return <div className="contrats__message">Chargement…</div>;
  }

  if (isError) {
    return (
      <div className="contrats__message contrats__message--erreur">
        Impossible de charger les contrats.
      </div>
    );
  }

  return (
    <div className="contrats">
      <div className="contrats__barre-haut">
        <div className="contrats-recherche">
          <svg
            className="contrats-recherche__icone"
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
            className="contrats-recherche__champ"
            placeholder="Rechercher un locataire ou un logement…"
            aria-label="Rechercher un contrat"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>
      </div>

      <div className="contrats__en-tete">
        <h1 className="contrats__titre">Contrats</h1>
        <div className="contrats__en-tete-actions">
          <div className="contrats__filtres" role="group" aria-label="Filtrer par statut">
            {[
              { id: "tous", label: "Tous" },
              { id: "actif", label: "Actifs" },
              { id: "termine", label: "Terminés" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`contrats__filtre ${
                  filtreStatut === f.id ? "contrats__filtre--actif" : ""
                }`}
                onClick={() => setFiltreStatut(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="contrats__btn-ajout"
            onClick={() => setModaleForm({ contrat: null })}
          >
            + Nouveau contrat
          </button>
        </div>
      </div>

      {contrats.length === 0 ? (
        <div className="contrats__vide">
          {recherche.trim() || filtreStatut !== "tous"
            ? "Aucun contrat ne correspond aux critères."
            : "Aucun contrat enregistré."}
        </div>
      ) : (
        <div className="contrats__tableau-conteneur">
          <table className="contrats__tableau">
            <thead>
              <tr>
                <th>Locataire</th>
                <th>Logement</th>
                <th>Loyer mensuel</th>
                <th>Début</th>
                <th>Fin</th>
                <th>Délai</th>
                <th>Statut</th>
                <th className="contrats__col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {contrats.map((contrat) => (
                <tr key={contrat.id}>
                  <td className="contrats__locataire">{contrat.locataire_nom}</td>
                  <td>{contrat.logement_reference}</td>
                  <td className="contrats__loyer">
                    {formaterMontant(contrat.loyer_mensuel)}
                  </td>
                  <td>{formaterDate(contrat.date_debut)}</td>
                  <td>{formaterDate(contrat.date_fin)}</td>
                  <td>{contrat.delai_retard_jours} j</td>
                  <td>
                    <span
                      className={`contrats__statut ${
                        contrat.est_actif
                          ? "contrats__statut--actif"
                          : "contrats__statut--termine"
                      }`}
                    >
                      {contrat.est_actif ? "Actif" : "Terminé"}
                    </span>
                  </td>
                  <td className="contrats__actions">
                    <button
                      type="button"
                      className="contrats__action"
                      onClick={() => setModaleForm({ contrat })}
                    >
                      Modifier
                    </button>
                    {contrat.est_actif && (
                      <button
                        type="button"
                        className="contrats__action contrats__action--terminer"
                        onClick={() => {
                          setErreurAction("");
                          setContratATerminer(contrat);
                        }}
                      >
                        Terminer
                      </button>
                    )}
                    <button
                      type="button"
                      className="contrats__action contrats__action--danger"
                      onClick={() => {
                        setErreurAction("");
                        setContratASupprimer(contrat);
                      }}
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
        <div className="contrats__pagination">
          <button
            type="button"
            className="btn btn--secondaire btn--petit"
            disabled={!aPrecedent}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Précédent
          </button>
          <span className="contrats__pagination-info">
            Page {page} · {total} contrat{total > 1 ? "s" : ""}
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
          contrat={modaleForm.contrat}
          onFermer={() => setModaleForm(null)}
        />
      )}

      {contratATerminer && (
        <ModaleConfirmation
          titre="Terminer le contrat"
          message={`Mettre fin au contrat de ${contratATerminer.locataire_nom} pour ${contratATerminer.logement_reference} ? Le logement redeviendra libre.`}
          boutonLabel="Terminer"
          boutonClasse="btn--primaire"
          onConfirmer={handleTerminer}
          onFermer={() => setContratATerminer(null)}
          enCours={terminerMutation.isPending}
          erreur={erreurAction}
        />
      )}

      {contratASupprimer && (
        <ModaleConfirmation
          titre="Supprimer le contrat"
          message={`Supprimer le contrat de ${contratASupprimer.locataire_nom} (${contratASupprimer.logement_reference}) ?`}
          boutonLabel="Supprimer"
          boutonClasse="btn--danger"
          onConfirmer={handleSupprimer}
          onFermer={() => setContratASupprimer(null)}
          enCours={supprimerMutation.isPending}
          erreur={erreurAction}
        />
      )}
    </div>
  );
}
