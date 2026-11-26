export const site = {
  name: "4:18 Defense",
  url: "https://www.418defense.com",
  description:
    "Church security training for churches and Christian organizations. Led by active and veteran law enforcement officers. We assess. We train. You defend.",
  scripture: {
    reference: "Nehemiah 4:18",
    translation: "ESV",
    text: "And each of the builders had his sword strapped at his side while he built. The man who sounded the trumpet was beside me.",
  },
} as const;

export const nav = [
  { href: "/mission", label: "Mission" },
  { href: "/training", label: "Training" },
  { href: "/how-we-operate", label: "How We Operate" },
  { href: "/why-have-church-security-at-all", label: "Why Security?" },
] as const;

export const cta = { href: "/contact-us", label: "Request Training" } as const;
