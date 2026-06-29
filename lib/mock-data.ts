import { ResumeData, UserProfile } from "./types";

// Generic placeholder profile — replace with real user data once auth is wired up
export const MOCK_PROFILE: UserProfile = {
  name: "Alex Johnson",
  email: "alex.johnson@example.com",
  phone: "+1 (555) 000-1234",
  location: "San Francisco, CA",
  linkedin: "linkedin.com/in/alexjohnson",
  website: "alexjohnson.dev",
  summary:
    "Final-year Computer Science student with hands-on experience building full-stack web applications. Proficient in React, Node.js, and Python. Passionate about solving real-world problems through clean, scalable code.",
};

export const MOCK_RESUME: ResumeData = {
  id: "sample-resume-id",
  title: "My Software Engineer Resume",
  updatedAt: new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }),
  template: "modern",
  themeColor: "#000000",
  fontFamily: "font-sans",
  fontSize: "md",
  headerAlign: "left",
  personalInfo: {
    name: "Alex Johnson",
    email: "alex.johnson@example.com",
    phone: "+1 (555) 000-1234",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/alexjohnson",
    website: "alexjohnson.dev",
    summary:
      "Final-year Computer Science student with hands-on experience building full-stack web applications. Proficient in React, Node.js, and Python. Passionate about solving real-world problems through clean, scalable code.",
  },
  sections: [
    {
      id: "experience",
      type: "experience",
      title: "Work Experience",
      enabled: true,
      items: [
        {
          id: "exp-1",
          title: "Software Engineering Intern",
          subtitle: "Acme Corp",
          startDate: "May 2025",
          endDate: "Present",
          location: "San Francisco, CA",
          description:
            "Built a real-time analytics dashboard using React and D3.js serving 5K+ daily users\nOptimized REST APIs with Redis caching, reducing average response time by 35%\nCollaborated with a 6-person agile team across two-week sprint cycles",
        },
        {
          id: "exp-2",
          title: "Frontend Developer Intern",
          subtitle: "Startup Labs",
          startDate: "Jun 2024",
          endDate: "Aug 2024",
          location: "Remote",
          description:
            "Developed reusable component library adopted by 3 product teams\nMigrated legacy jQuery codebase to React, improving load time by 50%\nWrote unit tests with Jest achieving 90% code coverage",
        },
      ],
    },
    {
      id: "education",
      type: "education",
      title: "Education",
      enabled: true,
      items: [
        {
          id: "edu-1",
          title: "B.S. in Computer Science",
          subtitle: "State University",
          startDate: "Aug 2021",
          endDate: "May 2025",
          location: "GPA: 3.8 / 4.0",
          description: "",
        },
      ],
    },
    {
      id: "skills",
      type: "skills",
      title: "Skills",
      enabled: true,
      items: [
        {
          id: "skills-item",
          title: "Technical Skills",
          description:
            "JavaScript, TypeScript, React, Node.js, Python, PostgreSQL, Git, Docker, Tailwind CSS, REST APIs",
        },
      ],
    },
    {
      id: "projects",
      type: "projects",
      title: "Projects",
      enabled: true,
      items: [
        {
          id: "proj-1",
          title: "CollabNote",
          subtitle: "React, Node.js, Socket.io, PostgreSQL, OpenAI API",
          url: "github.com/alexjohnson/collabnote",
          description:
            "A collaborative note-taking platform with real-time editing, AI-powered summaries, and 200+ active users.",
        },
        {
          id: "proj-2",
          title: "BudgetCLI",
          subtitle: "Node.js, TypeScript, SQLite, Chart.js",
          url: "github.com/alexjohnson/budget-cli",
          description:
            "A command-line budget tracker with monthly visualizations and CSV export. Published on npm with 300+ downloads.",
        },
      ],
    },
    {
      id: "certifications",
      type: "certifications",
      title: "Certifications",
      enabled: true,
      items: [
        {
          id: "cert-1",
          title: "AWS Cloud Practitioner",
          subtitle: "Amazon Web Services",
          startDate: "Jan 2025",
          description: "",
        },
        {
          id: "cert-2",
          title: "Meta Front-End Developer",
          subtitle: "Coursera / Meta",
          startDate: "Sep 2024",
          description: "",
        },
      ],
    },
  ],
};
