// Program content carried over from the client's original site (lightly edited for typos).

export const sessions = [
  {
    number: "01",
    level: 1,
    title: "De-escalation",
    subtitle: "Detection & Verbal",
    summary:
      "Early threat detection, baseline versus anomalous behavior identification, and verbal and non-verbal de-escalation, with contact-and-cover drills in scenarios like agitated lobby visitors and threats to children's areas.",
    topics: [
      "Early threat detection",
      "Baseline vs. anomalous behavior",
      "Verbal & non-verbal de-escalation",
      "Contact-and-cover drills",
    ],
  },
  {
    number: "02",
    level: 2,
    title: "Force vs. De-escalation",
    subtitle: "The Gray Zone",
    summary:
      "The transition point where verbal de-escalation fails before physical violence starts: use-of-force standards, trespassing and religious disruption laws, stress management, and escalating confrontation scenarios.",
    topics: [
      "Use-of-force standards",
      "Trespassing & disruption laws",
      "Stress management",
      "Escalating confrontation scenarios",
    ],
  },
  {
    number: "03",
    level: 3,
    title: "Active Threats",
    subtitle: "Lethal Scenarios",
    summary:
      "Shifting immediately to stopping active high-lethality threats, including facility dynamics and cover versus concealment, through rapid response drills, crowd and entryway coordination, medical triage, and law enforcement integration.",
    topics: [
      "Facility dynamics",
      "Cover vs. concealment",
      "Rapid response & entryway coordination",
      "Medical triage & law enforcement integration",
    ],
  },
] as const;

export const formats = [
  {
    label: "Option 01",
    title: "Weeknight Series",
    detail: "Three 2-hour sessions held on weeknights.",
    schedule: "3 × 2 hrs",
  },
  {
    label: "Option 02",
    title: "Saturday Intensive",
    detail: "One focused 6-hour Saturday morning intensive.",
    schedule: "1 × 6 hrs",
  },
] as const;

export const pillars = [
  {
    number: "01",
    title: "Training",
    tagline: "Developing the essential skills",
    body: "Led by experienced active and veteran law enforcement officers, we equip churches and Christian organizations with practical skills in situational awareness, de-escalation, and crisis response. With clear, proper training, any individual with the right temperament can become an effective, faithful protector of your congregation, even without prior security experience.",
  },
  {
    number: "02",
    title: "Organizing",
    tagline: "Structuring your defense",
    body: "Hands-on training is helpful, but limited in its use if it is not accompanied by clear, written policies and systems. We help build tailored, written security policies with clearly defined procedures, qualification standards, and operational systems that remove guesswork and ensure consistent action when a threat arises.",
  },
  {
    number: "03",
    title: "Educating",
    tagline: "Building a lasting mindset",
    body: "To ensure a lasting legacy of protection, we include a written explanation of the why behind every policy in your manual and teach these principles directly to your team. This shared understanding transforms your safety measures from temporary rules into an enduring culture of stewardship that protects your congregation for generations to come.",
  },
] as const;
