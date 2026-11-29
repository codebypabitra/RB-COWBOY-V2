/**
 * Centralized ROBOMANIA 2K27 Event Configuration.
 *
 * Notice on data accuracy:
 * Unverified operational details (exact dates, prize amounts, fee amounts,
 * sponsor logos, and coordinator contacts) are deliberately stored here as
 * clearly labeled editable placeholders rather than invented values.
 */

export interface CompetitionTrack {
  id: string;
  code: string;
  title: string;
  category: string;
  summary: string;
  focusAreas: string[];
  accent: 'blue' | 'cyan' | 'violet' | 'indigo';
}

export interface TimelineMilestone {
  phase: string;
  title: string;
  windowLabel: string;
  description: string;
  deliverable: string;
}

export interface RuleCategory {
  id: string;
  title: string;
  summary: string;
  points: string[];
}

export interface CoordinatorContact {
  id: string;
  name: string;
  role: string;
  department: string;
  phone: string;
  email: string;
}

export interface SponsorSlot {
  id: string;
  tier: string;
  name: string;
  status: string;
  description: string;
}

export const EVENT_CONFIG = {
  name: 'ROBOMANIA 2K27',
  shortName: 'ROBOMANIA',
  edition: '2K27 Edition',
  institution: 'Parala Maharaja Engineering College (PMEC)',
  institutionShort: 'PMEC Berhampur',
  city: 'Berhampur',
  state: 'Odisha',
  venueLabel: 'Parala Maharaja Engineering College (PMEC), Sitalapalli, Berhampur, Odisha',
  venueMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Parala+Maharaja+Engineering+College+Berhampur+Odisha',
  eventType: 'Annual Technical Club Event',
  tagline:
    'Where autonomous robotics, embedded intelligence, and full-stack software engineering converge at PMEC Berhampur.',
  description:
    'ROBOMANIA 2K27 is the flagship annual technical and robotics hackathon hosted by the Technical Club at Parala Maharaja Engineering College (PMEC), Berhampur, Odisha. Student builders collaborate in teams to architect hardware prototypes, intelligent software systems, and real-world engineering solutions.',

  /**
   * Set to an ISO-8601 date string (e.g. '2027-02-15T09:00:00+05:30') to enable
   * the live countdown timer across the hero banner. Kept null until dates are finalized.
   */
  eventDateIso: null as string | null,
  eventDateDisplay: 'Dates to be announced (2027)',
  registrationWindowLabel: 'Registration Open — Official Team Portal',

  /** Prize pool & registration fee */
  prizePoolLabel: '₹30,000',
  prizePoolNote: 'Official total prize pool of ₹30,000 across ROBOMANIA 2K27 events, with trophies and merit certificates.',
  registrationFeeLabel: '₹150 per team',
  registrationFeeNote:
    'Registration fee is ₹150 per team (2 to 5 members). Upload your verified payment screenshot & UTR reference during team registration.',
  defaultTheme: 'Robotics, AI & Engineering Innovation',

  /** Organizer support placeholders */
  supportEmail: 'robomania.pmec@placeholder.edu.in',
  sponsorEmail: 'sponsors.robomania@placeholder.edu.in',
  supportPhoneLabel: 'Coordinator contact numbers — To be updated',

  socialLinks: [
    { label: 'Instagram', href: '', handle: '@pmec_robomania (TBA)' },
    { label: 'LinkedIn', href: '', handle: 'PMEC Technical Club (TBA)' },
    { label: 'GitHub', href: '', handle: 'pmec-robomania (TBA)' },
  ],

  highlights: [
    {
      label: 'Host Institution',
      value: 'PMEC Berhampur',
      detail: 'Sitalapalli Campus, Odisha',
    },
    {
      label: 'Team Size',
      value: '2 – 5 Builders',
      detail: 'Inter-branch & inter-college',
    },
    {
      label: 'Core Focus',
      value: 'Hardware + Software',
      detail: 'Robotics, AI, IoT & Systems',
    },
    {
      label: 'Event Format',
      value: 'Annual Flagship',
      detail: 'Live prototype evaluation',
    },
  ],

  tracks: [
    {
      id: 'robo-race',
      code: 'EVT-01',
      title: 'Robo Race',
      category: 'Speed & Terrain Arena',
      summary:
        'Design and race a wired or wireless manual robot through high-speed chicanes, ramps, bumpers, and rugged terrain checkpoints in the fastest time.',
      focusAreas: [
        'High-torque drive & grip tuning',
        'Ramp & terrain obstacle mastery',
        'Timed qualifying heats & finale',
      ],
      accent: 'blue',
    },
    {
      id: 'line-follower',
      code: 'EVT-02',
      title: 'Line Follower',
      category: 'Autonomous Robotics',
      summary:
        'Program a fully autonomous sensor-driven robot capable of decoding high-contrast tracks, sharp turns, intersections, and checkpoints with precision PID control.',
      focusAreas: [
        'PID-tuned IR / optical sensor array',
        '90-degree bends, loops & track gaps',
        'Dry-run calibration + timed sprint',
      ],
      accent: 'cyan',
    },
    {
      id: 'robo-sumo',
      code: 'EVT-03',
      title: 'Robo Sumo',
      category: 'Dohyo Combat Duel',
      summary:
        'Build a high-traction sumobot engineered to out-push, wedge, and eject rival bots from the circular Dohyo arena while obeying strict size and voltage safety limits.',
      focusAreas: [
        'Low center-of-gravity wedge chassis',
        'Traction, push force & ring control',
        'Mandatory kill-switch & 24V safety cap',
      ],
      accent: 'violet',
    },
    {
      id: 'innovation-challenge',
      code: 'EVT-04',
      title: 'The Innovation Challenge',
      category: 'Hardware & Tech Showcase',
      summary:
        'Present a working hardware, robotics, IoT, or software prototype solving practical real-world challenges before PMEC faculty and industry judges.',
      focusAreas: [
        'Working hardware + software prototype',
        'Real-world impact & scalability',
        'Live technical jury demo & Q&A',
      ],
      accent: 'indigo',
    },
  ] as CompetitionTrack[],

  timeline: [
    {
      phase: 'STAGE 01',
      title: 'Team Registration & Verification',
      windowLabel: 'Phase 1 · Timeline TBA',
      description:
        'Form a team of 2 to 5 members, submit institutional details, and upload payment verification inside the registration portal.',
      deliverable: 'Team ID issued & Dashboard unlocked',
    },
    {
      phase: 'STAGE 02',
      title: 'Event Selection & Presentation PPT',
      windowLabel: 'Phase 2 · Timeline TBA',
      description:
        'Choose your primary challenge domain, review architecture requirements, and attach your team presentation link via the Team Dashboard.',
      deliverable: 'PPT deck & architecture summary',
    },
    {
      phase: 'STAGE 03',
      title: 'Campus Check-In & Bench Allotment',
      windowLabel: 'Event Opening · PMEC Campus',
      description:
        'Report to the assigned laboratory or arena bay at Parala Maharaja Engineering College with valid student IDs and team hardware kits.',
      deliverable: 'Lab / arena station assignment',
    },
    {
      phase: 'STAGE 04',
      title: 'Build Sprint, Mentorship & Trials',
      windowLabel: 'Main Competition Window',
      description:
        'Iterative coding, hardware calibration, arena dry runs, and mentor checkpoints with faculty and senior technical club reviewers.',
      deliverable: 'Working prototype + commit history',
    },
    {
      phase: 'STAGE 05',
      title: 'Live Demos, Jury Review & Awards',
      windowLabel: 'Closing Ceremony',
      description:
        'Demonstrate your system live before the technical evaluation panel, defend engineering trade-offs, and celebrate winning teams.',
      deliverable: 'Final scorecards & prize distribution',
    },
  ] as TimelineMilestone[],

  prizeTiers: [
    {
      tier: 'Grand Champion',
      rank: '01',
      amount: 'Prize Pool TBA',
      perks: [
        'Champion Trophy & Merit Certificates',
        'Featured Showcase at PMEC Annual Tech Expo',
        'Priority Industry & Alumni Mentorship',
      ],
    },
    {
      tier: 'First Runner-Up',
      rank: '02',
      amount: 'Prize Pool TBA',
      perks: [
        'Runner-Up Trophy & Certificates',
        'Technical Club Incubation Support',
        'Engineering Portfolio Recognition',
      ],
    },
    {
      tier: 'Category & Track Honors',
      rank: '03',
      amount: 'Special Awards TBA',
      perks: [
        'Best Robotics Hardware Engineering',
        'Best Software & AI Execution',
        'Certificates for All Verified Finalists',
      ],
    },
  ],

  perks: [
    {
      title: 'Verified Engineering Credentials',
      detail: 'Official participation and merit certificates recognized by PMEC Technical Club.',
    },
    {
      title: 'Dedicated Lab & Arena Access',
      detail: 'Workbenches, power distribution, Wi-Fi connectivity, and testing zones allocated per team.',
    },
    {
      title: 'Faculty & Senior Mentorship',
      detail: 'Structured feedback loops on embedded debugging, system architecture, and pitch clarity.',
    },
    {
      title: 'Cross-Discipline Networking',
      detail: 'Collaborate alongside robotics builders, programmers, and hardware designers across campuses.',
    },
  ],

  ruleCategories: [
    {
      id: 'eligibility',
      title: '01 · Team Composition & Eligibility',
      summary: 'Rules governing team size, student identity verification, and cross-department squads.',
      points: [
        'Teams must consist of 2 to 5 student participants, including one designated Team Leader.',
        'Students from any engineering branch or academic year may form a team; carry valid college ID cards on campus.',
        'Team member edits (up to 5 members, minimum 2) are managed directly through the Team Leader Dashboard prior to roster lock.',
        'Duplicate registrations by the same participant across multiple teams are not permitted.',
      ],
    },
    {
      id: 'technical',
      title: '02 · Build Integrity & Hardware Safety',
      summary: 'Standards for code originality, hardware compliance, and open-source usage.',
      points: [
        'Open-source libraries, standard microcontroller SDKs, and AI tools are allowed when documented transparently.',
        'All hardware assemblies must follow campus electrical safety norms; hazardous fuels or unshielded high-voltage rigs are prohibited.',
        'Core integration, firmware tuning, and application logic presented at evaluation must be built and clearly understood by the team.',
        'Teams must be prepared to walk judges through live source code, schematics, or live telemetry logs.',
      ],
    },
    {
      id: 'evaluation',
      title: '03 · Judging & Submission Protocol',
      summary: 'How teams submit documentation and defend their solutions before the PMEC jury.',
      points: [
        'Presentation decks (using the official template) and optional demo video links should be saved via the Team Dashboard.',
        'Evaluation weighs real-world problem clarity, technical execution, engineering feasibility, safety, and live demonstration reliability.',
        'All decisions by the ROBOMANIA 2K27 judging panel and PMEC organizing committee are final.',
      ],
    },
    {
      id: 'conduct',
      title: '04 · Campus Conduct & Verification',
      summary: 'Registration verification, lab discipline, and organizer communication.',
      points: [
        'Team participation is confirmed after organizers verify registration details and payment proof inside the Admin Console.',
        'Assigned laboratory or arena rooms appear automatically in each team’s dashboard once allotted.',
        'Maintain respect for campus labs, test equipment, volunteers, and fellow competitors at all times.',
      ],
    },
  ] as RuleCategory[],

  coordinators: [
    {
      id: 'coord-1',
      name: 'Faculty Advisor / Technical Club Lead',
      role: 'Overall Event Coordinator',
      department: 'PMEC Technical Club · Berhampur',
      phone: 'Contact TBA (Update in eventConfig.ts)',
      email: 'robomania.pmec@placeholder.edu.in',
    },
    {
      id: 'coord-2',
      name: 'Robotics Wing Coordinator',
      role: 'Hardware & Arena Operations',
      department: 'Robotics & Mechatronics Cell · PMEC',
      phone: 'Contact TBA (Update in eventConfig.ts)',
      email: 'robotics.pmec@placeholder.edu.in',
    },
    {
      id: 'coord-3',
      name: 'Hackathon & Sponsorship Desk',
      role: 'Registrations & Partnerships',
      department: 'Software & Partnerships Desk · PMEC',
      phone: 'Contact TBA (Update in eventConfig.ts)',
      email: 'sponsors.robomania@placeholder.edu.in',
    },
  ] as CoordinatorContact[],

  sponsorSlots: [
    {
      id: 'title-partner',
      tier: 'Title Partner',
      name: 'Partnership Slot Open',
      status: 'Available for 2K27',
      description: 'Headline branding across ROBOMANIA 2K27 stage, problem statements, and PMEC campus outreach.',
    },
    {
      id: 'robotics-partner',
      tier: 'Hardware & Robotics Partner',
      name: 'Partnership Slot Open',
      status: 'Available for 2K27',
      description: 'Support robotics arena tracks, sensor kits, or specialized hardware awards for finalist squads.',
    },
    {
      id: 'cloud-dev-partner',
      tier: 'Technology & Platform Partner',
      name: 'Partnership Slot Open',
      status: 'Available for 2K27',
      description: 'Provide developer tooling, cloud credits, mentorship sessions, or technical jury participation.',
    },
  ] as SponsorSlot[],

  faqs: [
    {
      question: 'What is ROBOMANIA 2K27?',
      answer:
        'ROBOMANIA 2K27 is the annual technical club hackathon and robotics event organized at Parala Maharaja Engineering College (PMEC), Berhampur, Odisha, bringing together students across robotics, embedded systems, AI, and software engineering.',
    },
    {
      question: 'Where will ROBOMANIA 2K27 take place?',
      answer:
        'The event is hosted on campus at Parala Maharaja Engineering College (PMEC), Sitalapalli, Berhampur, Odisha. Specific lab and arena room allotments appear on each verified team’s dashboard.',
    },
    {
      question: 'What is the allowed team size?',
      answer:
        'Each participating squad must have 2 to 5 members (1 Team Leader and 1 to 4 additional members). Team leaders can update roster details or add up to 5 members later inside the Team Dashboard.',
    },
    {
      question: 'When are the exact event dates and prize pool announced?',
      answer:
        'Official competition dates, round timings, and finalized prize pool distributions will be published via official PMEC Technical Club circulars and updated directly in the event schedule.',
    },
    {
      question: 'How does registration and verification work?',
      answer:
        'Complete the multi-step team registration form with your team details, member roster, UTR/transaction ID, and payment receipt image. Once organizers verify your submission, your status updates to VERIFIED and your allotted lab appears on the Dashboard.',
    },
    {
      question: 'Do we need to submit a PPT or demo video during initial registration?',
      answer:
        'No. Presentation deck (PPT) and demo video links are optional during initial sign-up and can be submitted or updated anytime later from your Team Dashboard.',
    },
    {
      question: 'Can students from different departments or colleges form a team?',
      answer:
        'Yes. Cross-disciplinary teams spanning Computer Science, Electronics, Mechanical, Electrical, and allied engineering branches are strongly encouraged, subject to official eligibility notices.',
    },
    {
      question: 'Are open-source frameworks and AI coding assistants permitted?',
      answer:
        'Yes. Standard open-source libraries, hardware SDKs, and AI tools are allowed provided your team can explain every architectural decision, hardware connection, and code module during live jury review.',
    },
    {
      question: 'What should teams bring on event day?',
      answer:
        'Carry laptops, chargers, extension cords, valid college ID cards, any team-specific microcontrollers or robotic chassis components, and offline backups of your codebase.',
    },
    {
      question: 'Who do I contact if our team didn’t receive a password reset link or needs help?',
      answer:
        'First check your spam folder. If the email is still missing or your team needs assistance with payment verification or roster changes, reach out via the Contact page to PMEC event coordinators.',
    },
  ],
};
