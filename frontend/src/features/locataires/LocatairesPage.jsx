import { useMemo, useState } from "react";
import {
  useCreerLocataire,
  useLocataires,
  useModifierLocataire,
  useSupprimerLocataire,
} from "./useLocataires.js";
import "./LocatairesPage.css";

const MOYENS_PAIEMENT = {
  orange_money: "Orange Money",
  moov_money: "Moov Money",
  wave: "Wave",
  virement: "Virement",
  especes: "Espèces",
};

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
  const messages = Object.entries(data).flatMap(([champ, val]) => {
    const texte = Array.isArray(val) ? val.join(" ") : String(val);
    return `${champ} : ${texte}`;
  });
  return messages.join(" | ") || "Une erreur est survenue.";
}

function ModaleFormulaire({ locataire, onFermer }) {
  const estEdition = Boolean(locataire);
  const [nom, setNom] = useState(locataire?.nom || "");
  const [telephone, setTelephone] = useState(locataire?.telephone || "");
  const [erreur, setErreur] = useState("");

  const creerMutation = useCreerLocataire();
  const modifierMutation = useModifierLocataire();
  const enCours = creerMutation.isPending || modifierMutation.isPending;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    const payload = { nom: nom.trim(), telephone: telephone.trim() };
    try {
      if (estEdition) {
        await modifierMutation.mutateAsync({ id: locataire.id, donnees: payload });
      } else {
        await creerMutation.mutateAsync(payload);
      }
      onFermer();
    } catch (err) {
      setErreur(extraireErreurApi(err));
    }
  };

  return (
    <div className="locataires-modale__fond" onClick={onFermer}>
      <div
        className="locataires-modale"
        role="dialog"
        aria-modal="true"
        aria-labelledby="locataire-modale-titre"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="locataires-modale__en-tete">
          <h2 id="locataire-modale-titre">
            {estEdition ? "Modifier le locataire" : "Nouveau locataire"}
          </h2>
          <button
            type="button"
            className="locataires-modale__fermer"
            onClick={onFermer}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <form className="locataires-form" onSubmit={handleSubmit}>
          {erreur && <div className="alerte-erreur">{erreur}</div>}

          <div className="locataires-form__champ">
            <label htmlFor="locataire-nom">Nom</label>
            <input
              id="locataire-nom"
              type="text"
              maxLength={150}
              required
              value={nom}
              onChange={(e) => setNom(e.target.value)}
            />
          </div>

          <div className="locataires-form__champ">
            <label htmlFor="locataire-telephone">Téléphone</label>
            <input
              id="locataire-telephone"
              type="tel"
              maxLength={20}
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
            />
          </div>

          <div className="locataires-modale__actions">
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

function ModaleDetails({ locataire, onFermer }) {
  const contrats = locataire.contrats || [];
  const paiements = locataire.paiements || [];

  return (
    <div className="locataires-modale__fond" onClick={onFermer}>
      <div
        className="locataires-modale locataires-modale--large"
        role="dialog"
        aria-modal="true"
        aria-labelledby="locataire-detail-titre"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="locataires-modale__en-tete">
          <div>
            <h2 id="locataire-detail-titre">{locataire.nom}</h2>
            <p className="locataires-detail__meta">
              {locataire.telephone || "Téléphone non renseigné"} · Ajouté le{" "}
              {formaterDate(locataire.date_creation)}
            </p>
          </div>
          <button
            type="button"
            className="locataires-modale__fermer"
            onClick={onFermer}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <div className="locataires-detail__sections">
          <section className="locataires-detail__bloc">
            <h3>Contrats ({contrats.length})</h3>
            {contrats.length === 0 ? (
              <p className="locataires-detail__vide">Aucun contrat enregistré.</p>
            ) : (
              <div className="locataires-detail__liste">
                {contrats.map((c) => (
                  <div key={c.id} className="locataires-detail__ligne">
                    <div>
                      <strong>{c.logement__reference}</strong>
                      <span>
                        Du {formaterDate(c.date_debut)}
                        {c.date_fin ? ` au ${formaterDate(c.date_fin)}` : " (en cours)"}
                      </span>
                    </div>
                    <strong>{formaterMontant(c.loyer_mensuel)}</strong>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="locataires-detail__bloc">
            <h3>Paiements ({paiements.length})</h3>
            {paiements.length === 0 ? (
              <p className="locataires-detail__vide">Aucun paiement enregistré.</p>
            ) : (
              <div className="locataires-detail__liste">
                {paiements.map((p) => (
                  <div key={p.id} className="locataires-detail__ligne">
                    <div>
                      <strong>{p.contrat__logement__reference}</strong>
                      <span>
                        {formaterDate(p.date)} ·{" "}
                        {MOYENS_PAIEMENT[p.moyen_paiement] || p.moyen_paiement}
                      </span>
                    </div>
                    <strong>{formaterMontant(p.montant)}</strong>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function ModaleSuppression({ locataire, onFermer }) {
  const [erreur, setErreur] = useState("");
  const supprimerMutation = useSupprimerLocataire();

  const handleConfirmer = async () => {
    setErreur("");
    try {
      await supprimerMutation.mutateAsync(locataire.id);
      onFermer();
    } catch (err) {
      setErreur(extraireErreurApi(err));
    }
  };

  return (
    <div className="locataires-modale__fond" onClick={onFermer}>
      <div
        className="locataires-modale"
        role="dialog"
        aria-modal="true"
        aria-labelledby="locataire-suppr-titre"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="locataires-modale__en-tete">
          <h2 id="locataire-suppr-titre">Supprimer le locataire</h2>
          <button
            type="button"
            className="locataires-modale__fermer"
            onClick={onFermer}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <p className="locataires-suppr__texte">
          Supprimer <strong>{locataire.nom}</strong> et ses contrats associés ?
        </p>

        {erreur && <div className="alerte-erreur">{erreur}</div>}

        <div className="locataires-modale__actions">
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

export default function LocatairesPage() {
  const [page, setPage] = useState(1);
  const [recherche, setRecherche] = useState("");
  const [modaleForm, setModaleForm] = useState(null);
  const [detailLocataire, setDetailLocataire] = useState(null);
  const [locataireASupprimer, setLocataireASupprimer] = useState(null);

  const { data, isLoading, isError } = useLocataires(page);

  const locataires = useMemo(() => {
    const liste = data?.results ?? (Array.isArray(data) ? data : []);
    const q = recherche.trim().toLowerCase();
    if (!q) return liste;
    return liste.filter(
      (l) =>
        l.nom?.toLowerCase().includes(q) ||
        l.telephone?.toLowerCase().includes(q)
    );
  }, [data, recherche]);

  const total = data?.count ?? locataires.length;
  const aPrecedent = Boolean(data?.previous);
  const aSuivant = Boolean(data?.next);

  if (isLoading) {
    return <div className="locataires__message">Chargement…</div>;
  }

  if (isError) {
    return (
      <div className="locataires__message locataires__message--erreur">
        Impossible de charger les locataires.
      </div>
    );
  }

  return (
    <div className="locataires">
      <div className="locataires__barre-haut">
        <div className="locataires-recherche">
          <svg
            className="locataires-recherche__icone"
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
            className="locataires-recherche__champ"
            placeholder="Rechercher un locataire…"
            aria-label="Rechercher un locataire"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>
      </div>

      <div className="locataires__en-tete">
        <h1 className="locataires__titre">Locataires</h1>
        <button
          type="button"
          className="locataires__btn-ajout"
          onClick={() => setModaleForm({ locataire: null })}
        >
          + Nouveau locataire
        </button>
      </div>

      {locataires.length === 0 ? (
        <div className="locataires__vide">
          {recherche.trim()
            ? "Aucun locataire ne correspond à la recherche."
            : "Aucun locataire enregistré."}
        </div>
      ) : (
        <div className="locataires__tableau-conteneur">
          <table className="locataires__tableau">
            <thead>
              <tr>
                <th>Locataire</th>
                <th>Téléphone</th>
                <th>Logement</th>
                <th>Paiements</th>
                <th className="locataires__col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {locataires.map((locataire) => {
                const contrats = locataire.contrats || [];
                const paiements = locataire.paiements || [];
                const references = contrats
                  .map((c) => c.logement__reference)
                  .filter(Boolean);

                return (
                  <tr key={locataire.id}>
                    <td className="locataires__nom">{locataire.nom}</td>
                    <td>{locataire.telephone || "—"}</td>
                    <td>
                      {references.length > 0 ? (
                        <span className="locataires__badge">
                          {references.join(", ")}
                        </span>
                      ) : (
                        <span className="locataires__muet">Aucun contrat</span>
                      )}
                    </td>
                    <td>{paiements.length}</td>
                    <td className="locataires__actions">
                      <button
                        type="button"
                        className="locataires__action"
                        onClick={() => setDetailLocataire(locataire)}
                      >
                        Détails
                      </button>
                      <button
                        type="button"
                        className="locataires__action"
                        onClick={() => setModaleForm({ locataire })}
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        className="locataires__action locataires__action--danger"
                        onClick={() => setLocataireASupprimer(locataire)}
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {(aPrecedent || aSuivant) && (
        <div className="locataires__pagination">
          <button
            type="button"
            className="btn btn--secondaire btn--petit"
            disabled={!aPrecedent}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Précédent
          </button>
          <span className="locataires__pagination-info">
            Page {page} · {total} locataire{total > 1 ? "s" : ""}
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
          locataire={modaleForm.locataire}
          onFermer={() => setModaleForm(null)}
        />
      )}

      {detailLocataire && (
        <ModaleDetails
          locataire={detailLocataire}
          onFermer={() => setDetailLocataire(null)}
        />
      )}

      {locataireASupprimer && (
        <ModaleSuppression
          locataire={locataireASupprimer}
          onFermer={() => setLocataireASupprimer(null)}
        />
      )}
    </div>
  );
}
