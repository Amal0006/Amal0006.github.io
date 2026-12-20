/* ==========================================================================
   Verified Case Files Data — Orbital Project Gallery
   ========================================================================== */

export const PROJECTS = [
  {
    id: 'recruit-copilot',
    number: '001',
    title: 'RecruitCopilot',
    category: 'AI Engineering / Full-Stack',
    thumbnail: 'assets/screenshots/recruit-copilot/dossier.png',
    overview:
      'An AI-powered recruitment assistant designed to simplify candidate evaluation through automated PDF resume parsing, semantic job-match scoring, tailored interview-question generation, and resume-grounded conversations.',
    problem:
      'Reviewing unstructured PDF resumes against role requirements manually is time-consuming and makes cross-candidate comparison inconsistent.',
    implementation:
      'Built an end-to-end pipeline using pdf-parse and the Gemini API to extract structured candidate JSON into MongoDB, score role fit (0–100) with explicit strengths and gaps, and ground a RAG-style chat copilot directly in stored candidate dossiers.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Gemini API'],
    screenshots: [
      {
        src: 'assets/screenshots/recruit-copilot/dossier.png',
        label: 'Resume Parsing',
        caption: 'Structured JSON dossier extracted from uploaded PDF resumes.',
      },
      {
        src: 'assets/screenshots/recruit-copilot/match-score.png',
        label: 'Job Matching',
        caption: 'Semantic job-match scoring with strengths and gap analysis.',
      },
      {
        src: 'assets/screenshots/recruit-copilot/chat.png',
        label: 'Copilot Chat',
        caption: 'Resume-grounded RAG-style chat across candidate records.',
      },
    ],
    liveUrl: 'https://recruit-copilot.vercel.app',
    githubUrl: 'https://github.com/Amal0006/recruit-copilot',
    githubLabel: 'GitHub Repository',
  },
  {
    id: 'student-management',
    number: '002',
    title: 'Student Management System',
    category: 'Full-Stack Development',
    thumbnail: 'assets/screenshots/campusdesk.png',
    overview:
      'CampusDesk is a full-stack student management application designed to organize student records with reliable CRUD operations, input validation, duplicate prevention, and persistent database storage.',
    problem:
      'Manual student record tracking leads to duplicate entries, missing validation, and scattered administrative updates.',
    implementation:
      'Architected a JWT-protected React + Vite client and Express/Mongoose REST API with duplicate ID/email checks, in-app activity notifications, and automated SMTP email alerts via Nodemailer.',
    stack: ['React', 'Vite', 'Node.js', 'Express', 'MongoDB', 'Mongoose'],
    screenshots: [
      {
        src: 'assets/screenshots/campusdesk.png',
        label: 'CampusDesk Login',
        caption: 'JWT-protected administrative workspace for student record management.',
      },
    ],
    demoNote: 'Demo Login — User: campusadmin · Pass: admin@1234',
    liveUrl: 'https://campusdesk-yp4d.onrender.com',
    githubUrl: 'https://github.com/Amal0006/student-management-system',
    githubLabel: 'GitHub Repository',
  },
  {
    id: 'github-explorer',
    number: '003',
    title: 'GitHub Profile Explorer',
    category: 'Frontend Development',
    thumbnail: 'assets/screenshots/github-explorer.png',
    overview:
      'A fast, accessible React application that connects to the GitHub REST API to search developer profiles and inspect public repositories in real time.',
    problem:
      'Quickly inspecting a developer’s public repositories, language breakdown, and profile metadata often requires navigating multiple GitHub tabs.',
    implementation:
      'Built a clean React + Vite interface with real-time GitHub REST API queries, direct profile shortcuts, semantic HTML, and keyboard-first navigation scoring 100/100 on Lighthouse accessibility.',
    stack: ['React', 'Vite', 'JavaScript', 'GitHub REST API'],
    screenshots: [
      {
        src: 'assets/screenshots/github-explorer.png',
        label: 'Search Interface',
        caption: 'Real-time GitHub username search with quick-access profile chips.',
      },
    ],
    liveUrl: 'https://amal0006.github.io/github-explorer',
    githubUrl: 'https://github.com/Amal0006/github-explorer',
    githubLabel: 'GitHub Repository',
  },
  {
    id: 'task-tracker',
    number: '004',
    title: 'Task Tracker',
    category: 'Full-Stack Development',
    thumbnail: 'assets/screenshots/task-tracker.png',
    overview:
      'A full-stack task-management application featuring a distinctive chalkboard-inspired interface backed by a persistent Node.js, Express, and MongoDB REST API.',
    problem:
      'Everyday task tools often feel cluttered; the goal was to build a focused CRUD workflow with clean client-server separation.',
    implementation:
      'Developed a React frontend deployed on GitHub Pages communicating with a dedicated Express + MongoDB backend server for creating, completing, and removing tasks.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB'],
    screenshots: [
      {
        src: 'assets/screenshots/task-tracker.png',
        label: 'Task Board',
        caption: 'Chalkboard-inspired React client connected to Express & MongoDB.',
      },
    ],
    liveUrl: 'https://amal0006.github.io/task-tracker-client/',
    githubUrl: 'https://github.com/Amal0006/task-tracker-client',
    githubLabel: 'Client Repo',
    extraLinks: [
      {
        label: 'Server Repo',
        url: 'https://github.com/Amal0006/task-tracker-server',
      },
    ],
  },
  {
    id: 'reservation-system',
    number: '005',
    title: 'Airline & Railway Reservation System',
    category: 'UI/UX Design',
    thumbnail: 'assets/screenshots/reservation-uiux.svg',
    overview:
      'A Figma-based reservation experience exploring end-to-end booking journeys for both airline and railway services within a unified design system.',
    problem:
      'Travelers switching between flight and rail booking flows often face inconsistent search, seat-selection, and checkout patterns.',
    implementation:
      'Designed high-fidelity interactive prototypes in Figma mapping route search, class/fare comparison, interactive seat selection, and confirmation screens.',
    stack: ['Figma', 'UI/UX Design', 'Prototyping'],
    screenshots: [
      {
        src: 'assets/screenshots/reservation-uiux.svg',
        label: 'Prototype Overview',
        caption: 'Unified airline and railway search, seat selection, and booking flow.',
      },
    ],
    liveUrl:
      'https://www.figma.com/design/mU9NLhCki8YoWdPOU3CSwU/Airline-Reservation-System?node-id=0-1&t=lJ1t0l8BBq5EMJ2y-1',
    liveLabel: 'View Figma Prototype',
    githubUrl: null,
  },
  {
    id: 'navigate-smart-campus',
    number: '006',
    title: 'Navigate Smart Campus',
    category: 'Web Development',
    thumbnail: 'assets/screenshots/smart-campus.svg',
    overview:
      'A smart campus navigation web application designed to help students and visitors locate academic blocks, labs, and campus facilities.',
    problem:
      'New students and visitors frequently struggle to find specific departments, laboratories, and administrative offices across large campuses.',
    implementation:
      'Built a structured web interface using TypeScript, React, Tailwind CSS, and shadcn/ui to organize campus locations and wayfinding routes.',
    stack: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript'],
    screenshots: [
      {
        src: 'assets/screenshots/smart-campus.svg',
        label: 'Wayfinding Concept',
        caption: 'Campus block directory and route navigation interface.',
      },
    ],
    liveUrl: null,
    githubUrl: 'https://github.com/Amal0006/navigate-smart-campus',
    githubLabel: 'GitHub Repository',
  },
];
