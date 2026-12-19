/**
 * Design de l'application : palette claire et sombre, espacements, arrondis
 * et couleur associée à chaque type de rêve.
 * Les composants n'utilisent jamais de couleur « en dur » : tout passe par useTheme().
 */

export const Colors = {
  light: {
    text: '#1E1B33', // texte principal
    textSecondary: '#6B6882', // texte discret (dates, aides)
    background: '#F6F5FC', // fond d'écran : blanc légèrement lavande
    card: '#FFFFFF', // cartes et sections
    backgroundElement: '#EFEDFA', // champs, pastilles inactives
    backgroundSelected: '#E2DFF5', // élément touché / piste d'un graphique
    border: '#E4E1F3',
    primary: '#6C5CE7', // couleur d'accent (boutons, sélection)
    onPrimary: '#FFFFFF', // texte posé sur la couleur d'accent
    error: '#D63031',
  },
  dark: {
    text: '#F3F1FF',
    textSecondary: '#A29FBD',
    background: '#0F0E17',
    card: '#1A1926',
    backgroundElement: '#242336',
    backgroundSelected: '#2F2D47',
    border: '#2B2940',
    primary: '#A79BFF',
    onPrimary: '#14121F',
    error: '#FF7675',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Une couleur par type de rêve : lisible sur fond clair comme sombre. */
export const TypeColors = {
  ordinaire: '#7F8CA6',
  lucide: '#6C5CE7',
  cauchemar: '#E1555A',
  recurrent: '#E39B2D',
} as const;

/** Couleur de la tonalité (positive, neutre, négative). */
export const ToneColors = {
  positive: '#2BB673',
  neutre: '#8E8BA8',
  negative: '#E1555A',
} as const;

export const Spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
/** Espace laissé en bas des écrans à onglets pour que la barre d'onglets ne cache pas le contenu. */
export const TAB_BAR_CLEARANCE = 120;

export const Radius = { sm: 10, md: 16, pill: 999 } as const;
