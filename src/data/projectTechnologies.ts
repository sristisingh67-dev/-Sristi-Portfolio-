import { categories, skills, type Skill } from "./skills";

// Keep every alternate on a key outside its own category.
const secondary: (Skill & { slot: string })[] = [
  { slot: "C++", name: "TensorFlow", legend: "TF", category: "data", description: "Track how a model’s loss changes as gradients update its parameters." },
  { slot: "Python", name: "Keras", legend: "Keras", category: "data", description: "Connect layers, choose a loss function and compare training results with validation results." },
  { slot: "JavaScript", name: "CNN", legend: "CNN", category: "data", description: "Use convolution filters to detect local image patterns and pooling to reduce feature-map size." },
  { slot: "HTML", name: "Arduino", legend: "Ard", category: "hardware", description: "Read an analogue input and vary the duty cycle of an output in response." },
  { slot: "CSS", name: "Circuit Analysis", legend: "CA", category: "hardware", description: "Apply Kirchhoff’s laws to find branch currents and check the voltage drop across each resistor." },
  { slot: "React", name: "LAN", legend: "LAN", category: "networking", description: "Trace how an Ethernet switch connects devices on the same local network." },
  { slot: "Next.js", name: "VPN", legend: "VPN", category: "networking", description: "Follow how an authenticated tunnel carries traffic to a remote private network." },
  { slot: "Tailwind CSS", name: "MPLS", legend: "MPLS", category: "networking", description: "Trace how routers use labels to forward traffic between sites on an enterprise network." },
  { slot: "GSAP", name: "Lucide React", legend: "Luc", category: "frontend", description: "Use the same stroke and size settings for icons across a set of controls." },
  { slot: "Framer Motion", name: "React Icons", legend: "RI", category: "frontend", description: "Match social links to their brand marks using icons from a shared React library." },
  { slot: "C", name: "React Router", legend: "RR", category: "frontend", description: "Map a URL to a page and share navigation across related views." },
  { slot: "Networking", name: "EmailJS", legend: "Mail", category: "frontend", description: "Map named form fields to an email template and handle the result of the request." },
  { slot: "NumPy", name: "Node.js", legend: "Node", category: "frontend", description: "Run server-side JavaScript to process requests and wait for data without blocking other tasks." },
  { slot: "Pandas", name: "Express", legend: "Exp", category: "frontend", description: "Group related endpoints and apply shared middleware before a route handles the request." },
];

// Keyed by the stable project IDs in public/projects/projects.json.
export const projectRoles: Record<string, Record<string, string>> = {
  "intel-x": {
    JavaScript: "Tracks the pointer and updates the reveal mask over the hero artwork.",
    HTML: "Sets the browser tab title and provides the root element for the React page.",
    CSS: "Animates the map nodes, floating particles and scanning lines.",
    React: "Composes the event hero, world map, flight routes and navigation.",
    "Tailwind CSS": "Positions the map layers and adjusts navigation spacing across screen sizes.",
    Vite: "Builds the landing page with the React and Tailwind CSS plugins.",
    Vercel: "Serves the built event page and its map and portrait assets.",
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
    Vercel: "Serves the contact form and its compiled browser code.",
  },
  obscura: {
    JavaScript: "Maps the event’s act data to the titles displayed on the landing page.",
    HTML: "Provides the document shell and root element for the event interface.",
    CSS: "Defines page transitions and the stamp and projector animations.",
    React: "Renders the team access form and displays each act’s progress in the challenge dashboard.",
    "React Router": "Connects the landing page, rules, login, mission map and challenge views.",
    "Tailwind CSS": "Arranges the act cards in a responsive grid that expands to five columns.",
    Vite: "Bundles the event client with the React and Tailwind CSS plugins.",
    "Node.js": "Runs the server entry point that starts the event’s HTTP service.",
    Express: "Parses JSON requests and routes them to the event API handlers.",
    Vercel: "The deployment entry point wraps the Express API in a single Vercel function.",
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
      enabled: roles ? !!roles[item.name] : !category || category === item.category,
      original: extra ? base.legend : undefined,
    };
  });
}
