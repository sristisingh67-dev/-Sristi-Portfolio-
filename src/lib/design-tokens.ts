export const DESIGN_TOKENS = {
  colors: {
    deepBlack: "#080809",
    charcoal: "#242326",
    metallicGrey: "#777579",
    champagneGold: "#C5A46D",
    warmGold: "#E5C799",
    offWhite: "#E8E6E1",
  },
  motion: {
    easeCinematic: [0.22, 1, 0.36, 1] as const,
    easeMetallic: [0.16, 1, 0.3, 1] as const,
    gsapEaseCinematic: "power4.out",
    gsapEaseMetallic: "expo.out",
    durationFast: 0.2,
    durationBase: 0.45,
    durationSlow: 0.9,
  },
} as const;

export type DesignTokens = typeof DESIGN_TOKENS;
