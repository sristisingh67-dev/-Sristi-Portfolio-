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
  key("C", "C", "languages", "Read a sensor buffer byte by byte and use pointers to update values in place."),
  key("C++", "C++", "languages", "Choose a vector for indexed data or a queue when items must be processed in order."),
  key("Python", "Py", "languages", "Turn repeated data-cleaning steps into a script that checks and reshapes each input file."),
  key("JavaScript", "JS", "languages", "Handle a click, wait for a request and update the interface when the result arrives."),
  key("HTML", "HTML", "frontend", "Connect labels to form fields and organise the page so keyboard users can navigate it."),
  key("CSS", "CSS", "frontend", "Use grid tracks and breakpoints to keep controls aligned as the viewport changes."),
  key("React", "React", "frontend", "Keep a form or dashboard in sync by deriving the visible interface from its current state."),

  key("Next.js", "Next", "frontend", "Render project pages from a route parameter and keep interactive playback controls in the browser."),
  key("Tailwind CSS", "TW", "frontend", "Apply shared spacing and breakpoint rules to components without duplicating layout styles."),
  key("Vite", "Vite", "frontend", "Preview component changes locally and bundle the same application for deployment."),
  key("GSAP", "GSAP", "design", "Sequence a reveal, pause at a chosen frame and reverse the motion on user input."),
  key("Framer Motion", "FM", "design", "Coordinate the entry and exit of a menu or notification as React mounts and removes it."),
  key("Git", "Git", "tools", "Isolate a change on a branch and inspect the diff before merging it."),
  key("GitHub", "GH", "tools", "Review a proposed change alongside its commits and discuss specific lines in a pull request."),

  key("VS Code", "VS", "tools", "Trace a component through its references and pause execution to inspect changing values."),
  key("Vercel", "VCL", "tools", "Check a deployment preview and its build logs before publishing a change."),
  key("Figma", "Fig", "design", "Test how a layout responds to longer labels using reusable components and auto layout."),
  key("Canva", "Canva", "design", "Adapt a visual identity to slide layouts and social graphics while keeping the hierarchy consistent."),
  key("KiCad", "KiCad", "hardware", "Connect symbols in a schematic, assign footprints and check the routed board against design rules."),
  key("Multisim", "MS", "hardware", "Compare a calculated voltage with a virtual meter reading as component values change."),
  key("Networking", "Net", "networking", "Follow the path from a local device through a switch and router to another network."),

  key("NumPy", "NP", "data", "Scale a column of measurements using array operations instead of a loop over individual readings."),
  key("Pandas", "PD", "data", "Join tables on a shared identifier and group records to compare totals or averages."),
  key("Scikit-learn", "SKL", "data", "Fit preprocessing steps on training data and evaluate predictions on a separate test set."),
  key("PCA", "PCA", "data", "Project a dataset onto two principal components to inspect patterns across many variables."),
  key("K-Means", "K-M", "data", "Group similar observations and compare how the clusters change with the number of centres."),
  key("DSA", "DSA", "languages", "Compare the cost of looking up a value in a list, a sorted array or a hash table."),
];

// Examples describe uses of the technology, not proficiency levels.
export const skillDetails: Record<string, { context?: "Coursework & labs" | "NHPC internship"; application: string; concepts: string }> = {
  "C": { application: "Embedded routines and memory buffers", concepts: "Pointers, arrays, allocation" },
  "C++": { application: "Algorithm implementation", concepts: "Classes, templates, STL containers" },
  "Python": { application: "Data preparation and automation", concepts: "Functions, iterators, scripting" },
  "JavaScript": { application: "Interactive forms and pointer effects", concepts: "Events, promises, DOM updates" },
  "HTML": { application: "Page landmarks and form structure", concepts: "Semantics, labels, document hierarchy" },
  "CSS": { application: "Responsive layouts and keycap depth", concepts: "Grid, media queries, transforms" },
  "React": { application: "Shared project selection in this portfolio", concepts: "Components, props, state, hooks" },
  "Next.js": { application: "Portfolio case study routes", concepts: "App Router, dynamic segments, rendering" },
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
