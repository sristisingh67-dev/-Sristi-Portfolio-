import { categories, skills, type Skill } from "./skills";

// Keep every alternate on a key outside its own category.
const secondary: (Skill & { slot: string })[] = [
  { slot: "C++", name: "TensorFlow", legend: "TF", category: "data", description: "Build and train machine learning models with tensor operations." },
  { slot: "Python", name: "Keras", legend: "Keras", category: "data", description: "Define neural networks by combining layers through a high-level API." },
  { slot: "JavaScript", name: "CNN", legend: "CNN", category: "data", description: "Convolutional neural networks learn spatial patterns from images." },
  { slot: "HTML", name: "Arduino", legend: "Ard", category: "hardware", description: "Program microcontrollers to read inputs and control electronic components." },
  { slot: "CSS", name: "Circuit Analysis", legend: "CA", category: "hardware", description: "Determine voltages and currents in electrical networks." },
  { slot: "React", name: "LAN", legend: "LAN", category: "networking", description: "A local area network connects devices within a site." },
  { slot: "Next.js", name: "VPN", legend: "VPN", category: "networking", description: "A virtual private network creates a private connection over a shared network." },
  { slot: "Tailwind CSS", name: "MPLS", legend: "MPLS", category: "networking", description: "Multiprotocol Label Switching forwards traffic along paths using short labels." },
  { slot: "GSAP", name: "Lucide React", legend: "Luc", category: "frontend", description: "Use React components to render consistent line icons." },
  { slot: "Framer Motion", name: "React Icons", legend: "RI", category: "frontend", description: "Bring icons from different collections into a React interface." },
  { slot: "C", name: "React Router", legend: "RR", category: "frontend", description: "Connect URLs to views in a React application." },
  { slot: "Networking", name: "EmailJS", legend: "Mail", category: "frontend", description: "Send form data through a configured email template." },
  { slot: "NumPy", name: "Node.js", legend: "Node", category: "frontend", description: "Run JavaScript services outside the browser." },
  { slot: "Pandas", name: "Express", legend: "Exp", category: "frontend", description: "Organize HTTP requests into routes and middleware." },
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

export function technologyKeys(projectId: string | null, category: Skill["category"] | null = null, alternate = false) {
  const roles = projectId ? projectRoles[projectId] : undefined;
  return skills.map(base => {
    const extra = secondary.find(key => (roles && key.name === "React Router" ? "Next.js" : key.slot) === base.name &&
      (roles ? !!roles[key.name] : category ? category === key.category : alternate));
    const item = extra ?? base;
    return {
      ...item,
      category: categories[item.category],
      description: roles?.[item.name] ?? item.description,
      enabled: roles ? !!roles[item.name] : !category || category === item.category,
      original: extra ? base.legend : undefined,
    };
  });
}
