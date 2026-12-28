// The timeline on the home and about pages. Newest first inside each group.
export interface Entry {
  when: string;
  title: string;
  place: string;
  detail?: string;
  link?: { href: string; label: string };
}

export const TIMELINE: { name: string; entries: Entry[] }[] = [
  {
    name: "Experience",
    entries: [
      {
        when: "Sep 2026 to present",
        title: "Student Researcher",
        place: "AIM Lab, NJIT",
        detail:
          "Building software that tracks fencers in live bouts, the first step toward an AI referee.",
      },
      {
        when: "Spring 2026",
        title: "Research capstone",
        place: "NJIT, advised by Professor Chase Wu",
        detail:
          "Tuned a weather simulation with reinforcement learning and a neural surrogate, in a team of four on the university's HPC cluster.",
        link: { href: "/projects/wrf-rl", label: "Read about the weather model" },
      },
      {
        when: "Fall 2025 to spring 2026",
        title: "Computer Science Tutor",
        place: "Ying Wu College of Computing, NJIT",
        detail:
          "Tutored 15 to 25 students a week in machine learning, data mining, AI and programming.",
      },
      {
        when: "May to Jul 2025",
        title: "GenAI Developer Intern",
        place: "Qatar Computing Research Institute, Doha",
        detail:
          "Got Fanar, an Arabic language model, to call tools through prompting alone, with over 95% valid JSON. Moving it to MCP cut response time by about half.",
        link: { href: "/projects/fanar-mcp", label: "Read about Fanar MCP" },
      },
    ],
  },
  {
    name: "Education",
    entries: [
      {
        when: "Expected May 2027",
        title: "M.S. in Artificial Intelligence",
        place: "New Jersey Institute of Technology",
      },
      {
        when: "Sep 2022 to May 2026",
        title: "B.S. in Data Science, cum laude",
        place: "New Jersey Institute of Technology",
      },
    ],
  },
  {
    name: "Athletics",
    entries: [
      {
        when: "2022 to present",
        title: "Épée, NCAA Division I",
        place: "NJIT Men's Fencing",
        detail:
          "Captain for two seasons. Fenced for Spain at the World and European Championships.",
      },
    ],
  },
];
