export const DESIGN_TOKENS = {
  colors: {
    deepBlack: "#0C0C0D",
    charcoal: "#19191B",
    metallicGrey: "#A6A3A0",
    subtleBorder: "#363432",
    champagneGold: "#C5A46D",
    warmGold: "#E5C799",
    offWhite: "#F0EDE8",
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
