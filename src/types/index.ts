export interface ProjectItem {
  slug: string;
  title: string;
  summary: string;
  category: string;
  year: string;
  tags: string[];
  featured?: boolean;
  liveUrl?: string;
  repoUrl?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  location?: string;
  highlights: string[];
  type: "experience" | "education";
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
  assetPath?: string;
}
