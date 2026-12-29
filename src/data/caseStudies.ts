import { profile } from "./profile";
import projects from "../../public/projects/projects.json";

type Study = {
  description: string;
  features: string[];
  contribution: string;
};

const stories: Record<string, Study> = {
  "intel-x": {
    description: "INTEL-X introduces visitors to an espionage theme through a single interactive scene. Aircraft trace routes across a world map behind an operative. As visitors move the pointer, the foreground shifts against the map. Hovering over the portrait reveals the operative in disguise.",
    contribution: "I built the scene in React. I aligned the two portraits and used a CSS mask to keep the eyes in place during the reveal.",
    features: ["SVG flight paths with timed aircraft movement", "Pointer-controlled scan and parallax", "Responsive map and portrait positioning"],
  },
  "lead-contact": {
    description: "LEAD Society’s contact page lets students send enquiries from a phone or laptop without switching to an email app. The page brings the message form and social links together so visitors can write directly or find the society on their preferred platform.",
    contribution: "I built the responsive React form and integrated EmailJS. I added feedback while a message is sending and after it goes through.",
    features: ["Send button disabled during submission", "Draft retained if the request fails", "Fields cleared after confirmation"],
  },
  obscura: {
    description: "Obscura CTF is LEAD Society’s Bollywood-themed cybersecurity competition. Registered teams sign in to solve challenges across five acts and a final face-off. The dashboard helps teams decide what to tackle next by showing solved checkpoints, available challenges and the time remaining.",
    contribution: "I contributed to the team’s frontend by redesigning the challenge dashboard and adding LEAD’s branding to the landing page and navigation.",
    features: ["Four checkpoints per act", "Locked, active and completed act states", "Shared 90-minute countdown"],
  },
};

export const studies = projects.map(project => ({ ...project, summary: project.description, ...stories[project.id] }));
export const studyParams = () => studies.map(({ id }) => ({ slug: id }));

export function projectMetadata(slug: string) {
  const project = studies.find(item => item.id === slug);
  if (!project) return {};
  return { title: `${project.title} — ${profile.name}`, description: project.summary };
}
