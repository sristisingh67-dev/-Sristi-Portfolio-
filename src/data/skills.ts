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
  key("C", "C", "languages", "In a linked list, I use pointers to connect nodes and trace what changes when I remove one."),
  key("C++", "C++", "languages", "I use classes to organise data and functions, and queues to process items in the order they arrive."),
  key("Python", "Py", "languages", "Preparing datasets for machine learning by checking missing values, selecting features and comparing distributions before modelling."),
  key("JavaScript", "JS", "languages", "In INTEL-X, JavaScript tracks the pointer. On the LEAD page, it prevents repeat submissions while a request is pending."),
  key("HTML", "HTML", "frontend", "Structuring pages with semantic headings and linking form labels to inputs so visitors can identify each field."),
  key("CSS", "CSS", "frontend", "Using grids, media queries and transitions to adapt layouts and keep controls accessible on smaller screens."),
  key("React", "React", "frontend", "React keeps the laptop and keyboard in sync. Choosing a project changes which technology keys light up."),

  key("Next.js", "Next", "frontend", "Generating a page for each project from shared data and setting a distinct title and description for each route."),
  key("Tailwind CSS", "TW", "frontend", "Using utility classes to adjust spacing, alignment and grid columns across screen sizes in event interfaces."),
  key("Vite", "Vite", "frontend", "Running React projects locally, previewing edits and bundling the JavaScript and styles for a production build."),
  key("GSAP", "GSAP", "design", "Controlling the laptop transition with a timeline that can play forwards or backwards as visitors navigate."),
  key("Framer Motion", "FM", "design", "Coordinating how menus enter and leave the screen and respecting visitors’ preferences for reduced motion."),
  key("Git", "Git", "tools", "Comparing edits before a commit and using branches to keep separate changes easy to review."),
  key("GitHub", "GH", "tools", "Sharing code and reviewing changes with teammates through pull requests, including the Obscura CTF interface updates."),

  key("VS Code", "VS", "tools", "Following references between components and using breakpoints to inspect values as an interface changes state."),
  key("Vercel", "VCL", "tools", "Checking preview builds and deployment logs for frontend projects such as INTEL-X and the LEAD contact page."),
  key("Figma", "Fig", "design", "Prototyping screen layouts and testing how spacing and visual hierarchy guide attention towards the main action."),
  key("Canva", "Canva", "design", "Adapting event graphics for presentations and social posts while keeping dates, titles and registration details legible."),
  key("KiCad", "KiCad", "hardware", "I practise PCB design by drawing a schematic, choosing footprints and checking the spacing between tracks."),
  key("Multisim", "MS", "hardware", "In circuit simulation, I compare calculated voltages with virtual meter readings as I change resistor values."),
  key("Networking", "Net", "networking", "At NHPC, I studied how switches, routers and links between sites connect users to data centre services."),

  key("NumPy", "NP", "data", "Applying numerical operations to arrays, such as scaling measurements before comparing observations with different units."),
  key("Pandas", "PD", "data", "I’m learning to check for missing values and group records to compare averages across a dataset."),
  key("Scikit-learn", "SKL", "data", "Exploring how to fit preprocessing steps on training data and evaluate a model on separate examples."),
  key("PCA", "PCA", "data", "I’m learning how principal component analysis summarises a dataset in fewer dimensions while preserving as much variance as possible."),
  key("K-Means", "K-M", "data", "I’m studying how the choice of cluster count affects which observations K-Means groups together in a dataset."),
  key("DSA", "DSA", "languages", "Implementing stacks, queues and linked lists, then comparing search and sorting algorithms as the input grows."),
];

// Examples describe uses of the technology, not proficiency levels.
export const skillDetails: Record<string, { context?: "Coursework & labs" | "NHPC internship" | "Study focus" | "Team stack"; application: string; concepts: string }> = {
  "C": { application: "Linked lists and memory management", concepts: "Pointers, arrays, allocation" },
  "C++": { application: "Algorithm implementation", concepts: "Classes, templates, STL containers" },
  "Python": { context: "Study focus", application: "Data preparation and automation", concepts: "Functions, iterators, scripting" },
  "JavaScript": { application: "Interactive forms and pointer effects", concepts: "Events, promises, DOM updates" },
  "HTML": { application: "Page landmarks and form structure", concepts: "Semantics, labels, document hierarchy" },
  "CSS": { application: "Responsive layouts and keycap depth", concepts: "Grid, media queries, transforms" },
  "React": { application: "Shared project selection in this portfolio", concepts: "Components, props, state, hooks" },
  "Next.js": { application: "Portfolio case studies in TypeScript", concepts: "App Router, dynamic routes, metadata" },
  "Tailwind CSS": { application: "Responsive component styling", concepts: "Utilities, breakpoints, design tokens" },
  "Vite": { application: "Local previews and production builds", concepts: "ES modules, hot updates, bundling" },
  "GSAP": { application: "The reversible hero-to-laptop transition", concepts: "Timelines, easing, ScrollTrigger" },
  "Framer Motion": { application: "Portfolio menu and notification transitions", concepts: "Variants, presence, gestures" },
  "Git": { application: "Branching and reviewing code changes", concepts: "Commits, diffs, merges" },
  "GitHub": { application: "Repository hosting and team reviews", concepts: "Pull requests, issues, branches" },
  "VS Code": { application: "Editing and debugging applications", concepts: "Breakpoints, extensions, workspaces" },
  "Vercel": { application: "Web deployments and preview builds", concepts: "Build settings, environments, hosting" },
  "Figma": { application: "Interface layouts and prototypes", concepts: "Auto layout, components, variants" },
  "Canva": { application: "Presentation and social graphics", concepts: "Composition, type hierarchy, contrast" },
  "TensorFlow": { context: "Study focus", application: "Model training and evaluation", concepts: "Tensors, gradients, optimisers" },
  "Keras": { context: "Study focus", application: "Neural network prototyping", concepts: "Layers, loss functions, training loops" },
  "CNN": { context: "Study focus", application: "Image classification", concepts: "Filters, feature maps, pooling" },
  "Arduino": { context: "Coursework & labs", application: "Sensor inputs and output control", concepts: "Digital I/O, analogue sampling, PWM" },
  "Circuit Analysis": { context: "Coursework & labs", application: "Solving resistor networks", concepts: "Ohm’s law, Kirchhoff’s laws, nodal analysis" },
  "LAN": { context: "NHPC internship", application: "Local device connectivity", concepts: "Ethernet, switching, addressing" },
  "VPN": { context: "NHPC internship", application: "Remote access to enterprise resources", concepts: "Tunnelling, authentication, encryption" },
  "MPLS": { context: "NHPC internship", application: "Traffic routing between enterprise sites", concepts: "Labels, forwarding, label-switched paths" },
  "KiCad": { context: "Coursework & labs", application: "Schematic capture and PCB routing", concepts: "Symbols, footprints, design rules" },
  "Multisim": { context: "Coursework & labs", application: "Testing circuit behaviour in simulation", concepts: "Virtual instruments, voltage, current" },
  "Networking": { context: "NHPC internship", application: "Introduction to enterprise networks", concepts: "Addressing, routing, protocols" },
  "NumPy": { context: "Study focus", application: "Numerical preprocessing", concepts: "Arrays, broadcasting, vectorisation" },
  "Pandas": { context: "Study focus", application: "Cleaning and summarising datasets", concepts: "DataFrames, joins, grouping" },
  "Scikit-learn": { context: "Study focus", application: "Model training and evaluation", concepts: "Pipelines, train/test splits, metrics" },
  "PCA": { context: "Study focus", application: "Visualising high-dimensional datasets", concepts: "Projection, variance, principal axes" },
  "K-Means": { context: "Study focus", application: "Grouping similar observations", concepts: "Centroids, distance, convergence" },
  "DSA": { application: "Searching, sorting and traversal", concepts: "Complexity, recursion, data structures" },
  "React Router": { context: "Team stack", application: "Navigation between application views", concepts: "Routes, parameters, nested layouts" },
  "EmailJS": { application: "Submitting enquiries from a form", concepts: "Templates, form fields, promises" },
  "Lucide React": { application: "Scalable interface icons", concepts: "SVG, stroke width, component props" },
  "React Icons": { application: "Social profile links", concepts: "Icon libraries, SVG, sizing" },
  "Node.js": { context: "Team stack", application: "Running a JavaScript web server", concepts: "Event loop, modules, asynchronous I/O" },
  "Express": { context: "Team stack", application: "Handling API requests", concepts: "Routes, middleware, HTTP responses" },
};

export const buildIdeas = [
  { name: "Motion study", description: "Design a landing page in Figma, build it with React and choreograph the entrance with GSAP." },
  { name: "Cluster explorer", description: "Clean a dataset with Pandas, group it with K-Means and use PCA to plot the clusters in two dimensions." },
  { name: "Circuit layout", description: "Test a circuit in Multisim, then recreate the schematic in KiCad and route the board." },
];
