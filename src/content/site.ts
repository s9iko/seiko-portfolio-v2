/**
 * All copy, links and project data live here.
 * Replace the placeholders below; no component needs to change.
 */

export type ProjectImage = {
  /** Path inside /public. Around 1920px wide works best. Shown in its own colours. */
  src: string;
  /** Describe the image for screen readers. Leave empty while it is a placeholder. */
  alt: string;
  /** Optional line shown under the image. */
  caption?: string;
  /** "contain" shows the original file whole and untouched, for app screenshots. The default fills the frame. */
  fit?: "cover" | "contain";
};

export type CaseStudySection = {
  heading: string;
  body?: string;
  /** Optional list, such as features or technologies. Shown after the body. */
  points?: { label: string; text: string }[];
};

export type Project = {
  /** Unique, lowercase, no spaces. Gives the case study its own link: /projects?project=slug */
  slug: string;
  title: string;
  /** One sentence, shown on the card. */
  description: string;
  /** Groups projects in the catalog. A filter appears for every category in use. */
  category: string;
  year: string;
  /** What you did on the project. */
  role: string;
  /** Shows the project on the home page as well as in the catalog. Four fill the layout. */
  featured?: boolean;
  /** Technologies shown on the card. Four or fewer read best. */
  tags?: string[];
  /** Cover image for the card, inside /public. Greyscale until the card is hovered. */
  image: string;
  /** Describe the image for screen readers. Leave empty while it is a placeholder. */
  imageAlt: string;
  /** Optional part of the cover to keep in view when the card crops it, as "across down". Centred by default. */
  imagePosition?: string;
  /** Close-ups for the carousel, in order. Any number works; one hides the controls. */
  gallery: ProjectImage[];
  /** Case study sections, in order. Add, remove or rename them freely. */
  caseStudy: CaseStudySection[];
  /** Optional live URL. Adds a button to the case study when set. */
  href?: string;
  /** Optional source code URL. Adds a button to the case study when set. */
  repository?: string;
};

export type SocialLink = {
  label: "Email" | "GitHub" | "LinkedIn" | "Facebook" | "Instagram";
  /** Leave empty until you have the URL. Use "mailto:you@domain.com" for email. */
  href: string;
  /** Text shown beside the label, e.g. "@handle". */
  handle: string;
};

export type Experience = {
  organisation: string;
  period: string;
  role: string;
  points: string[];
};

export const site = {
  name: "Vaughn Torreno",
  role: "Full Stack Developer",
  location: "Manila, Philippines",
  description:
    "Vaughn Torreno is a full-stack developer and designer based in Manila, Philippines.",
  /** Put the PDF in /public and set this to "/resume.pdf". */
  resume: "",
};

export const navigation = [
  { id: "projects", label: "Projects" },
  { id: "about", label: "About Me" },
  { id: "contact", label: "Contact Me" },
];

/** Stand-in copy. Delete once every project has its own case study. */
const placeholderCaseStudy: Project["caseStudy"] = [
  { heading: "Overview", body: "What the project is, who it is for, and what it helps them do." },
  { heading: "The problem", body: "What was slow, missing or frustrating before this project existed." },
  { heading: "The solution", body: "What you built, and the decisions that shaped how it works." },
  { heading: "Technologies used", points: [{ label: "Frontend", text: "Technology, Technology" }] },
  { heading: "The result", body: "What changed once people used it, and what you learned along the way." },
];

/** Newest first. The catalog and the home page both follow this order. */
export const projects: Project[] = [
  {
    slug: "trackify",
    title: "Trackify",
    description:
      "A project management platform that brings an engineering team's projects, schedules, tasks and workloads into one place.",
    category: "Professional",
    year: "2026",
    role: "Full Stack Developer",
    featured: true,
    tags: ["Next.js", "TypeScript", "Express.js", "PostgreSQL"],
    image: "/projects/trackify-dashboard.jpg",
    imageAlt: "The Trackify dashboard, with project counts, a status chart and engineer workloads.",
    imagePosition: "28% 50%",
    gallery: [
      {
        src: "/projects/trackify-dashboard.jpg",
        alt: "The Trackify dashboard: project counts, a status chart, engineer workload and a list of projects needing attention.",
        caption: "Project health and workloads",
        fit: "contain",
      },
      {
        src: "/projects/trackify-projects.jpg",
        alt: "A searchable table of projects with filters, dates and a status for each.",
        caption: "Searchable project list",
        fit: "contain",
      },
      {
        src: "/projects/trackify-timeline.jpg",
        alt: "A Gantt timeline by work week, with a coloured bar for each project grouped by engineer.",
        caption: "Gantt timeline by engineer",
        fit: "contain",
      },
      {
        src: "/projects/trackify-progress.jpg",
        alt: "A project’s task list, with four of five tasks checked and progress at 80 percent.",
        caption: "Task list and progress",
        fit: "contain",
      },
      {
        src: "/projects/trackify-notes.jpg",
        alt: "Tabbed project notes holding text, checkboxes and screenshots.",
        caption: "Notes with checklists and images",
        fit: "contain",
      },
      {
        src: "/projects/trackify-requests.jpg",
        alt: "A table of project requests, each approved, pending or declined.",
        caption: "Project and date requests",
        fit: "contain",
      },
      {
        src: "/projects/trackify-teams.jpg",
        alt: "A team page listing its admins and members with their roles.",
        caption: "Teams, admins and members",
        fit: "contain",
      },
    ],
    caseStudy: [
      {
        heading: "Overview",
        body: "Trackify is a full-stack project management platform built for engineering teams to centralize project tracking, scheduling, tasks, workloads and reporting. It was developed through iterative feedback and deployed for internal use.",
      },
      {
        heading: "Key features",
        points: [
          { label: "Project management", text: "Create, assign, track and manage projects throughout their lifecycle." },
          { label: "Interactive Gantt timeline", text: "Visualize project schedules, deadlines, extensions and workloads." },
          { label: "Task management", text: "Organize project tasks with drag-and-drop reordering." },
          { label: "Project notes", text: "Create multi-page project notes with image support." },
          { label: "Role-based access", text: "Separate Admin and Engineer permissions and workflows." },
          { label: "Dashboard and reports", text: "Monitor deadlines, workloads and project status, and generate reports." },
          { label: "Notifications and history", text: "Track important project updates, status changes, assignments and extensions." },
        ],
      },
      {
        heading: "Technologies used",
        points: [
          { label: "Frontend", text: "Next.js, React.js, TypeScript" },
          { label: "Backend", text: "Node.js, Express.js" },
          { label: "Database", text: "PostgreSQL" },
          { label: "ORM", text: "Prisma" },
          { label: "Deployment", text: "PM2, internal Windows Server" },
          { label: "Version control", text: "Git, GitHub" },
        ],
      },
      {
        heading: "Outcome",
        body: "Successfully developed and deployed as an internal engineering platform, giving the team a centralized way to manage projects, timelines, tasks, workloads and reporting.",
      },
    ],
  },
  {
    slug: "chiquis-garden",
    title: "Chiqui's Garden",
    description:
      "An online plant shop with secure payments, live order updates and dashboards for running the store.",
    category: "Academic",
    year: "2025",
    role: "Full Stack Developer",
    featured: true,
    tags: ["React.js", "Node.js", "Express.js", "MongoDB"],
    image: "/projects/chiquis-garden-home.jpg",
    imageAlt: "The Chiqui's Garden home page, with the headline Fresh Finds Waiting for You.",
    imagePosition: "20% 50%",
    gallery: [
      {
        src: "/projects/chiquis-garden-home.jpg",
        alt: "The Chiqui's Garden home page, with the headline Fresh Finds Waiting for You beside the shop's leaf logo.",
        caption: "Home page",
        fit: "contain",
      },
      {
        src: "/projects/chiquis-garden-categories.jpg",
        alt: "Four category cards for indoor plants, soil, pots and stones, framed by illustrated leaves.",
        caption: "Shop by category",
        fit: "contain",
      },
      {
        src: "/projects/chiquis-garden-shop.jpg",
        alt: "The shop page: a grid of potted plants with ratings and prices, beside collection, category and sorting filters.",
        caption: "Catalog with search and filters",
        fit: "contain",
      },
      {
        src: "/projects/chiquis-garden-cart.jpg",
        alt: "A shopping cart with two plants, quantity controls and an order summary.",
        caption: "Cart and order summary",
        fit: "contain",
      },
      {
        src: "/projects/chiquis-garden-orders.jpg",
        alt: "An order history page, with one order marked payment confirmed and another completed.",
        caption: "Order history and status",
        fit: "contain",
      },
    ],
    caseStudy: [
      {
        heading: "Overview",
        body: "Chiqui's Garden is a modern, responsive e-commerce platform for a plant nursery business. This capstone project covers the full stack, from the storefront design to the backend, with real-time features and secure payment processing.",
      },
      {
        heading: "Customer experience",
        points: [
          { label: "Product catalog", text: "Browse plants and gardening supplies with search, filters and categories." },
          { label: "Cart and checkout", text: "Persistent cart, quantity management and a secure checkout process." },
          { label: "Delivery and rewards", text: "Dynamic delivery calculations and a loyalty rewards system." },
          { label: "Interactive interface", text: "Animated with Framer Motion, and designed mobile-first for all devices." },
        ],
      },
      {
        heading: "Store management",
        points: [
          { label: "Admin dashboards", text: "Manage inventory, process orders and view business analytics." },
          { label: "Real-time monitoring", text: "Instant order updates and admin notifications through Socket.IO." },
        ],
      },
      {
        heading: "Backend and infrastructure",
        points: [
          { label: "RESTful API", text: "Built with Node.js and Express on a complex MongoDB schema." },
          { label: "Reliable payments", text: "PayMongo with webhook verification, and a background worker that retries payments to reduce failures." },
          { label: "Secure authentication", text: "JWT-based sign-in with bcrypt password hashing and custom middleware." },
          { label: "Image optimization", text: "Cloudinary stores and delivers product images efficiently." },
        ],
      },
      {
        heading: "Technologies used",
        points: [
          { label: "Frontend", text: "React.js, Framer Motion" },
          { label: "Backend", text: "Node.js, Express.js" },
          { label: "Database", text: "MongoDB" },
          { label: "Real-time", text: "Socket.IO" },
          { label: "Authentication", text: "JWT, bcrypt" },
          { label: "Payments", text: "PayMongo" },
          { label: "Images", text: "Cloudinary" },
          { label: "Hosting", text: "Vercel" },
        ],
      },
      {
        heading: "Outcome",
        body: "Chiqui's Garden was deployed to production as a fully functional platform, serving customers and handling real transactions. It managed complex inventory and gave admins real-time monitoring, and the payment retry worker significantly improved transaction reliability.",
      },
    ],
    // Add the live URL as `href` once the shop is back online. chiquis-garden.shop is a parked domain.
  },
  {
    slug: "project-3",
    title: "Project Title",
    description: "A short description of the project goes here.",
    category: "Academic",
    year: "Year",
    role: "Your role",
    featured: true,
    tags: ["Technology", "Technology"],
    image: "/projects/monolith-3.webp",
    imageAlt: "",
    gallery: [
      { src: "/projects/monolith-3.webp", alt: "", caption: "What this close-up shows." },
      { src: "/projects/monolith-4.webp", alt: "", caption: "What this close-up shows." },
      { src: "/projects/monolith-1.webp", alt: "", caption: "What this close-up shows." },
      { src: "/projects/monolith-2.webp", alt: "", caption: "What this close-up shows." },
    ],
    caseStudy: placeholderCaseStudy,
  },
  {
    slug: "project-4",
    title: "Project Title",
    description: "A short description of the project goes here.",
    category: "Personal",
    year: "Year",
    role: "Your role",
    featured: true,
    tags: ["Technology", "Technology"],
    image: "/projects/monolith-4.webp",
    imageAlt: "",
    gallery: [
      { src: "/projects/monolith-4.webp", alt: "", caption: "What this close-up shows." },
      { src: "/projects/monolith-1.webp", alt: "", caption: "What this close-up shows." },
      { src: "/projects/monolith-2.webp", alt: "", caption: "What this close-up shows." },
      { src: "/projects/monolith-3.webp", alt: "", caption: "What this close-up shows." },
    ],
    caseStudy: placeholderCaseStudy,
  },
];

export const about = [
  "Hey! I'm Vaughn (or just Von), a full-stack developer and designer who loves turning ideas into reality.",
  "I focus on building web applications that don't just look good on a screen, but get put to real use every day. My goal is always the same: keep it simple, make it reliable, and create an experience people actually enjoy.",
];

/** Newest first: the timeline reads downwards from the latest role. */
export const experience: Experience[] = [
  {
    organisation: "Analog Devices",
    period: "March – June 2026",
    role: "Intern",
    points: [
      "Developed and deployed a full-stack internal Project Tracker system enabling engineering teams to efficiently manage project lifecycles, requests, and workflows.",
      "Gathered requirements directly from engineers and translated feedback into system enhancements.",
      "Refined an existing ticketing system by implementing enhancements based on user feedback.",
    ],
  },
  {
    organisation: "De La Salle University\u00a0– Dasmariñas",
    period: "2022 – 2026",
    role: "Student",
    points: [
      "Bachelor of Science in Information Technology.",
      "Dean's Lister | GPA: 3.60 / 4.00.",
    ],
  },
];

export const socials: SocialLink[] = [
  { label: "Email", href: "", handle: "Add your email" },
  { label: "GitHub", href: "", handle: "Add your profile" },
  { label: "LinkedIn", href: "", handle: "Add your profile" },
  { label: "Facebook", href: "", handle: "Add your profile" },
  { label: "Instagram", href: "", handle: "Add your profile" },
];
