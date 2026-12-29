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
    description: "My degree combines electronics labs with programming and computer architecture. I study how circuits process signals, how processors execute instructions and how software organises data.",
    details: [profile.degree, "Current CGPA: 8.01", "Data structures and artificial intelligence"],
    waveform: "sine", image: null, alt: "",
  },
  {
    id: "internship", channel: "02", category: "Industry Experience", title: "Engineering Beyond the Classroom.",
    name: "NHPC — IT & Communication Division",
    description: "During my internship, I explored enterprise networking and data centre infrastructure. I studied how traffic moves between offices and how remote users connect to internal services.",
    details: ["LAN architecture and switching", "MPLS forwarding and VPN access", "Communication systems and network security basics"],
    waveform: "square", image: null, alt: "",
  },
  {
    id: "societies", channel: "03", category: "Technical Societies", title: "Building with People.",
    name: "LEAD Society and Code Metrics",
    description: "I help organise technical events and workshops with other students. For LEAD, I worked on the form students use to send enquiries and the dashboard teams use to track their progress.",
    details: ["Event planning and team coordination", "LEAD Society contact form", "Obscura CTF dashboard and branding"],
    waveform: "composite", image: null, alt: "",
  },
  {
    id: "applied-learning", channel: "04", category: "Applied Learning", title: "From Data to Discovery.",
    name: "Artificial Intelligence & Machine Learning",
    description: "How do you find groups in unlabelled data? How do you recognise a pattern from labelled examples? I’m studying both questions and would like to explore these applications.",
    details: ["Energy consumption patterns with PCA and K-Means", "Customer segmentation with clustering", "Classifying blood cell images for malaria with CNNs"],
    waveform: "triangle", image: null, alt: "",
  },
  {
    id: "achievements", channel: "05", category: "Achievements", title: "Beyond Technical Boundaries.",
    name: "National-Level Essay Writing Competition Winner",
    description: "Writing essays taught me to choose evidence carefully and anticipate a reader’s questions. I use the same approach when explaining a technical decision to a teammate.",
    details: [], waveform: "pulse", image: null, alt: "",
  },
  {
    id: "certifications", channel: "06", category: "Certifications", title: "Learning Beyond the Curriculum.",
    description: "My learning outside class currently centres on independent study in frontend development and machine learning. I have no completed certifications to list yet.",
    details: [], waveform: "complex", image: null, alt: "",
  },
];
