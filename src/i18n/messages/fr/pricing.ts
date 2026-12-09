import type { Pricing } from '../en/pricing';

export const pricing: Pricing = {
  eyebrow: 'Tarifs',
  title: '15 minutes offertes, puis illimité',
  description:
    'Commencez par 15 minutes offertes avec le modèle Lite, toutes fonctionnalités incluses. Si vous en voulez plus, abonnez-vous pour des entretiens en direct et d’entraînement illimités avec le modèle Max : {monthly} par mois, ou {yearly} par mois en paiement annuel.',
  monthNoun: { one: 'mois', other: 'mois' },
  coinsBadge: 'Crypto uniquement : ni carte, ni PayPal, ni coordonnées bancaires',

  billing: {
    title: 'Comment fonctionne la facturation',
    free: 'Les 15 minutes offertes',
    freeText:
      'Les séances en direct et d’entraînement les consomment à la minute. Quand elles sont épuisées, la séance s’arrête, et un entretien d’entraînement vous donne tout de même son rapport.',
    paid: 'Un abonnement',
    paidText:
      'Payez une fois en crypto pour un mois, un trimestre ou un an. Rien ne se renouvelle automatiquement : achetez un autre pass quand vous voulez, et sa durée s’ajoute après votre date de fin actuelle.',
  },

  plans: {
    free: 'Essayez toutes les fonctions',
    monthly: 'Pour un entretien à venir',
    quarterly: 'Pour une recherche active',
    yearly: 'Pour une recherche plus longue',
  },
  included: { every: 'Inclus dans toutes les offres', paid: 'Avec toute offre payante' },
  popular: 'Recommandé',
  save: 'Économisez {percent} %',
  planNames: { free: 'Gratuit', monthly: 'Mensuel', quarterly: 'Trimestriel', yearly: 'Annuel' },
  perMonth: '/ mois',
  freeLine: '15 minutes d’entretiens, une fois',
  billedAs: '{price} payés une fois pour {months} {monthNoun}',
  features: {
    suggestions: 'Suggestions en direct et à la demande',
    mock: 'Entretiens d’entraînement avec rapport noté',
    freeModel: 'Modèle Lite',
    sotaModel: 'Modèle Max, sans limite d’usage en pratique',
    oneHour: '15 minutes de temps d’entretien',
    unlimited: 'Temps d’entretien illimité',
    noRenewal: 'Aucun renouvellement automatique',
  },
  startFree: 'Commencer gratuitement',
};
