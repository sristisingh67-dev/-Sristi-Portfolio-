import projects from "../../public/projects/projects.json";

type Study = {
  description: string;
  features: string[];
  contribution: string;
};

const stories: Record<string, Study> = {
  "intel-x": {
    description: "INTEL-X introduces visitors to a covert operation through a single interactive scene. Aircraft cross a world map behind an operative. Moving the pointer shifts the layers at different speeds and reveals a second portrait, giving visitors a way to explore the theme without leaving the page.",
    contribution: "I built the React scene and aligned two portraits with a CSS mask so the eyes stay fixed during the reveal.",
    features: ["SVG flight paths with timed aircraft movement", "Pointer-controlled scan and parallax", "Responsive map and portrait positioning"],
  },
  "lead-contact": {
    description: "The LEAD Society contact page lets students send an enquiry without opening an email app. A React form checks required fields, submits the message through EmailJS and shows a confirmation. Students can also reach the society through Instagram, LinkedIn or GitHub.",
    contribution: "I built the responsive form, connected it to EmailJS and added feedback for pending and successful submissions.",
    features: ["Send button disabled during submission", "Draft retained if the request fails", "Fields cleared after confirmation"],
  },
  obscura: {
    description: "LEAD Society’s Obscura CTF gives student teams a shared place to follow a Bollywood-themed cybersecurity competition. Teams sign in, read the rules and work through five acts before a final challenge. The dashboard shows their progress and the time remaining in the round.",
    contribution: "I redesigned the challenge dashboard and added LEAD’s branding to the landing page and navigation as part of the frontend team.",
    features: ["Four checkpoints per act", "Locked, active and completed act states", "Shared 90-minute countdown"],
  },
};

export const studies = projects.map(project => ({ ...project, summary: project.description, ...stories[project.id] }));
export const studyParams = () => studies.map(({ id }) => ({ slug: id }));
