import { categories, skills } from "./skills";

// Secondary legends share physical keys so the 7 × 4 board never changes shape.
const secondary = [
  { slot: "GSAP", name: "Lucide React", legend: "Luc", category: "Icons" },
  { slot: "Framer Motion", name: "React Icons", legend: "RI", category: "Icons" },
  { slot: "Next.js", name: "React Router", legend: "RR", category: "Routing" },
  { slot: "Networking", name: "EmailJS", legend: "Mail", category: "Email delivery" },
  { slot: "NumPy", name: "Node.js", legend: "Node", category: "Server runtime" },
  { slot: "Pandas", name: "Express", legend: "Exp", category: "Backend framework" },
];

// Keyed by the stable project IDs in public/projects/projects.json.
export const projectRoles: Record<string, Record<string, string>> = {
  "intel-x": {
    JavaScript: "Tracks the pointer and updates the reveal mask over the hero artwork.",
    HTML: "Provides the landing page title, event metadata and React mount point.",
    CSS: "Animates the map nodes, floating particles and scanning lines.",
    React: "Composes the event hero, world map, flight routes and navigation.",
    "Tailwind CSS": "Positions the map layers and adjusts navigation spacing across screen sizes.",
    Vite: "Builds the landing page with the React and Tailwind CSS plugins.",
    "Lucide React": "Provides the chevron in the repository’s reusable accordion component.",
    Vercel: "Hosts the public INTEL-X event landing page.",
  },
  "lead-contact": {
    JavaScript: "Tracks form values and switches the contact form between sending and success states.",
    HTML: "Supplies the page shell and mount point for the contact interface.",
    CSS: "Adapts the contact layout to smaller screens with media queries.",
    React: "Combines the contact form, social links, feature cards and animated background.",
    Vite: "Runs the contact page during development and bundles the React application for deployment.",
    EmailJS: "Connects the contact form to email delivery through the browser SDK’s sendForm method.",
    "Lucide React": "Supplies the mail, users and lightbulb icons in the contact and feature panels.",
    "React Icons": "Displays the Instagram, LinkedIn and GitHub logos beside the contact form.",
    Vercel: "Hosts LEAD Society’s public contact page.",
  },
  obscura: {
    JavaScript: "Turns the event’s act data into a list of titles on the landing page.",
    HTML: "Provides the document shell and root element for the event interface.",
    CSS: "Defines page transitions and the stamp and projector animations.",
    React: "Composes the archive artwork, team access form and act cards on the landing page.",
    "React Router": "Connects the landing page, rules, login, mission map and challenge views.",
    "Tailwind CSS": "Arranges the act cards in a responsive grid that expands to five columns.",
    Vite: "Bundles the event client with the React and Tailwind CSS plugins.",
    "Node.js": "Runs the server entry point that starts the event’s HTTP service.",
    Express: "Organizes API routes and middleware for the event server.",
  },
};

export function technologyKeys(projectId: string | null) {
  const roles = projectId ? projectRoles[projectId] : undefined;
  return skills.map((skill) => {
    const alternate = secondary.find((key) => key.slot === skill.name && roles?.[key.name]);
    const name = alternate?.name ?? skill.name;
    return {
      name,
      legend: alternate?.legend ?? skill.legend,
      category: alternate?.category ?? categories[skill.category],
      description: roles?.[name] ?? skill.description,
      enabled: !roles || !!roles[name],
      original: alternate ? skill.legend : undefined,
    };
  });
}
