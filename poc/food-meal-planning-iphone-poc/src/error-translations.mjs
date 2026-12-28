const frenchErrors = {
  "Choose a valid food unit.": "Choisissez une unité alimentaire valide.",
  "Pieces and portions must be whole numbers.": "Les pièces et les portions doivent être des nombres entiers.",
  "Enter a valid whole number of portions per piece.": "Saisissez un nombre entier positif de portions par pièce.",
  "Choose valid event dates.": "Choisissez des dates d’événement valides.",
  "Meal or menu item not found.": "Repas ou élément du menu introuvable.",
  "Catering is locked; changes are unavailable.": "La restauration est verrouillée ; les modifications ne sont plus possibles.",
  "Choose a valid RSVP deadline date.": "Choisissez une date limite de réponse valide.",
  "Enter an event name.": "Saisissez un nom d'événement.",
  "Enter an event location.": "Saisissez un lieu pour l'événement.",
  "Choose an event start and end date.": "Choisissez les dates de début et de fin de l'événement.",
  "The event end date must be on or after its start date.": "La date de fin doit être égale ou postérieure à la date de début.",
  "Choose a valid RSVP deadline.": "Choisissez une date limite de réponse valide.",
  "The RSVP deadline must be before the event start date.": "La date limite de réponse doit précéder le début de l'événement.",
  "Late RSVP window must be a whole number of days from 1 to 30.": "La période de réponse tardive doit être un nombre entier de jours entre 1 et 30.",
  "The end-of-day late RSVP cutoff must be after the RSVP deadline.": "La fin de la période de réponse tardive doit être postérieure à la date limite de réponse.",
  "Enter a meal name.": "Saisissez un nom de repas.",
  "Choose one of: BREAKFAST, BRUNCH, LUNCH, SNACK, DINNER, LATE_NIGHT.": "Choisissez un type de repas valide.",
  "Catering is locked; menu items cannot be changed.": "La restauration est verrouillée ; les plats ne peuvent plus être modifiés.",
  "A menu item needs a name and category.": "Un plat doit avoir un nom et une catégorie.",
  "Enter a valid per-adult quantity.": "Saisissez une quantité par adulte valide.",
  "Catering is locked; menu publication cannot change.": "La restauration est verrouillée ; la publication du menu ne peut plus être modifiée.",
  "Add at least one menu item before publishing.": "Ajoutez au moins un plat avant de publier le menu.",
  "Choose a demo Guest.": "Choisissez un invité de démonstration.",
  "This submitted RSVP is read-only after the deadline.": "Cette réponse ne peut plus être modifiée après la date limite.",
  "Only a first-time NO_RESPONSE Guest can submit a late response.": "Seul un invité sans réponse peut répondre pour la première fois après la date limite.",
  "Choose Accept or Decline for the first late response.": "Choisissez Accepter ou Décliner pour cette première réponse tardive.",
  "The late RSVP period has closed.": "La période de réponse tardive est terminée.",
  "This Guest already has an RSVP.": "Cet invité a déjà répondu.",
  "Choose Accept or Decline.": "Choisissez Accepter ou Décliner.",
  "Enter a known age to attend; age is required for portion calculations.": "Saisissez l'âge de la personne participante ; il est nécessaire pour calculer les portions.",
  "Submitted RSVP attendance is read-only after the deadline.": "La participation indiquée dans une réponse ne peut plus être modifiée après la date limite.",
  "This RSVP cannot be changed.": "Cette réponse ne peut pas être modifiée.",
  "A known age is required to attend.": "L'âge est nécessaire pour participer.",
  "Only ACCEPTED Guests may vote.": "Seuls les invités ayant accepté peuvent voter.",
  "Vote on a published menu.": "Votez sur un menu publié.",
  "Voting closed at the RSVP deadline.": "Les votes sont clos depuis la date limite de réponse.",
  "Choose a valid vote.": "Choisissez un vote valide.",
  "Only ACCEPTED or LATE_RESPONSE Guests may contribute.": "Seuls les invités ayant accepté ou répondu en retard peuvent contribuer.",
  "Choose a scheduled meal.": "Choisissez un repas prévu.",
  "Enter a contribution name.": "Saisissez le nom de la contribution.",
  "Contribution quantity must be greater than zero.": "La quantité de la contribution doit être supérieure à zéro.",
  "You can only edit your own contribution.": "Vous ne pouvez modifier que votre propre contribution.",
  "Choose a contribution unit.": "Choisissez une unité pour la contribution.",
  "You can only cancel your own contribution.": "Vous ne pouvez annuler que votre propre contribution.",
  "Shopping list is available after the RSVP deadline lock.": "La liste de courses est disponible après le verrouillage à la date limite de réponse.",
  "Event setup is read-only after the catering snapshot.": "L'événement ne peut plus être modifié après le verrouillage de la restauration.",
  "The meal schedule is closed after the deadline lock.": "Le planning des repas est fermé après le verrouillage.",
  "Catering is locked; menu edits are unavailable.": "La restauration est verrouillée ; le menu ne peut plus être modifié.",
  "Catering is locked; quantity edits are unavailable.": "La restauration est verrouillée ; les quantités ne peuvent plus être modifiées.",
  "Enter a non-negative quantity.": "Saisissez une quantité positive ou nulle.",
};

export function translateError(message, language) {
  if (language !== "fr") return message;
  return String(message)
    .replace(/Changing the event dates would exclude (.+?)\. (?=Meal date must)/g, "La modification des dates exclurait $1. ")
    .replace(/Meal date must be between (\d{4}-\d{2}-\d{2}) and (\d{4}-\d{2}-\d{2}), inclusive\./g, "La date du repas doit être comprise entre le $1 et le $2 inclus.")
    .replace(/Age is required for attending guests: (.+?)\./g, "L'âge est nécessaire pour les personnes participantes : $1.")
    .replace(errorPattern, (text) => frenchErrors[text]);
}

const errorPattern = new RegExp(Object.keys(frenchErrors)
  .sort((a, b) => b.length - a.length)
  .map((text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  .join("|"), "g");
