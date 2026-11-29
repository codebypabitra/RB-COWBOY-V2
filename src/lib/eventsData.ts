import { ASSETS } from './assets';

export type EventSlug =
  | 'robo-race'
  | 'line-follower'
  | 'robo-sumo'
  | 'the-innovation-challenge';

export type OfficialEventName =
  | 'Robo Race'
  | 'Line Follower'
  | 'Robo Sumo'
  | 'The Innovation Challenge';

export interface EventCoordinator {
  name: string;
  phone: string;
  displayPhone: string;
  role: string;
}

export interface EventRound {
  name: string;
  summary: string;
}

export interface RobomaniaEvent {
  id: EventSlug;
  slug: EventSlug;
  aliases: string[];
  number: string;
  title: string;
  officialName: OfficialEventName;
  category: string;
  subtitle: string;
  thumbnail: string;
  accent: string;
  feeInr: number;
  teamSizeLabel: string;
  requiresAbstract: boolean;
  venue: string;
  coordinators: [EventCoordinator, EventCoordinator];
  specs: string[];
  description: string;
  overview: string;
  bullets: string[];
  arenaFormat: string;
  botLimit: string;
  powerLimit: string;
  scoringNote: string;
  rounds: EventRound[];
  disqualificationRules: string[];
  judgingFocus: { label: string; weight: string }[];
}

export const EVENT_COLORS = {
  CYAN: '#55FFFF',
  GREEN: '#55FF55',
  GOLD: '#FFAA00',
  RED: '#FF5555',
  PURPLE: '#C77DFF',
} as const;

export const ROBOMANIA_EVENTS: RobomaniaEvent[] = [
  {
    id: 'robo-race',
    slug: 'robo-race',
    aliases: ['robo-race', 'roborace', 'robo race'],
    number: 'Event 01',
    title: 'ROBO RACE',
    officialName: 'Robo Race',
    category: 'Speed & Terrain Arena',
    subtitle: 'High-Speed Obstacle & All-Terrain Racing',
    thumbnail: ASSETS.eventRoboRace,
    accent: EVENT_COLORS.GOLD,
    feeInr: 150,
    teamSizeLabel: '2–5 Members',
    requiresAbstract: false,
    venue: 'Activity Ground, In Front of Canara Bank, PMEC Berhampur',
    coordinators: [
      {
        name: 'Subham Patnaik',
        phone: '9437044556',
        displayPhone: '+91 94370 44556',
        role: 'Event Coordinator 01',
      },
      {
        name: 'Siddharth Behera',
        phone: '9437122334',
        displayPhone: '+91 94371 22334',
        role: 'Event Coordinator 02',
      },
    ],
    specs: ['Wired / Wireless', 'Max 30 x 30 cm', '24V DC Cap', 'Timed Heats'],
    description:
      'Build and pilot an agile all-terrain racing robot engineered to clear speed ramps, sharp chicanes, sand pits, bridges, and bump gates in the shortest lap time.',
    overview:
      'Robo Race puts mechanical durability, wheel traction, torque balance, and driver precision to the ultimate test. Squads design a custom manually-controlled rover capable of conquering inclines, gravel traps, narrow wooden planks, speed breakers, and hairpin turns without losing control.',
    bullets: [
      'Max bot footprint 30 cm x 30 cm with high-grip wheels or tracked drive',
      'Wired (min 3 m slack) or RF/Bluetooth wireless manual control allowed',
      'Time penalties apply for boundary touches, skipped obstacles, or hand resets',
      'Top qualifying squads race head-to-head in the grand finale gauntlet',
    ],
    arenaFormat:
      'Multi-obstacle speed circuit with elevation ramps, narrow bridges, sand traps, and sharp bends.',
    botLimit: 'Up to 30 x 30 x 30 cm · Max weight 5 kg',
    powerLimit: 'Up to 24V DC onboard LiPo / SLA battery',
    scoringNote:
      'Ranked on net completion time plus obstacle checkpoints cleared minus penalty seconds.',
    rounds: [
      {
        name: 'Round 1 · Technical Scrutiny & Time Trial',
        summary:
          'Every robot undergoes dimension, weight, and 24V safety inspection before running a solo timed lap across the obstacle track.',
      },
      {
        name: 'Round 2 · Semi-Final Knockout Heats',
        summary:
          'Top qualifying squads run dual-lane heats with added elevation chicanes and tight checkpoint gates.',
      },
      {
        name: 'Round 3 · Grand Finale Gauntlet',
        summary:
          'Finalists compete across the full extended all-terrain circuit for the fastest clean run.',
      },
    ],
    disqualificationRules: [
      'Pre-assembled commercial RC toy cars or store-bought kits are strictly prohibited.',
      'Touching the bot during a live run without marshal consent incurs a time penalty; repeated violations lead to disqualification.',
      'Damaging the arena track surface or exceeding the 24V DC power cap results in immediate removal.',
    ],
    judgingFocus: [
      { label: 'Net Track Completion Time & Speed', weight: '45%' },
      { label: 'Obstacle Checkpoints Cleared Cleanly', weight: '30%' },
      { label: 'Chassis Durability & Zero-Reset Control', weight: '15%' },
      { label: 'Wiring Safety & Scrutiny Compliance', weight: '10%' },
    ],
  },
  {
    id: 'line-follower',
    slug: 'line-follower',
    aliases: ['line-follower', 'linefollower', 'line follower'],
    number: 'Event 02',
    title: 'LINE FOLLOWER',
    officialName: 'Line Follower',
    category: 'Autonomous Robotics',
    subtitle: 'PID Pathfinding & Intersection Solver',
    thumbnail: ASSETS.eventLineFollower,
    accent: EVENT_COLORS.GREEN,
    feeInr: 150,
    teamSizeLabel: '2–5 Members',
    requiresAbstract: false,
    venue: 'Robostreaks Club, PMEC, Berhampur',
    coordinators: [
      {
        name: 'Rohan Jena',
        phone: '9437077889',
        displayPhone: '+91 94370 77889',
        role: 'Event Coordinator 01',
      },
      {
        name: 'Swati Nayak',
        phone: '9437233445',
        displayPhone: '+91 94372 33445',
        role: 'Event Coordinator 02',
      },
    ],
    specs: ['100% Autonomous', 'IR / Optical Array', '25-30 mm Track', 'Dry Run + Sprint'],
    description:
      'Program a self-contained autonomous robot that reads contrasting path lines, decodes acute turns, T-junctions, and grid gaps at peak velocity with zero manual input.',
    overview:
      'Line Follower challenges embedded firmware engineering and real-time control theory. Your completely untethered robot must read a 25–30 mm high-contrast path using optical/IR sensor arrays, execute sharp 90-degree and acute turns via PID loops, handle line breaks, and cross the finish marker autonomously.',
    bullets: [
      'Purely autonomous control using Arduino, STM32, ESP32, or Raspberry Pi',
      'PID-tuned multi-channel IR or camera sensor array for smooth high-speed turns',
      'Navigates 90-degree bends, cross-overs, dashed gaps, and finish zones',
      'Includes calibration dry run followed by official timed championship sprint',
    ],
    arenaFormat:
      '25-30 mm black path on white surface (and inverted segments) with marked checkpoints.',
    botLimit: 'Up to 25 x 25 x 25 cm · Fully untethered autonomous chassis',
    powerLimit: 'Onboard DC battery pack up to 16.8V / 24V DC cap',
    scoringNote:
      'Fastest flawless completion with zero manual intervention and maximum checkpoints hit.',
    rounds: [
      {
        name: 'Round 1 · Sensor Calibration & Dry Run',
        summary:
          'Teams get a fixed window to tune sensor thresholds to room lighting and verify start-to-finish tracking.',
      },
      {
        name: 'Round 2 · Qualifier Sprint',
        summary:
          'Robots run the official track solo with curves, acute angles, and T-intersections; top times advance.',
      },
      {
        name: 'Round 3 · Championship Precision Run',
        summary:
          'Advanced circuit featuring dashed gaps, cross-overs, and an inverted color zone for final podium standings.',
      },
    ],
    disqualificationRules: [
      'Any wireless remote intervention, Bluetooth override, or manual steering during the run causes immediate disqualification.',
      'Reprogramming or flashing firmware is allowed only in the designated pit area between official attempts.',
      'Leaving the track completely for more than 10 seconds ends the current attempt.',
    ],
    judgingFocus: [
      { label: 'Autonomous Lap Completion Speed', weight: '45%' },
      { label: 'Checkpoint Accuracy & Intersection Handling', weight: '30%' },
      { label: 'PID Stability & Minimal Oscillation', weight: '15%' },
      { label: 'Zero-Touch Execution & Clean Build', weight: '10%' },
    ],
  },
  {
    id: 'robo-sumo',
    slug: 'robo-sumo',
    aliases: ['robo-sumo', 'robosumo', 'robo sumo'],
    number: 'Event 03',
    title: 'ROBO SUMO',
    officialName: 'Robo Sumo',
    category: 'Dohyo Combat Duel',
    subtitle: 'Head-to-Head Ring Pushout Battle',
    thumbnail: ASSETS.eventRoboSumo,
    accent: EVENT_COLORS.RED,
    feeInr: 150,
    teamSizeLabel: '2–5 Members',
    requiresAbstract: false,
    venue: 'Activity Ground, In Front of Canara Bank, PMEC Berhampur',
    coordinators: [
      {
        name: 'Aarav Mohanty',
        phone: '9437011223',
        displayPhone: '+91 94370 11223',
        role: 'Event Coordinator 01',
      },
      {
        name: 'Debasis Panda',
        phone: '9437355667',
        displayPhone: '+91 94373 55667',
        role: 'Event Coordinator 02',
      },
    ],
    specs: ['Circular Dohyo', 'Wedge / Pusher Chassis', 'Kill-Switch Mandatory', 'Best of 3'],
    description:
      'Engineer a high-torque sumobot built for traction, front-wedge leverage, and tactical control to push rivals outside the raised circular Dohyo ring before time runs out.',
    overview:
      'Robo Sumo is a pure mechanical showdown of traction, center-of-gravity engineering, and wedge geometry. Two bots start inside the circular Dohyo ring and battle head-to-head to force the opponent completely outside the ring boundary without using destructive weapons.',
    bullets: [
      'High-traction rubber tires and low ground-clearance front scoop/wedge',
      'Zero destructive flame, liquid, magnetic, or entanglement hazards permitted',
      'Mandatory master power cut-off switch verified at PMEC pit scrutiny',
      'Head-to-head 2-minute bouts across knockout rounds until champion crowned',
    ],
    arenaFormat: 'Flat circular steel/wood Dohyo ring with high-contrast boundary border.',
    botLimit: 'Weight class bracket (up to 5 kg) · Fits inside starting zone cube',
    powerLimit: 'Max 24V DC · Insulated wiring & accessible emergency kill-switch',
    scoringNote:
      'First bot touching outside the Dohyo ring loses the bout; best of 3 rounds advances.',
    rounds: [
      {
        name: 'Round 1 · Weigh-In & Kill-Switch Scrutiny',
        summary:
          'Marshals verify total mass, starting box fit, non-destructive front wedge compliance, and instant power cut-off.',
      },
      {
        name: 'Round 2 · Knockout Bracket Bouts',
        summary:
          'Direct 1v1 bouts (Best of 3, max 2 minutes per bout). Pushing the opponent outside the Dohyo wins a point.',
      },
      {
        name: 'Round 3 · Semi-Finals & Dohyo Grand Final',
        summary:
          'Top four machines clash in full-intensity finals to claim the ROBOMANIA 2K27 Sumo Championship.',
      },
    ],
    disqualificationRules: [
      'Flames, corrosive liquids, RF jammers, sticky adhesives, suction fans, or entanglement nets are strictly banned.',
      'Sharp spinning blades or weapons designed to intentionally destroy or puncture an opponent chassis are prohibited.',
      'Immobilized bots that fail to move for 15 continuous seconds forfeit the bout.',
    ],
    judgingFocus: [
      { label: 'Dohyo Ring Pushout Wins (Best of 3)', weight: '60%' },
      { label: 'Control, Wedge Leverage & Aggression', weight: '20%' },
      { label: 'Chassis Integrity & Traction Design', weight: '10%' },
      { label: 'Kill-Switch & Arena Safety Compliance', weight: '10%' },
    ],
  },
  {
    id: 'the-innovation-challenge',
    slug: 'the-innovation-challenge',
    aliases: [
      'the-innovation-challenge',
      'innovation-challenge',
      'the innovation challenge',
      'innovation challenge',
    ],
    number: 'Event 04',
    title: 'THE INNOVATION CHALLENGE',
    officialName: 'The Innovation Challenge',
    category: 'Hardware & Tech Showcase',
    subtitle: 'Working Prototype, IoT & Engineering Expo',
    thumbnail: ASSETS.eventInnovationChallenge,
    accent: EVENT_COLORS.CYAN,
    feeInr: 150,
    teamSizeLabel: '2–5 Members',
    requiresAbstract: true,
    venue: 'Main Academic Building (Room - 110)',
    coordinators: [
      {
        name: 'Ananya Mishra',
        phone: '9437099100',
        displayPhone: '+91 94370 99100',
        role: 'Event Coordinator 01',
      },
      {
        name: 'Pratiksha Sahoo',
        phone: '9437466778',
        displayPhone: '+91 94374 66778',
        role: 'Event Coordinator 02',
      },
    ],
    specs: ['Abstract Required', 'Working Prototype', 'Hardware + Code', 'Jury Pitch'],
    description:
      'Design and demonstrate a practical hardware, robotics, embedded IoT, or full-stack engineering solution tackling challenges in automation, safety, energy, or campus tech.',
    overview:
      'The Innovation Challenge invites student builders to solve pressing real-world problems through functional hardware, IoT networks, robotics, or software-hardware systems. Teams upload their Project Abstract during registration and present their live working prototype to our engineering jury in Room 110.',
    bullets: [
      'Project Abstract upload is mandatory during event registration (exclusive to this event)',
      'Bring a live functioning prototype combining hardware circuitry and software',
      'Open domain across smart agriculture, disaster tech, clean energy & assistive bots',
      'Evaluated on real problem impact, hardware reliability, and live jury Q&A',
    ],
    arenaFormat:
      'Dedicated exhibition desk inside Main Academic Building (Room - 110) with live jury walkthroughs.',
    botLimit: 'Benchtop or portable prototype + uploaded Project Abstract',
    powerLimit: '230V AC pit bench socket or safe regulated DC battery supply',
    scoringNote:
      'Scored on novelty, working reliability under live inspection, feasibility, and clarity.',
    rounds: [
      {
        name: 'Stage 1 · Abstract Screening (Submitted at Registration)',
        summary:
          'Teams upload their project abstract (PDF/DOC/DOCX) while registering for The Innovation Challenge.',
      },
      {
        name: 'Stage 2 · Live Prototype Exhibition (Room - 110)',
        summary:
          'Squads set up their working hardware/software system at their allotted bench for live testing and walkthroughs.',
      },
      {
        name: 'Stage 3 · Jury Pitch & Q&A',
        summary:
          'Each team delivers a concise 5-minute demonstration followed by 3 minutes of technical Q&A with faculty & industry judges.',
      },
    ],
    disqualificationRules: [
      'Plagiarized projects or pre-bought off-the-shelf systems presented as original work will be disqualified.',
      'Registration without a valid Project Abstract upload will not be accepted for The Innovation Challenge.',
      'Unsafe high-voltage exposed mains wiring without proper insulation will not be permitted on exhibition tables.',
    ],
    judgingFocus: [
      { label: 'Working Prototype Reliability & Live Demo', weight: '35%' },
      { label: 'Originality & Real-World Problem Impact', weight: '25%' },
      { label: 'Engineering Architecture & Technical Depth', weight: '25%' },
      { label: 'Feasibility, Scalability & Jury Q&A', weight: '15%' },
    ],
  },
];

export function normalizeEventKey(raw?: string | null): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[_]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

export function getEventBySlug(slugOrName?: string | null): RobomaniaEvent | undefined {
  if (!slugOrName) return undefined;
  const decoded = decodeURIComponent(String(slugOrName)).trim().toLowerCase();
  const normalized = normalizeEventKey(decoded);

  return ROBOMANIA_EVENTS.find(
    (ev) =>
      ev.slug === normalized ||
      ev.officialName.toLowerCase() === decoded ||
      ev.title.toLowerCase() === decoded ||
      ev.aliases.some((alias) => alias === decoded || normalizeEventKey(alias) === normalized)
  );
}

export function matchEventOfficialName(themeVal?: string | null): OfficialEventName | 'Other' {
  const ev = getEventBySlug(themeVal);
  return ev ? ev.officialName : 'Other';
}
