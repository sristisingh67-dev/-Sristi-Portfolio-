export const categories = {
  languages: "Programming languages",
  frontend: "Frontend development",
  tools: "Development tools",
  design: "Design",
  hardware: "Electronics & networks",
  data: "Data science",
  algorithms: "Computer science",
};

export interface Skill {
  name: string;
  legend: string;
  category: keyof typeof categories;
  description: string;
}

function key(name: string, legend: string, category: Skill["category"], description: string): Skill {
  return { name, legend, category, description };
}

// Physical key order, read left to right.
export const skills = [
  key("C", "C", "languages", "Control memory directly with pointers and build low-level programs for hardware and systems."),
  key("C++", "C++", "languages", "Use classes, templates and standard containers to implement efficient algorithms."),
  key("Python", "Py", "languages", "Automate repetitive tasks and turn raw data into reusable analysis scripts."),
  key("JavaScript", "JS", "languages", "Respond to user input, update page content and fetch data in the browser."),
  key("HTML", "HTML", "frontend", "Give pages a meaningful structure with headings, landmarks and accessible forms."),
  key("CSS", "CSS", "frontend", "Shape responsive layouts, typography and visual depth with styles and transforms."),
  key("React", "React", "frontend", "Build interactive interfaces from reusable components that respond to state changes."),

  key("Next.js", "Next", "frontend", "Organize React pages with file-based routing and combine server rendering with browser interactions."),
  key("Tailwind CSS", "TW", "frontend", "Compose layouts and responsive styles with utility classes and shared design tokens."),
  key("Vite", "Vite", "frontend", "Run a fast local development server and bundle frontend code for deployment."),
  key("GSAP", "GSAP", "frontend", "Coordinate motion across multiple elements with timelines, easing and playback controls."),
  key("Framer Motion", "FM", "frontend", "Animate React components as they enter, leave or move within a layout."),
  key("Git", "Git", "tools", "Track code changes, isolate work on branches and merge revisions."),
  key("GitHub", "GH", "tools", "Share repositories, review pull requests and coordinate changes through issues."),

  key("VS Code", "VS", "tools", "Edit, navigate and debug code in a shared workspace."),
  key("Vercel", "VCL", "tools", "Deploy web applications and preview changes before publishing them."),
  key("Figma", "Fig", "design", "Design interface components and connect screens into interactive prototypes."),
  key("Canva", "Canva", "design", "Combine typography, imagery and layout to create presentation and social graphics."),
  key("KiCad", "KiCad", "hardware", "Draw circuit schematics and turn them into printed circuit board layouts."),
  key("Multisim", "MS", "hardware", "Simulate circuits and inspect voltage and current before building physical hardware."),
  key("Networking", "Net", "hardware", "Trace how devices exchange data through addressing, routing and network protocols."),

  key("NumPy", "NP", "data", "Represent numerical data as arrays and perform vectorized calculations."),
  key("Pandas", "PD", "data", "Clean, join and summarize tabular data with DataFrames."),
  key("Scikit-learn", "SKL", "data", "Build preprocessing pipelines, train models and compare their predictions on held-out data."),
  key("PCA", "PCA", "data", "Use principal component analysis to reduce the number of dimensions while retaining as much variance as possible."),
  key("K-Means", "K-M", "data", "Group observations into clusters by iteratively assigning points to their nearest center."),
  key("DSA", "DSA", "algorithms", "Choose data structures and algorithms by considering time, memory and access patterns."),
];

export const buildIdeas = [
  { name: "Motion study", description: "Design a landing page in Figma, build it with React and choreograph the entrance with GSAP." },
  { name: "Cluster explorer", description: "Clean a dataset with Pandas, group it with K-Means and use PCA to plot the clusters in two dimensions." },
  { name: "Circuit layout", description: "Test a circuit in Multisim, then recreate the schematic in KiCad and route the board." },
];
