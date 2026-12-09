import calendar
from datetime import date
from decimal import Decimal
from io import BytesIO

from django.db.models import Sum
from django.utils import timezone
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from rest_framework.exceptions import ValidationError

from contrats.models import Contrat
from logements.models import Logement

from .models import Paiement


def creer_paiement(proprietaire, contrat, montant, date_paiement, moyen_paiement):
    """Règle métier F5 : le contrat doit appartenir au propriétaire."""
    if contrat.proprietaire_id != proprietaire.id:
        raise ValidationError({"contrat": "Ce contrat n'appartient pas à ce compte."})
    return Paiement.objects.create(
        proprietaire=proprietaire,
        contrat=contrat,
        montant=montant,
        date=date_paiement,
        moyen_paiement=moyen_paiement,
    )


def _prochains_mois(annee, mois):
    """Itère sur les couples (année, mois) à partir de (annee, mois)."""
    while True:
        yield annee, mois
        mois += 1
        if mois > 12:
            annee, mois = annee + 1, 1


def _mois_du_contrat(contrat, today):
    """Mois dus et impayés d'un contrat actif.

    Un mois est « dû » quand la date butoir (jour = delai_retard_jours du mois)
    est dépassée. Les paiements couvrent les mois les plus anciens d'abord.
    """
    total_paye = (
        Paiement.objects.filter(contrat=contrat).aggregate(s=Sum("montant"))["s"]
        or Decimal(0)
    )
    restant = Decimal(total_paye)
    details = []
    annee, mois = contrat.date_debut.year, contrat.date_debut.month

    for y, m in _prochains_mois(annee, mois):
        if (y, m) > (today.year, today.month):
            break
        dernier_jour = calendar.monthrange(y, m)[1]
        jour_limite = min(max(contrat.delai_retard_jours, 1), dernier_jour)
        if today <= date(y, m, jour_limite):
            continue
        du = Decimal(contrat.loyer_mensuel)
        if restant >= du:
            restant -= du
        elif restant > 0:
            du -= restant
            restant = Decimal(0)
        if du > 0:
            details.append({"mois": f"{y}-{m:02d}", "montant_du": float(du)})
    return details


def calculer_retards(proprietaire):
    """CDC F6 : locataires en retard, avec mois concernés et montant dû."""
    today = timezone.localdate()
    retards = {}
    contrats = (
        Contrat.objects.filter(proprietaire=proprietaire, date_fin__isnull=True)
        .select_related("locataire", "logement")
    )
    for contrat in contrats:
        details = _mois_du_contrat(contrat, today)
        if not details:
            continue
        locataire = contrat.locataire
        entree = retards.setdefault(
            locataire.id,
            {
                "locataire_id": locataire.id,
                "locataire": locataire.nom,
                "telephone": locataire.telephone,
                "montant_total_du": 0.0,
                "contrats": [],
            },
        )
        montant_contrat = sum(d["montant_du"] for d in details)
        entree["montant_total_du"] += montant_contrat
        entree["contrats"].append(
            {
                "contrat_id": contrat.id,
                "logement": contrat.logement.reference,
                "loyer_mensuel": float(contrat.loyer_mensuel),
                "delai_retard_jours": contrat.delai_retard_jours,
                "mois_en_retard": details,
                "montant_du": montant_contrat,
            }
        )
    return list(retards.values())


def tableau_de_bord(proprietaire):
    """CDC F8 : logements occupés/libres, loyers reçus du mois, total des retards."""
    from django.db.models import Count, Q

    stats_logements = Logement.objects.filter(proprietaire=proprietaire).aggregate(
        total=Count("id"),
        occupes=Count("id", filter=Q(statut=Logement.Statut.OCCUPE)),
        libres=Count("id", filter=Q(statut=Logement.Statut.LIBRE)),
    )
    today = timezone.localdate()
    loyers_recus = (
        Paiement.objects.filter(
            proprietaire=proprietaire,
            date__year=today.year,
            date__month=today.month,
        ).aggregate(s=Sum("montant"))["s"]
        or Decimal(0)
    )
    total_retards = sum(r["montant_total_du"] for r in calculer_retards(proprietaire))
    return {
        "logements": {
            "total": stats_logements["total"],
            "occupes": stats_logements["occupes"],
            "libres": stats_logements["libres"],
        },
        "loyers_recus_ce_mois": float(loyers_recus),
        "loyers_en_retard": total_retards,
    }


def generer_recu_pdf(paiement):
    """CDC F7 : reçu PDF généré à partir d'un paiement."""
    contrat = paiement.contrat
    proprietaire = paiement.proprietaire
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=20 * mm,
        rightMargin=20 * mm,
        topMargin=20 * mm,
        bottomMargin=20 * mm,
    )
    styles = getSampleStyleSheet()
    story = [
        Paragraph("BailTrack — Reçu de paiement", styles["Title"]),
        Spacer(1, 12),
        Paragraph(f"Reçu N° {paiement.id:05d}", styles["Heading2"]),
        Spacer(1, 12),
        Paragraph(f"<b>Date :</b> {paiement.date.strftime('%d/%m/%Y')}", styles["Normal"]),
        Paragraph(f"<b>Propriétaire :</b> {proprietaire.nom}", styles["Normal"]),
        Paragraph(f"<b>Locataire :</b> {contrat.locataire.nom}", styles["Normal"]),
        Paragraph(f"<b>Téléphone locataire :</b> {contrat.locataire.telephone}", styles["Normal"]),
        Paragraph(f"<b>Logement :</b> {contrat.logement.reference}", styles["Normal"]),
        Paragraph(f"<b>Contrat :</b> du {contrat.date_debut.strftime('%d/%m/%Y')}", styles["Normal"]),
        Paragraph(f"<b>Moyen de paiement :</b> {paiement.get_moyen_paiement_display()}", styles["Normal"]),
        Spacer(1, 12),
        Paragraph(
            f"<b>Montant reçu : {paiement.montant} FCFA</b>",
            styles["Heading3"],
        ),
        Spacer(1, 24),
        Paragraph("Merci pour votre paiement.", styles["Italic"]),
    ]
    doc.build(story)
    return buffer.getvalue()
