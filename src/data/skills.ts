export const categories = {
  languages: "Programming",
  frontend: "Web Development",
  data: "AI & ML",
  hardware: "Electrical Engineering",
  design: "Design & Motion",
  tools: "Developer Tools",
  networking: "Networking",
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
  key("GSAP", "GSAP", "design", "Coordinate motion across multiple elements with timelines, easing and playback controls."),
  key("Framer Motion", "FM", "design", "Animate React components as they enter, leave or move within a layout."),
  key("Git", "Git", "tools", "Track code changes, isolate work on branches and merge revisions."),
  key("GitHub", "GH", "tools", "Share repositories, review pull requests and coordinate changes through issues."),

  key("VS Code", "VS", "tools", "Edit, navigate and debug code in a shared workspace."),
  key("Vercel", "VCL", "tools", "Deploy web applications and preview changes before publishing them."),
  key("Figma", "Fig", "design", "Design interface components and connect screens into interactive prototypes."),
  key("Canva", "Canva", "design", "Combine typography, imagery and layout to create presentation and social graphics."),
  key("KiCad", "KiCad", "hardware", "Draw circuit schematics and turn them into printed circuit board layouts."),
  key("Multisim", "MS", "hardware", "Simulate circuits and inspect voltage and current before building physical hardware."),
  key("Networking", "Net", "networking", "Trace how devices exchange data through addressing, routing and network protocols."),

  key("NumPy", "NP", "data", "Represent numerical data as arrays and perform vectorized calculations."),
  key("Pandas", "PD", "data", "Clean, join and summarize tabular data with DataFrames."),
  key("Scikit-learn", "SKL", "data", "Build preprocessing pipelines, train models and compare their predictions on held-out data."),
  key("PCA", "PCA", "data", "Use principal component analysis to reduce the number of dimensions while retaining as much variance as possible."),
  key("K-Means", "K-M", "data", "Group observations into clusters by iteratively assigning points to their nearest center."),
  key("DSA", "DSA", "languages", "Choose data structures and algorithms by considering time, memory and access patterns."),
];

// Examples describe uses of the technology, not proficiency levels.
export const skillDetails: Record<string, { context?: "Coursework & labs" | "NHPC internship"; application: string; concepts: string }> = {
  "C": { application: "Embedded routines and memory buffers", concepts: "Pointers, arrays, allocation" },
  "C++": { application: "Algorithm implementation", concepts: "Classes, templates, STL containers" },
  "Python": { application: "Data preparation and automation", concepts: "Functions, iterators, scripting" },
  "JavaScript": { application: "Interactive forms and pointer effects", concepts: "Events, promises, DOM updates" },
  "HTML": { application: "Page landmarks and form structure", concepts: "Semantics, labels, document hierarchy" },
  "CSS": { application: "Responsive layouts and keycap depth", concepts: "Grid, media queries, transforms" },
  "React": { application: "Interactive views and form controls", concepts: "Components, props, state, hooks" },
  "Next.js": { application: "Portfolio case study routes", concepts: "App Router, dynamic segments, rendering" },
  "Tailwind CSS": { application: "Responsive component styling", concepts: "Utilities, breakpoints, design tokens" },
  "Vite": { application: "Local previews and production builds", concepts: "ES modules, hot updates, bundling" },
  "GSAP": { application: "Scroll sequences and synchronized motion", concepts: "Timelines, easing, ScrollTrigger" },
  "Framer Motion": { application: "Menu and overlay transitions", concepts: "Variants, presence, gestures" },
  "Git": { application: "Branching and reviewing code changes", concepts: "Commits, diffs, merges" },
  "GitHub": { application: "Repository hosting and team reviews", concepts: "Pull requests, issues, branches" },
  "VS Code": { application: "Editing and debugging applications", concepts: "Breakpoints, extensions, workspaces" },
  "Vercel": { application: "Web deployments and preview builds", concepts: "Build settings, environments, hosting" },
  "Figma": { application: "Interface layouts and prototypes", concepts: "Auto layout, components, variants" },
  "Canva": { application: "Presentation and social graphics", concepts: "Composition, type hierarchy, contrast" },
  "TensorFlow": { context: "Coursework & labs", application: "Model training and evaluation", concepts: "Tensors, gradients, optimizers" },
  "Keras": { context: "Coursework & labs", application: "Neural network prototyping", concepts: "Layers, loss functions, training loops" },
  "CNN": { context: "Coursework & labs", application: "Image classification", concepts: "Filters, feature maps, pooling" },
  "Arduino": { context: "Coursework & labs", application: "Sensor inputs and output control", concepts: "Digital I/O, analog sampling, PWM" },
  "Circuit Analysis": { context: "Coursework & labs", application: "Solving resistor networks", concepts: "Ohm’s law, Kirchhoff’s laws, nodal analysis" },
  "LAN": { context: "NHPC internship", application: "Local device connectivity", concepts: "Ethernet, switching, addressing" },
  "VPN": { context: "NHPC internship", application: "Remote access to enterprise resources", concepts: "Tunneling, authentication, encryption" },
  "MPLS": { context: "NHPC internship", application: "Traffic routing between enterprise sites", concepts: "Labels, forwarding, label-switched paths" },
  "KiCad": { context: "Coursework & labs", application: "Schematic capture and PCB routing", concepts: "Symbols, footprints, design rules" },
  "Multisim": { context: "Coursework & labs", application: "Testing circuit behavior in simulation", concepts: "Virtual instruments, voltage, current" },
  "Networking": { context: "NHPC internship", application: "Introduction to enterprise networks", concepts: "Addressing, routing, protocols" },
  "NumPy": { application: "Numerical preprocessing", concepts: "Arrays, broadcasting, vectorization" },
  "Pandas": { application: "Cleaning and summarizing datasets", concepts: "DataFrames, joins, grouping" },
  "Scikit-learn": { application: "Model training and evaluation", concepts: "Pipelines, train/test splits, metrics" },
  "PCA": { application: "Visualizing high-dimensional datasets", concepts: "Projection, variance, principal axes" },
  "K-Means": { application: "Grouping similar observations", concepts: "Centroids, distance, convergence" },
  "DSA": { application: "Searching, sorting and traversal", concepts: "Complexity, recursion, data structures" },
  "React Router": { application: "Navigation between application views", concepts: "Routes, parameters, nested layouts" },
  "EmailJS": { application: "Submitting enquiries from a form", concepts: "Templates, form fields, promises" },
  "Lucide React": { application: "Scalable interface icons", concepts: "SVG, stroke width, component props" },
  "React Icons": { application: "Social profile links", concepts: "Icon libraries, SVG, sizing" },
  "Node.js": { application: "Running a JavaScript web server", concepts: "Event loop, modules, asynchronous I/O" },
  "Express": { application: "Handling API requests", concepts: "Routes, middleware, HTTP responses" },
};

export const buildIdeas = [
  { name: "Motion study", description: "Design a landing page in Figma, build it with React and choreograph the entrance with GSAP." },
  { name: "Cluster explorer", description: "Clean a dataset with Pandas, group it with K-Means and use PCA to plot the clusters in two dimensions." },
  { name: "Circuit layout", description: "Test a circuit in Multisim, then recreate the schematic in KiCad and route the board." },
];
