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
    description: "INTEL-X is an interactive event website for Taskaree — The Smuggler’s Web. It introduces the story through a cinematic scene built in React. Animated SVG flight paths cross a world map while pointer movement shifts the foreground and reveals a masked version of the operative.",
    features: ["Aircraft animated along SVG routes", "Pointer-controlled parallax and scanning effects", "Responsive map and portrait positioning"],
    contribution: "I built the React page and used CSS masking to align two portraits, keeping the operative’s eyes in place during the reveal.",
  },
  "lead-contact": {
    category: "Responsive Web Development — UI/UX Design",
    description: "LEAD Society’s contact page lets visitors send an enquiry without opening an email app. The React form checks required fields and sends the message through EmailJS. It clears the fields when EmailJS confirms submission and preserves the draft if the request fails.",
    features: ["Duplicate submissions blocked while sending", "On-page confirmation after submission", "Direct links to Instagram, LinkedIn and GitHub"],
    contribution: "I built the responsive layout, connected the form to EmailJS and implemented the submission states and animated canvas background.",
  },
  obscura: {
    category: "Cybersecurity Event Platform — Web Development",
    description: "Obscura CTF is a Bollywood-themed Capture the Flag competition for student teams. Its React dashboard guides teams through five acts and a final challenge. Teams can see which checkpoints they’ve solved, which act is open and how much time remains on the shared competition clock.",
    features: ["Sign-in for registered teams", "Four checkpoints per act", "Locked, current and completed act states"],
    contribution: "I redesigned the challenge dashboard and its progress indicators, and integrated LEAD’s branding into the landing page and navigation.",
  },
};

export const studies = projects.map(project => ({ ...project, ...stories[project.id] }));
export const studyParams = () => studies.map(({ id }) => ({ slug: id }));
