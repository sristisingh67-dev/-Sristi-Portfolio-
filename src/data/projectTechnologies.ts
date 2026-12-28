import { categories, skills, type Skill } from "./skills";

// Keep every alternate on a key outside its own category.
const secondary: (Skill & { slot: string })[] = [
  { slot: "C++", name: "TensorFlow", legend: "TF", category: "data", description: "Exploring how a neural network updates its weights during training and how those changes affect the loss." },
  { slot: "Python", name: "Keras", legend: "Keras", category: "data", description: "Learning how layers form a neural network and how training and validation results can reveal overfitting." },
  { slot: "JavaScript", name: "CNN", legend: "CNN", category: "data", description: "Studying how convolutional neural networks detect local patterns in images and use them to distinguish classes." },
  { slot: "HTML", name: "Arduino", legend: "Ard", category: "hardware", description: "Practising microcontroller programming by reading analogue inputs and varying an output in response to a sensor reading." },
  { slot: "CSS", name: "Circuit Analysis", legend: "CA", category: "hardware", description: "Applying Kirchhoff’s laws to calculate branch currents and checking that voltage changes around a closed loop sum to zero." },
  { slot: "React", name: "LAN", legend: "LAN", category: "networking", description: "Studying how Ethernet switches forward frames between devices on a local network using their hardware addresses." },
  { slot: "Next.js", name: "VPN", legend: "VPN", category: "networking", description: "Learning how authentication and encrypted tunnels let remote users access services on a private network." },
  { slot: "Tailwind CSS", name: "MPLS", legend: "MPLS", category: "networking", description: "Exploring how routers forward traffic using labels along a defined path between sites on an enterprise network." },
  { slot: "GSAP", name: "Lucide React", legend: "Luc", category: "frontend", description: "Using a consistent set of icons to distinguish form actions from contact details on the LEAD page." },
  { slot: "Framer Motion", name: "React Icons", legend: "RI", category: "frontend", description: "Pairing social links with recognisable Instagram, LinkedIn and GitHub icons beside the LEAD enquiry form." },
  { slot: "C", name: "React Router", legend: "RR", category: "frontend", description: "Connecting the public rules, team login and challenge screens in Obscura through separate routes in React." },
  { slot: "Networking", name: "EmailJS", legend: "Mail", category: "frontend", description: "Sending the LEAD form through an email template and clearing fields only after the request succeeds." },
  { slot: "NumPy", name: "Node.js", legend: "Node", category: "frontend", description: "In the Obscura team project, Node.js runs the JavaScript server that handles requests from the competition interface." },
  { slot: "Pandas", name: "Express", legend: "Exp", category: "frontend", description: "The Obscura backend uses Express to route requests from the React client to the appropriate event handlers." },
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
    JavaScript: "Turns act and checkpoint data into progress indicators for each team.",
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
