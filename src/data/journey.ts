import { profile } from "./profile";

export type Experience = {
  id: string;
  channel: string;
  category: string;
  title: string;
  name?: string;
  description: string;
  details: string[];
  waveform: "sine" | "square" | "composite" | "triangle" | "pulse" | "complex";
  image: string | null;
  alt: string;
  date?: string;
  document?: string;
};

// Set image to /assets/journey/<id>.webp and supply descriptive alt text once available.
export const journey: Experience[] = [
  {
    id: "education", channel: "01", category: "Education", title: "The Engineering Foundation.",
    name: profile.institution,
    description: "In a circuit lab, I can measure how a signal changes. In computer architecture, I study how a processor handles the instructions that act on that data.",
    details: [profile.degree, "Current CGPA: 8.01", "Programming, data structures and artificial intelligence"],
    waveform: "sine", image: null, alt: "",
  },
  {
    id: "internship", channel: "02", category: "Industry Experience", title: "Engineering Beyond the Classroom.",
    name: "NHPC — IT & Communication Division",
    description: "During my internship, I studied how an enterprise network connects local devices, links offices and gives remote users access to services in a data centre.",
    details: ["LAN architecture and switching", "MPLS forwarding and VPN access", "Communication systems and network security basics"],
    waveform: "square", image: null, alt: "",
  },
  {
    id: "societies", channel: "03", category: "Technical Societies", title: "Building with People.",
    name: "LEAD Society and Code Metrics",
    description: "Working with other students taught me to think about events from a participant’s perspective. For LEAD, that meant making it easier to send enquiries and follow competition progress.",
    details: ["Technical events and workshops", "LEAD Society contact form", "Obscura CTF dashboard and branding"],
    waveform: "composite", image: null, alt: "",
  },
  {
    id: "applied-learning", channel: "04", category: "Applied Learning", title: "From Data to Discovery.",
    name: "Artificial Intelligence & Machine Learning",
    description: "I’m studying when to use clustering and when to use classification. Three applications I want to explore involve energy data, customer records and microscope images.",
    details: ["Energy consumption patterns with PCA and K-Means", "Customer segmentation with clustering", "Classifying blood cell images for malaria with CNNs"],
    waveform: "triangle", image: null, alt: "",
  },
  {
    id: "achievements", channel: "05", category: "Achievements", title: "Beyond Technical Boundaries.",
    name: "National-Level Essay Writing Competition Winner",
    description: "I enjoy the discipline of making a case in writing. It makes me ask which details support an argument and what a reader needs to know first.",
    details: [], waveform: "pulse", image: null, alt: "",
  },
  {
    id: "certifications", channel: "06", category: "Certifications", title: "Learning Beyond the Curriculum.",
    description: "My independent study follows questions from my projects. For INTEL-X, I explored how CSS masking can reveal part of an image while keeping two portraits aligned.",
    details: [], waveform: "complex", image: null, alt: "",
  },
];
