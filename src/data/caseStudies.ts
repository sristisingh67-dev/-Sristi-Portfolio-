import projects from "../../public/projects/projects.json";

type Study = {
  category: string;
  description: string;
  features: string[];
  contribution: string;
};

const stories: Record<string, Study> = {
  "intel-x": {
    category: "Interactive Event Website — Creative Frontend Development",
    description: "INTEL-X introduces a technology event through a single cinematic scene. An animated world map traces routes behind an intelligence operative. As visitors move the pointer across the portrait, a second image reveals a mask while the event title and navigation stay in view.",
    features: ["Animated map with flight paths", "Pointer-controlled portrait reveal", "Layered parallax and scanning effects"],
    contribution: "I built the React page and aligned the portrait layers to keep the eyes visible as the mask moves.",
  },
  "lead-contact": {
    category: "Responsive Web Development — UI/UX Design",
    description: "LEAD Society’s contact page gives visitors two ways to get in touch. They can send an enquiry directly from the page or visit the society’s social profiles. The responsive layout keeps the form central, with translucent panels separating the fields from the animated background.",
    features: ["EmailJS message delivery", "Draft retention after a failed submission", "Instagram, LinkedIn and GitHub links"],
    contribution: "I built the form, integrated EmailJS and designed the responsive panels, social links and animated background.",
  },
  obscura: {
    category: "Cybersecurity Event Platform — Web Development",
    description: "Obscura is a Bollywood-inspired Capture the Flag competition for student teams. Participants follow a treasure hunt through five acts and a final face-off. The challenge hub shows teams where to continue, how many checkpoints they’ve solved and which acts remain locked.",
    features: ["Registered-team access", "Four checkpoints per act", "Shared competition countdown"],
    contribution: "I redesigned the challenge dashboard and progress indicators, then added LEAD branding to the landing page and navigation.",
  },
};

export const studies = projects.map(project => ({ ...project, ...stories[project.id] }));
export const studyParams = () => studies.map(({ id }) => ({ slug: id }));
