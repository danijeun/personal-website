// The timeline on the home and about pages. Newest first inside each group.
// Dates are months and years ("Sep 2025 to May 2026"), never semesters, and
// match the resume in public/.
export interface Entry {
  when: string;
  title: string;
  place: string;
  detail?: string;
  /** Competition results, newest first: the year, then the result. */
  results?: [string, string][];
  link?: { href: string; label: string };
}

export const TIMELINE: { name: string; entries: Entry[] }[] = [
  {
    name: "Experience",
    entries: [
      {
        // Starts January 15, 2027. Then change to "Jan 2027 to present".
        when: "Starting Jan 2027",
        title: "Student Researcher, RUBICON",
        place: "Big Data Analytics Lab, NJIT, with Professor Senjuti Basu Roy",
        detail:
          "Joining a four year Office of Naval Research project that uses generative AI to help people write clearer reports while they fill them in.",
      },
      {
        when: "Sep 2026 to present",
        title: "Student Researcher",
        place: "AIM Lab, NJIT",
        detail:
          "Building software that tracks fencers in live bouts, the first step toward an AI referee.",
      },
      {
        when: "Sep 2025 to May 2026",
        title: "Research capstone",
        place: "NJIT, advised by Professor Chase Wu",
        detail:
          "Tuned a weather simulation with reinforcement learning and a neural surrogate, in a team of four on the university's HPC cluster.",
        link: { href: "/projects/wrf-rl", label: "Read about the weather model" },
      },
      {
        when: "Sep 2025 to May 2026",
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
      {
        when: "Sep 2020 to May 2022",
        title: "Bachillerato de Ciencias",
        place: "Greenwich School, Alcobendas, Spain",
        // 151 points over 17 subjects in the school's certificate of May 24, 2022.
        detail: "The two year science track before university. Average of 8.88 out of 10.",
      },
      {
        when: "Sep 2016 to Jun 2020",
        title: "Secondary school (ESO)",
        place: "Greenwich School, Alcobendas, Spain",
      },
    ],
  },
  {
    name: "Athletics",
    entries: [
      {
        when: "Sep 2022 to present",
        title: "Épée, NCAA Division I",
        place: "NJIT Men's Fencing",
        detail: "Captain for two seasons. MACFA is our conference.",
        // Checked against the NJIT roster page and the MACFA recaps.
        results: [
          ["2026", "MACFA champions, épée squad"],
          ["2024", "Tied for third, MACFA individual épée"],
          ["2024", "Second, MACFA épée squad"],
          ["2023", "MACFA champions, épée squad"],
          ["2023", "19th, NCAA Mid Atlantic/South Regional"],
        ],
      },
      {
        when: "2021 to 2022",
        title: "Épée, Spain",
        place: "National team and Spanish championships",
        // Checked against the official 2022 Europeans PDF (7th, not 6th), the
        // Worlds standings and press reports. The World Cup silver was a team one.
        results: [
          ["2022", "Silver, Junior World Cup in Winterthur, team"],
          ["2022", "7th, Junior European Championships in Novi Sad, team"],
          ["2022", "11th, Junior World Championships in Dubai, team"],
          ["2022", "Bronze, Spanish Under 23 Championships"],
          ["2021", "42nd, Cadet World Championships in Cairo"],
        ],
      },
    ],
  },
];
