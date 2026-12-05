import { ResumeData, UserProfile } from "./types";
import { DESIGN_DEFAULTS } from "./resume/design";

// Generic placeholder profile used until the user edits their own
export const MOCK_PROFILE: UserProfile = {
  name: "Alex Johnson",
  headline: "Full-stack Software Engineer",
  email: "alex.johnson@example.com",
  phone: "+1 (555) 000-1234",
  location: "San Francisco, CA",
  linkedin: "linkedin.com/in/alexjohnson",
  github: "github.com/alexjohnson",
  website: "",
  links: [],
  summary:
    "Final-year Computer Science student with hands-on experience building full-stack web applications. Proficient in **React**, **Node.js** and **Python**. Enjoys solving real problems with clean, scalable code.",
};

export const MOCK_RESUME: ResumeData = {
  id: "sample-resume-id",
  title: "My Software Engineer Resume",
  updatedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
  // New resumes start from these: Classic, in Ink (the black accent), set in Classic's own serif.
  template: "classic",
  themeColor: "#111827",
  ...DESIGN_DEFAULTS,
  fontFamily: "source-serif",
  headerAlign: "left",
  personalInfo: { ...MOCK_PROFILE },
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
            "Built a real-time analytics dashboard in React and D3.js used by **5,000+ daily users**\nCut average API response time by **35%** with Redis caching on the busiest endpoints\nShipped 12 features with a 6-person agile team across two-week sprints",
        },
        {
          id: "exp-2",
          title: "Frontend Developer Intern",
          subtitle: "Startup Labs",
          startDate: "Jun 2024",
          endDate: "Aug 2024",
          location: "Remote",
          description:
            "Developed a reusable component library adopted by 3 product teams\nMigrated a legacy jQuery codebase to React, improving load time by 50%\nWrote unit tests with Jest, raising coverage to 90%",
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
          location: "GPA 3.8 / 4.0",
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
        { id: "skills-item", title: "Languages", description: "JavaScript, TypeScript, Python, SQL" },
        { id: "skills-item-2", title: "Tools", description: "React, Node.js, PostgreSQL, Docker, Git, Tailwind CSS" },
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
          subtitle: "React, Node.js, Socket.io, PostgreSQL",
          url: "github.com/alexjohnson/collabnote",
          description: "A collaborative note-taking app with real-time editing and AI summaries, used by 200+ people.",
        },
        {
          id: "proj-2",
          title: "BudgetCLI",
          subtitle: "Node.js, TypeScript, SQLite",
          url: "github.com/alexjohnson/budget-cli",
          description: "A command-line budget tracker with monthly charts and CSV export. Published on npm with 300+ downloads.",
        },
      ],
    },
    {
      id: "certifications",
      type: "certifications",
      title: "Certifications",
      enabled: true,
      items: [
        { id: "cert-1", title: "AWS Cloud Practitioner", subtitle: "Amazon Web Services", startDate: "Jan 2025", description: "" },
        { id: "cert-2", title: "Meta Front-End Developer", subtitle: "Coursera / Meta", startDate: "Sep 2024", description: "" },
      ],
    },
    {
      id: "languages",
      type: "languages",
      title: "Languages",
      enabled: true,
      items: [
        { id: "lang-1", title: "English", subtitle: "Native" },
        { id: "lang-2", title: "Spanish", subtitle: "Conversational" },
      ],
    },
  ],
};
