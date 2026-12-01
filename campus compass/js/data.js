/**
 * Campus Compass — Sample Data Module
 * -----------------------------------
 * All sample data lives here so it can easily be swapped for REST API
 * fetch() calls in Stage 3 without rewriting the UI logic.
 *
 * All dates are after November 30, 2026 and all names/projects are fictional.
 */

window.CAMPUS_DATA = {
  // Transit lines represent the four student interest categories
  lines: {
    ai: {
      id: "ai",
      code: "L1",
      name: "AI",
      shortLabel: "AI Line",
      color: "#c084fc",       // Bright electric violet
      colorStrong: "#a855f7",
      textOnBadge: "#f3e8ff",
      bgTint: "rgba(168, 85, 247, 0.16)"
    },
    web: {
      id: "web",
      code: "L2",
      name: "Web Development",
      shortLabel: "Web Dev Line",
      color: "#38bdf8",       // Bright transit cyan-blue
      colorStrong: "#0284c7",
      textOnBadge: "#e0f2fe",
      bgTint: "rgba(56, 189, 248, 0.16)"
    },
    robotics: {
      id: "robotics",
      code: "L3",
      name: "Robotics",
      shortLabel: "Robotics Line",
      color: "#fb923c",       // Signal amber-orange
      colorStrong: "#ea580c",
      textOnBadge: "#ffedd5",
      bgTint: "rgba(251, 146, 60, 0.16)"
    },
    iot: {
      id: "iot",
      code: "L4",
      name: "IoT",
      shortLabel: "IoT Line",
      color: "#34d399",       // Signal emerald
      colorStrong: "#059669",
      textOnBadge: "#d1fae5",
      bgTint: "rgba(52, 211, 153, 0.16)"
    }
  },

  // 12 sample events in chronological date order (all after Nov 30, 2026)
  events: [
    {
      id: "evt-01",
      stationCode: "AI-01",
      title: "Prompt Engineering Workshop",
      category: "ai",
      dateISO: "2026-12-01T16:00:00",
      dateLabel: "Tue, Dec 1, 2026",
      shortDate: "Dec 1",
      timeLabel: "4:00 PM – 5:30 PM",
      startTime: "4:00 PM",
      venue: "Innovation Lab 204",
      description: "Hands-on session on writing structured prompts and evaluating LLM outputs for student projects."
    },
    {
      id: "evt-02",
      stationCode: "WB-01",
      title: "CSS Grid & Responsive Layouts Jam",
      category: "web",
      dateISO: "2026-12-02T17:00:00",
      dateLabel: "Wed, Dec 2, 2026",
      shortDate: "Dec 2",
      timeLabel: "5:00 PM – 6:30 PM",
      startTime: "5:00 PM",
      venue: "CS Building Room 108",
      description: "Build fluid mobile-first page layouts from scratch using modern CSS Grid and Flexbox."
    },
    {
      id: "evt-03",
      stationCode: "RB-01",
      title: "Autonomous Rover Sensor Lab",
      category: "robotics",
      dateISO: "2026-12-03T15:30:00",
      dateLabel: "Thu, Dec 3, 2026",
      shortDate: "Dec 3",
      timeLabel: "3:30 PM – 5:30 PM",
      startTime: "3:30 PM",
      venue: "Robotics Makerspace",
      description: "Test ultrasonic and LiDAR obstacle-avoidance routines on the club's indoor test track."
    },
    {
      id: "evt-04",
      stationCode: "IO-01",
      title: "Smart Dorm Weather Station",
      category: "iot",
      dateISO: "2026-12-04T14:00:00",
      dateLabel: "Fri, Dec 4, 2026",
      shortDate: "Dec 4",
      timeLabel: "2:00 PM – 4:00 PM",
      startTime: "2:00 PM",
      venue: "Engineering Annex B12",
      description: "Wire DHT22 sensors to an ESP32 microcontroller and stream live temperature readings."
    },
    {
      id: "evt-05",
      stationCode: "WB-02",
      title: "Campus Web Accessibility Clinic",
      category: "web",
      dateISO: "2026-12-05T11:00:00",
      dateLabel: "Sat, Dec 5, 2026",
      shortDate: "Dec 5",
      timeLabel: "11:00 AM – 1:00 PM",
      startTime: "11:00 AM",
      venue: "Library Media Studio",
      description: "Audit student websites for keyboard navigation, semantic HTML, and color contrast."
    },
    {
      id: "evt-06",
      stationCode: "AI-02",
      title: "Edge AI on Raspberry Pi",
      category: "ai",
      dateISO: "2026-12-06T15:00:00",
      dateLabel: "Sun, Dec 6, 2026",
      shortDate: "Dec 6",
      timeLabel: "3:00 PM – 5:00 PM",
      startTime: "3:00 PM",
      venue: "Makerspace Bay 2",
      description: "Run lightweight image classification models locally without cloud APIs."
    },
    {
      id: "evt-07",
      stationCode: "RB-02",
      title: "Line-Follower Bot Time Trials",
      category: "robotics",
      dateISO: "2026-12-08T16:30:00",
      dateLabel: "Tue, Dec 8, 2026",
      shortDate: "Dec 8",
      timeLabel: "4:30 PM – 6:30 PM",
      startTime: "4:30 PM",
      venue: "Student Union Atrium",
      description: "Friendly open track night to tune PID controllers and race custom line-following bots."
    },
    {
      id: "evt-08",
      stationCode: "IO-02",
      title: "MQTT & Home Automation Basics",
      category: "iot",
      dateISO: "2026-12-09T17:00:00",
      dateLabel: "Wed, Dec 9, 2026",
      shortDate: "Dec 9",
      timeLabel: "5:00 PM – 6:30 PM",
      startTime: "5:00 PM",
      venue: "Engineering Annex B12",
      description: "Connect smart relays and moisture sensors to a lightweight local MQTT broker."
    },
    {
      id: "evt-09",
      stationCode: "WB-03",
      title: "REST APIs with Express Intro",
      category: "web",
      dateISO: "2026-12-10T16:00:00",
      dateLabel: "Thu, Dec 10, 2026",
      shortDate: "Dec 10",
      timeLabel: "4:00 PM – 6:00 PM",
      startTime: "4:00 PM",
      venue: "CS Building Room 108",
      description: "Design clean JSON endpoints, validate request bodies, and test routes step by step."
    },
    {
      id: "evt-10",
      stationCode: "AI-03",
      title: "Intro to Computer Vision",
      category: "ai",
      dateISO: "2026-12-11T15:00:00",
      dateLabel: "Fri, Dec 11, 2026",
      shortDate: "Dec 11",
      timeLabel: "3:00 PM – 4:30 PM",
      startTime: "3:00 PM",
      venue: "Innovation Lab 204",
      description: "Learn how object detection pipelines work using open datasets and Python notebooks."
    },
    {
      id: "evt-11",
      stationCode: "IO-03",
      title: "Soldering & PCB Prototyping 101",
      category: "iot",
      dateISO: "2026-12-12T13:00:00",
      dateLabel: "Sat, Dec 12, 2026",
      shortDate: "Dec 12",
      timeLabel: "1:00 PM – 3:30 PM",
      startTime: "1:00 PM",
      venue: "Robotics Makerspace",
      description: "Beginner-friendly workshop covering through-hole soldering and multimeter debugging."
    },
    {
      id: "evt-12",
      stationCode: "RB-03",
      title: "Robotic Arm Kinematics Demo",
      category: "robotics",
      dateISO: "2026-12-15T16:00:00",
      dateLabel: "Tue, Dec 15, 2026",
      shortDate: "Dec 15",
      timeLabel: "4:00 PM – 5:30 PM",
      startTime: "4:00 PM",
      venue: "Mechanical Hall 102",
      description: "Watch a 6-DOF student-built arm pick and sort blocks using inverse kinematics."
    }
  ],

  // 8 fictional student profiles
  teammates: [
    {
      id: "stu-01",
      initials: "AN",
      name: "Aarav Nair",
      yearMajor: "Junior · Computer Science",
      interests: ["ai", "web"],
      skills: ["Python", "PyTorch", "Data Viz"],
      bio: "Looking for hackathon teammates to build campus study-helper tools with lightweight models."
    },
    {
      id: "stu-02",
      initials: "ML",
      name: "Maya Lin",
      yearMajor: "Sophomore · Interactive Media",
      interests: ["web"],
      skills: ["HTML/CSS", "JavaScript", "UI Design"],
      bio: "Seeking a backend partner to launch an accessible directory for student clubs."
    },
    {
      id: "stu-03",
      initials: "DM",
      name: "Diego Morales",
      yearMajor: "Senior · Mechanical Eng.",
      interests: ["robotics", "iot"],
      skills: ["CAD", "ROS2", "C++"],
      bio: "Building an indoor test rover and looking for navigation and vision teammates."
    },
    {
      id: "stu-04",
      initials: "PK",
      name: "Priya Kulkarni",
      yearMajor: "Junior · Electrical Eng.",
      interests: ["iot", "web"],
      skills: ["ESP32", "MQTT", "Soldering"],
      bio: "Need a web developer to help visualize live soil-moisture data from greenhouse sensors."
    },
    {
      id: "stu-05",
      initials: "JB",
      name: "Jordan Brooks",
      yearMajor: "Sophomore · Software Eng.",
      interests: ["web", "ai"],
      skills: ["Node.js", "Express", "MongoDB"],
      bio: "Happy to build Express APIs and MongoDB schemas for weekend student hackathon teams."
    },
    {
      id: "stu-06",
      initials: "HS",
      name: "Hana Sato",
      yearMajor: "Senior · Data Science",
      interests: ["ai", "robotics"],
      skills: ["Computer Vision", "Python", "FastAPI"],
      bio: "Interested in teaming up with hardware builders who want onboard object detection."
    },
    {
      id: "stu-07",
      initials: "TH",
      name: "Tariq Hassan",
      yearMajor: "Junior · Mechatronics",
      interests: ["robotics"],
      skills: ["Arduino", "PID Control", "3D Printing"],
      bio: "Designing a compact maze-solving robot; open to joining a multidisciplinary team."
    },
    {
      id: "stu-08",
      initials: "EN",
      name: "Elena Novak",
      yearMajor: "Sophomore · Computer Eng.",
      interests: ["iot", "ai"],
      skills: ["Raspberry Pi", "Sensors", "JavaScript"],
      bio: "Prototyping a low-cost campus bike-rack occupancy sensor; looking for web or AI peers."
    }
  ],

  // 4 sample projects + 1 separate featured placeholder for Build to Ship Hackathon
  projects: {
    featuredPlaceholder: {
      id: "proj-hackathon",
      badge: "Build to Ship Hackathon",
      status: "Placeholder",
      title: "Your Build to Ship Hackathon Submission",
      summary: "This featured platform is reserved for your real hackathon submission. Share your details whenever you are ready to replace these placeholder slots.",
      slots: [
        { label: "Project Title", value: "[To be added]" },
        { label: "Category", value: "[To be added]" },
        { label: "Summary & Tech Stack", value: "[To be added]" },
        { label: "Demo / Repo Link", value: "[To be added]" }
      ]
    },
    samples: [
      {
        id: "proj-01",
        title: "StudyMate Flashcard AI",
        category: "ai",
        team: "Fictional Sample Team",
        stack: ["Python", "Vanilla JS", "HTML/CSS"],
        summary: "Generates spaced-repetition quiz decks from student lecture outlines so exam review stays focused.",
        details: "Sample exhibition notes: parses bulleted notes into question-answer pairs and tracks review confidence locally."
      },
      {
        id: "proj-02",
        title: "ClubHub Directory",
        category: "web",
        team: "Fictional Sample Team",
        stack: ["HTML", "CSS Grid", "Node.js"],
        summary: "Fast, keyboard-accessible directory of fictional student clubs with meeting times and room locations.",
        details: "Sample exhibition notes: designed for sub-second filtering by meeting day, building, and beginner-friendliness."
      },
      {
        id: "proj-03",
        title: "Campus Rover Mk-II",
        category: "robotics",
        team: "Fictional Sample Team",
        stack: ["C++", "ROS2", "3D-Printed Parts"],
        summary: "Indoor obstacle-avoiding rover built with ultrasonic rangefinders and an open-source chassis.",
        details: "Sample exhibition notes: uses dual rangefinders and PID wheel encoders to navigate hallway test cones."
      },
      {
        id: "proj-04",
        title: "DormAir Quality Node",
        category: "iot",
        team: "Fictional Sample Team",
        stack: ["ESP32", "MQTT", "HTML/CSS"],
        summary: "Low-power ESP32 air-quality monitor that logs room temperature, humidity, and CO2 trends.",
        details: "Sample exhibition notes: wakes every 60 seconds to publish sensor readings over local campus Wi-Fi."
      }
    ]
  }
};
