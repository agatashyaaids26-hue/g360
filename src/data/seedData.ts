import type {
  ActivityObservation,
  AppNotification,
  ClarityLevel,
  Classroom,
  CommunicationActivity,
  CounsellorFollowup,
  DirectMessage,
  Growth360StoreState,
  InterestCategory,
  JournalEntry,
  MentoringSession,
  MoodLabel,
  ProgressHistoryEvent,
  StaffMember,
  StudentAchievement,
  StudentGrowthGoal,
  StudentInterest,
  StudentLearningResponse,
  StudentProfile,
  Subject,
  SupportRequest,
  SupportTicket,
  Topic,
  WeeklyChecklist,
  WellbeingCheckin,
} from '@/types/growth360';

const FIRST_NAMES = [
  'Aarav', 'Diya', 'Rohan', 'Ananya', 'Vivaan', 'Ishita', 'Kabir', 'Meera', 'Arjun', 'Sanya',
  'Aditya', 'Kavya', 'Reyansh', 'Neha', 'Siddharth', 'Tara', 'Karan', 'Pooja', 'Dev', 'Riya',
  'Pranav', 'Nandini', 'Harsh', 'Shreya', 'Nikhil', 'Zoya', 'Yash', 'Aisha', 'Varun', 'Tanvi',
  'Rishi', 'Sneha', 'Manav', 'Priya', 'Kunal', 'Aditi', 'Om', 'Bhavya', 'Gaurav', 'Simran',
  'Lakshya', 'Jhanvi', 'Aryan', 'Manya', 'Tejas', 'Kriti', 'Samar', 'Niharika', 'Vikram', 'Esha',
  'Parth', 'Ira', 'Shaurya', 'Pari', 'Dhruv', 'Muskan', 'Tanmay', 'Khushi', 'Vedant', 'Suhani',
  'Raghav', 'Anvi', 'Darsh', 'Lavanya', 'Aayush', 'charvi', 'Mihir', 'Trisha', 'Neel', 'Vanya',
];

const LAST_NAMES = [
  'Sharma', 'Patel', 'Nair', 'Kulkarni', 'Verma', 'Iyer', 'Deshmukh', 'Reddy', 'Bose', 'Mehta',
  'Gupta', 'Joshi', 'Rao', 'Chatterjee', 'Malhotra', 'Singh', 'Bhat', 'Choudhary', 'Menon', 'Saxena',
];

const HOBBY_POOL: Array<{ cat: InterestCategory; title: string; desc: string }> = [
  { cat: 'hobby', title: 'Astrophotography & Stargazing', desc: 'Captures lunar phases and tracks constellations using a beginner refractor telescope.' },
  { cat: 'creative', title: 'Digital Illustration & Storyboarding', desc: 'Designs visual science explainers and short comic panels.' },
  { cat: 'sports', title: 'Badminton & Agility Drills', desc: 'Plays district-level doubles and tracks endurance milestones.' },
  { cat: 'extracurricular', title: 'School Eco-Robotics Club', desc: 'Builds low-cost soil moisture sensors with microcontrollers.' },
  { cat: 'strength', title: 'Visual Systems Thinking', desc: 'Grasps complex concepts quickly when mapped as flow diagrams.' },
  { cat: 'career_interest', title: 'Sustainable Architecture & Design', desc: 'Interested in climate-resilient civic spaces and biomimicry.' },
  { cat: 'aspiration', title: 'Build Accessible EdTech Tools', desc: 'Hopes to design bilingual STEM simulations for rural classrooms.' },
  { cat: 'creative', title: 'Acoustic Guitar & Songwriting', desc: 'Composes reflective acoustic pieces during weekend breaks.' },
  { cat: 'sports', title: 'Long-Distance Running', desc: 'Trains for 5K community charity runs with steady weekly pacing.' },
  { cat: 'strength', title: 'Peer Mediation & Active Listening', desc: 'Helps classmates resolve group-project disagreements calmly.' },
  { cat: 'career_interest', title: 'Biomedical Engineering', desc: 'Fascinated by assistive prosthetics and rehabilitation sensors.' },
  { cat: 'aspiration', title: 'Lead a Student Science Podcast', desc: 'Aims to interview local researchers in plain language.' },
];

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function createInitialSeedState(): Growth360StoreState {
  const classrooms: Classroom[] = [
    {
      id: 'cls-10a',
      name: 'Grade 10 — Horizon Cohort A',
      gradeSection: '10-A',
      academicYear: '2026-27',
      leadTeacherId: 'staff-teacher-1',
    },
    {
      id: 'cls-10b',
      name: 'Grade 10 — Horizon Cohort B',
      gradeSection: '10-B',
      academicYear: '2026-27',
      leadTeacherId: 'staff-teacher-1',
    },
  ];

  const staff: StaffMember[] = [
    {
      id: 'staff-teacher-1',
      userId: 'user-staff-teacher-1',
      staffUid: 'G360-STF-101',
      fullName: 'Prof. Meera Nair',
      email: 'meera.nair@growth360.edu',
      role: 'teacher',
      department: 'Mathematics & Integrated STEM',
      officeHours: 'Mon & Thu, 3:30 PM – 4:45 PM',
      confidentialClearance: false,
      bio: 'Lead educator for Grade 10 Horizon Cohorts, focused on concept clarity and non-competitive mastery.',
    },
    {
      id: 'staff-mentor-1',
      userId: 'user-staff-mentor-1',
      staffUid: 'G360-MNT-204',
      fullName: 'Dr. Kabir Verma',
      email: 'kabir.verma@growth360.edu',
      role: 'mentor',
      department: 'Communication & Holistic Mentoring',
      specialisation: 'Student Confidence & Career Exploration',
      officeHours: 'Tue & Fri, 2:00 PM – 4:30 PM',
      confidentialClearance: false,
      bio: 'Guides students on communication milestones, public speaking alternatives, and personal aspirations.',
    },
    {
      id: 'staff-counsellor-1',
      userId: 'user-staff-counsellor-1',
      staffUid: 'G360-CNS-309',
      fullName: 'Ananya Sen',
      email: 'ananya.sen@growth360.edu',
      role: 'counsellor',
      department: 'Student Well-Being & Confidential Care',
      specialisation: 'Adolescent Support & Safe Dialogue',
      officeHours: 'Mon–Fri, 10:00 AM – 4:00 PM (Confidential Suite)',
      confidentialClearance: true,
      bio: 'Designated student well-being professional providing non-judgemental listening and voluntary support.',
    },
  ];

  const subjects: Subject[] = [
    { id: 'sub-math', classroomId: 'cls-10a', code: 'MATH-10', name: 'Mathematics', teacherId: 'staff-teacher-1' },
    { id: 'sub-sci', classroomId: 'cls-10a', code: 'SCI-10', name: 'Integrated Science', teacherId: 'staff-teacher-1' },
    { id: 'sub-eng', classroomId: 'cls-10a', code: 'ENG-10', name: 'English & Expression', teacherId: 'staff-mentor-1' },
    { id: 'sub-cs', classroomId: 'cls-10a', code: 'CS-10', name: 'Computational Thinking', teacherId: 'staff-teacher-1' },
    { id: 'sub-soc', classroomId: 'cls-10a', code: 'SOC-10', name: 'Civic & Global Studies', teacherId: 'staff-mentor-1' },
  ];

  const weeklyChecklists: WeeklyChecklist[] = [
    { id: 'chk-w12-math', classroomId: 'cls-10a', subjectId: 'sub-math', weekLabel: 'Week 12 (Dec 7 – Dec 11)', weekStart: '2026-12-07' },
    { id: 'chk-w12-sci', classroomId: 'cls-10a', subjectId: 'sub-sci', weekLabel: 'Week 12 (Dec 7 – Dec 11)', weekStart: '2026-12-07' },
    { id: 'chk-w12-cs', classroomId: 'cls-10a', subjectId: 'sub-cs', weekLabel: 'Week 12 (Dec 7 – Dec 11)', weekStart: '2026-12-07' },
    { id: 'chk-w12-eng', classroomId: 'cls-10a', subjectId: 'sub-eng', weekLabel: 'Week 12 (Dec 7 – Dec 11)', weekStart: '2026-12-07' },
    { id: 'chk-w12-soc', classroomId: 'cls-10a', subjectId: 'sub-soc', weekLabel: 'Week 12 (Dec 7 – Dec 11)', weekStart: '2026-12-07' },
  ];

  const topics: Topic[] = [
    { id: 'top-1', checklistId: 'chk-w12-math', subjectId: 'sub-math', chapterName: 'Ch. 4: Quadratic Equations', title: 'Quadratic Equations & Discriminant', description: 'Finding roots via factorisation, completing the square, and discriminant nature.' },
    { id: 'top-2', checklistId: 'chk-w12-math', subjectId: 'sub-math', chapterName: 'Ch. 5: Arithmetic Progressions', title: 'Nth Term & Sum Patterns', description: 'Modelling real-life growth sequences and finding partial sums.' },
    { id: 'top-3', checklistId: 'chk-w12-sci', subjectId: 'sub-sci', chapterName: 'Ch. 9: Light & Optics', title: 'Lens Formula & Ray Diagrams', description: 'Sign conventions and ray tracing for concave and convex lenses.' },
    { id: 'top-4', checklistId: 'chk-w12-sci', subjectId: 'sub-sci', chapterName: 'Ch. 10: Chemical Systems', title: 'Balancing Redox Equations', description: 'Tracing electron transfer in everyday reactions and corrosion.' },
    { id: 'top-5', checklistId: 'chk-w12-cs', subjectId: 'sub-cs', chapterName: 'Ch. 3: Algorithms', title: 'Recursion & State Trees', description: 'Visualising base cases and call-stack unwinding.' },
    { id: 'top-6', checklistId: 'chk-w12-cs', subjectId: 'sub-cs', chapterName: 'Ch. 4: Data Structures', title: 'Graphs & Path Exploration', description: 'Representing networks with adjacency lists and breadth-first traversal.' },
    { id: 'top-7', checklistId: 'chk-w12-eng', subjectId: 'sub-eng', chapterName: 'Unit 5: Persuasive Craft', title: 'Structuring Evidence-Backed Arguments', description: 'Balancing empathy, clarity, and credible citations.' },
    { id: 'top-8', checklistId: 'chk-w12-eng', subjectId: 'sub-eng', chapterName: 'Unit 6: Narrative Voice', title: 'Reflective Essay Tone', description: 'Writing authentic first-person observations without clichés.' },
    { id: 'top-9', checklistId: 'chk-w12-soc', subjectId: 'sub-soc', chapterName: 'Unit 4: Local Governance', title: 'Participatory Civic Budgeting', description: 'How municipalities prioritise youth and public transit infrastructure.' },
    { id: 'top-10', checklistId: 'chk-w12-soc', subjectId: 'sub-soc', chapterName: 'Unit 5: Climate Policy', title: 'Urban Heat Islands & Equity', description: 'Analysing green canopy distribution across neighbourhoods.' },
  ];

  // Generate exactly 70 fictional students
  const students: StudentProfile[] = [];
  const learningResponses: StudentLearningResponse[] = [];
  const interests: StudentInterest[] = [];
  const achievements: StudentAchievement[] = [];
  const growthGoals: StudentGrowthGoal[] = [];
  const wellbeingCheckins: WellbeingCheckin[] = [];
  const supportRequests: SupportRequest[] = [];
  const progressHistory: ProgressHistoryEvent[] = [];

  const clarityOptions: ClarityLevel[] = ['clear', 'needs_revision', 'difficult', 'help_requested'];
  const moodPool: MoodLabel[] = ['joyful', 'calm', 'neutral', 'calm', 'tired', 'stressed', 'joyful'];

  for (let i = 0; i < 70; i++) {
    const first = cap(FIRST_NAMES[i % FIRST_NAMES.length]);
    const last = LAST_NAMES[(i * 3 + Math.floor(i / 10)) % LAST_NAMES.length];
    const fullName = `${first} ${last}`;
    const num = String(i + 1).padStart(2, '0');
    const isCohortA = i < 35;
    const gradeSection = isCohortA ? '10-A' : '10-B';
    const classroomId = isCohortA ? 'cls-10a' : 'cls-10b';
    const studentId = `stu-${num}`;
    const userId = `user-stu-${num}`;

    students.push({
      id: studentId,
      userId,
      studentUid: `G360-STU-${String(i + 101).padStart(4, '0')}`,
      fullName,
      email: `${first.toLowerCase()}.${last.toLowerCase()}.${num}@student.growth360.edu`,
      rollNumber: `${gradeSection}-${isCohortA ? num : String(i - 34).padStart(2, '0')}`,
      gradeSection,
      classroomId,
      assignedMentorId: 'staff-mentor-1',
      assignedCounsellorId: 'staff-counsellor-1',
      careConsentMentorSummary: i % 3 === 0,
      aiInsightsEnabled: true,
      avatarInitials: `${first[0]}${last[0]}`,
    });

    // Learning responses across topics — intentionally make Quadratic Equations & Lens Formula highest difficulty
    topics.forEach((topic, tIdx) => {
      let clarity: ClarityLevel;
      if (topic.id === 'top-1') {
        // Quadratic Equations: ~48% report difficult/help_requested/needs_revision
        const r = (i + tIdx * 7) % 10;
        clarity = r < 3 ? 'difficult' : r < 5 ? 'help_requested' : r < 7 ? 'needs_revision' : 'clear';
      } else if (topic.id === 'top-3') {
        const r = (i * 3 + 2) % 10;
        clarity = r < 2 ? 'difficult' : r < 4 ? 'help_requested' : r < 6 ? 'needs_revision' : 'clear';
      } else if (topic.id === 'top-5') {
        const r = (i * 5 + 1) % 10;
        clarity = r < 2 ? 'difficult' : r < 5 ? 'needs_revision' : 'clear';
      } else {
        const r = (i + tIdx * 3) % 10;
        clarity = r === 0 ? 'difficult' : r < 3 ? 'needs_revision' : clarityOptions[0];
      }

      const needsHelp = clarity === 'help_requested';
      learningResponses.push({
        id: `lr-${num}-${topic.id}`,
        studentId,
        topicId: topic.id,
        clarity,
        confidenceNote: clarity === 'clear' ? 'Feels solid with practice problems.' : 'Want another worked example.',
        assistanceRequested: needsHelp,
        assistanceQuestion: needsHelp ? `Could we revisit ${topic.title} step-by-step during doubt hour?` : undefined,
        staffObservation: i < 5 && tIdx === 0 ? 'Shows strong geometric intuition; benefits from visual discriminant mapping.' : undefined,
        respondedAt: '2026-12-10T10:15:00Z',
      });
    });

    // Interests (2-3 per student)
    const h1 = HOBBY_POOL[i % HOBBY_POOL.length];
    const h2 = HOBBY_POOL[(i + 4) % HOBBY_POOL.length];
    const h3 = HOBBY_POOL[(i + 7) % HOBBY_POOL.length];
    [h1, h2, h3].forEach((item, idx) => {
      interests.push({
        id: `int-${num}-${idx}`,
        studentId,
        category: item.cat,
        title: item.title,
        description: item.desc,
        updatedAt: '2026-12-08T14:00:00Z',
      });
    });

    // Achievements
    achievements.push({
      id: `ach-${num}-1`,
      studentId,
      kind: i % 2 === 0 ? 'non_academic' : 'academic',
      title: i % 2 === 0 ? 'Community Climate Poster Showcase' : 'Peer Concept Explainer Recognition',
      issuerOrContext: 'Horizon School Assembly',
      achievedOn: '2026-11-18',
      stage: 'PRESENT',
    });

    if (i < 12) {
      achievements.push({
        id: `ach-${num}-2`,
        studentId,
        kind: 'certification',
        title: 'Foundations of Creative Problem Solving',
        issuerOrContext: 'OpenSTEM Youth Lab',
        achievedOn: '2026-08-22',
        stage: 'PAST',
      });
    }

    // Growth Goals
    growthGoals.push({
      id: `goal-${num}-1`,
      studentId,
      pillar: 'LEARN',
      title: 'Master Quadratic Discriminant word problems through visual sketches',
      subjectId: 'sub-math',
      chapterName: 'Ch. 4: Quadratic Equations',
      topicId: 'top-1',
      topicTitle: 'Quadratic Equations & Discriminant',
      targetDate: '2026-12-22',
      progressPct: 35 + ((i * 11) % 55),
      status: 'active',
      createdByRole: 'student',
    });
    growthGoals.push({
      id: `goal-${num}-2`,
      studentId,
      pillar: 'CONNECT',
      title: 'Present a 60-second reflection in Pair & Share without rushing',
      targetDate: '2026-12-28',
      progressPct: 45 + ((i * 7) % 50),
      status: 'active',
      createdByRole: 'mentor',
    });

    // Fictional Well-being Check-ins (Last 7 days for first 12 students, 3 days for rest)
    const daysCount = i < 12 ? 7 : 2;
    for (let d = 0; d < daysCount; d++) {
      const dateNum = 11 - d;
      const dateStr = `2026-12-${String(dateNum).padStart(2, '0')}`;
      // Give students stu-04 and stu-09 repeated 'stressed'/'tired' check-ins to demonstrate ATTENTION workflow state
      let mood: MoodLabel = moodPool[(i + d) % moodPool.length];
      let energy = 3 + ((i + d) % 3);
      if (i === 3 || i === 8) {
        mood = d % 2 === 0 ? 'stressed' : 'overwhelmed';
        energy = 2;
      }
      wellbeingCheckins.push({
        id: `wb-${num}-${dateStr}`,
        studentId,
        checkinDate: dateStr,
        skipped: false,
        moodLabel: mood,
        energyLevel: Math.min(5, Math.max(1, energy)),
        reflectionText:
          i === 3
            ? 'Feeling stretched balancing lab prep and family commute.'
            : 'Appreciated working with a partner during Science today.',
        shareSummaryWithCounsellor: true,
        createdAt: `${dateStr}T16:30:00Z`,
      });
    }

    // Support Requests for demonstration of CARE workflow states
    if (i === 3) {
      supportRequests.push({
        id: 'sr-demo-attention',
        studentId,
        assignedCounsellorId: 'staff-counsellor-1',
        workflowState: 'ATTENTION',
        topic: 'Weekly check-in rhythm & workload pacing',
        studentMessage: 'I noticed I have felt consistently tired this week and would welcome a gentle 15-minute chat on pacing.',
        preferredChannel: 'private_chat',
        isUrgent: false,
        status: 'OPEN',
        createdAt: '2026-12-10T11:20:00Z',
        updatedAt: '2026-12-10T11:20:00Z',
      });
    }
    if (i === 6) {
      supportRequests.push({
        id: 'sr-demo-requested',
        studentId,
        assignedCounsellorId: 'staff-counsellor-1',
        workflowState: 'SUPPORT_REQUESTED',
        topic: 'Confidential conversation about stage anxiety',
        studentMessage: 'I would like to speak privately before next week’s presentation activity about written alternatives.',
        preferredChannel: 'in_person',
        isUrgent: false,
        status: 'SCHEDULED',
        createdAt: '2026-12-11T09:10:00Z',
        updatedAt: '2026-12-11T10:05:00Z',
      });
    }

    // Progress History (PAST, PRESENT, FUTURE)
    if (i < 15) {
      progressHistory.push(
        {
          id: `ph-${num}-past`,
          studentId,
          pillar: 'LEARN',
          stage: 'PAST',
          eventTitle: 'Completed Grade 9 Foundation Portfolio',
          eventSummary: 'Demonstrated steady growth in algebraic reasoning and collaborative lab notes.',
          isConfidential: false,
          occurredAt: '2026-04-15T09:00:00Z',
        },
        {
          id: `ph-${num}-present`,
          studentId,
          pillar: 'CONNECT',
          stage: 'PRESENT',
          eventTitle: 'Active Idea Exchange Contributor',
          eventSummary: 'Offered constructive feedback to three peers using written and spoken summaries.',
          isConfidential: false,
          occurredAt: '2026-12-09T14:00:00Z',
        },
        {
          id: `ph-${num}-future`,
          studentId,
          pillar: 'LEARN',
          stage: 'FUTURE',
          eventTitle: 'Spring Interdisciplinary Maker Showcase',
          eventSummary: 'Targeting a prototype linking Civic Studies with computational modelling.',
          isConfidential: false,
          occurredAt: '2027-02-20T09:00:00Z',
        },
      );
    }
  }

  // Enrich Demo Student #1 (Aarav Sharma, stu-01) so the default student view feels alive
  const counsellorFollowups: CounsellorFollowup[] = [
    {
      id: 'cf-1',
      supportRequestId: 'sr-demo-requested',
      counsellorId: 'staff-counsellor-1',
      scheduledFor: '2026-12-13T11:30:00Z',
      actionNotes: 'Offered private 20-minute dialogue and coordinated with mentor for optional written reflection format.',
      followUpCompleted: false,
      createdAt: '2026-12-11T10:10:00Z',
    },
  ];

  const communicationActivities: CommunicationActivity[] = [
    {
      id: 'act-1',
      classroomId: 'cls-10a',
      title: 'Explain a Concept in Everyday Words',
      formatType: 'Speak for 60 Seconds',
      alternativeFormats: ['Written 120-Word Explainer', 'Paired 1-on-1 Dialogue'],
      description: 'Pick any idea from this week’s classes and explain why it matters to someone outside school.',
      weekLabel: 'Week 12',
      createdAt: '2026-12-07T08:30:00Z',
    },
    {
      id: 'act-2',
      classroomId: 'cls-10a',
      title: 'Civic Design Trade-offs',
      formatType: 'Pair and Share',
      alternativeFormats: ['Shared Sketch Note', 'Small-Group Dialogue'],
      description: 'Co-design a neighbourhood shaded walkway with a partner and listen for one idea you had not considered.',
      weekLabel: 'Week 12',
      createdAt: '2026-12-08T08:30:00Z',
    },
    {
      id: 'act-3',
      classroomId: 'cls-10a',
      title: 'Empathy in Everyday Scenarios',
      formatType: 'Real-World Role Play',
      alternativeFormats: ['Written Dialogue Script', 'Triad Discussion'],
      description: 'Practise resolving a team deadline misunderstanding respectfully and clearly.',
      weekLabel: 'Week 13 (Upcoming)',
      createdAt: '2026-12-10T09:00:00Z',
    },
  ];

  const activityObservations: ActivityObservation[] = [
    {
      id: 'obs-1',
      activityId: 'act-1',
      studentId: 'stu-01',
      observerName: 'Dr. Kabir Verma',
      participationMode: 'paired',
      strengthsNoted: ['Clear analogy use', 'Calm pacing', 'Respectful listening'],
      constructiveObservation: 'Aarav explained lens refraction using a camera analogy; great clarity when not rushed.',
      milestoneUnlocked: 'Structured Analogy Builder',
      observedAt: '2026-12-09T11:45:00Z',
    },
    {
      id: 'obs-2',
      activityId: 'act-2',
      studentId: 'stu-01',
      observerName: 'Dr. Kabir Verma',
      participationMode: 'written',
      strengthsNoted: ['Visual synthesis', 'Inclusive questioning'],
      constructiveObservation: 'Contributed thoughtful annotated sketches during Pair and Share.',
      observedAt: '2026-12-10T14:20:00Z',
    },
  ];

  const mentoringSessions: MentoringSession[] = [
    {
      id: 'ms-1',
      studentId: 'stu-01',
      mentorId: 'staff-mentor-1',
      title: 'Connecting Astronomy Interest with Optics & CS',
      agenda: 'Explore how lens physics and Python image stacking intersect for the Horizon showcase.',
      scheduledAt: '2026-12-14T15:30:00Z',
      durationMinutes: 25,
      status: 'confirmed',
    },
    {
      id: 'ms-2',
      studentId: 'stu-01',
      mentorId: 'staff-mentor-1',
      title: 'Mid-Term Reflection & Confidence Check-in',
      agenda: 'Review Term 1 communication milestones and select preferred activity formats.',
      scheduledAt: '2026-11-26T15:30:00Z',
      durationMinutes: 25,
      status: 'completed',
      sessionNotes: 'Student prefers starting with paired sharing before larger group dialogue; thriving in visual explanations.',
    },
    {
      id: 'ms-3',
      studentId: 'stu-02',
      mentorId: 'staff-mentor-1',
      title: 'Storyboarding Portfolio Planning',
      agenda: 'Review visual narrative drafts for Civic Studies.',
      scheduledAt: '2026-12-15T14:00:00Z',
      durationMinutes: 25,
      status: 'requested',
    },
  ];

  const messages: DirectMessage[] = [
    {
      id: 'msg-1',
      senderUserId: 'user-staff-mentor-1',
      recipientUserId: 'user-stu-01',
      senderName: 'Dr. Kabir Verma',
      studentId: 'stu-01',
      subject: 'Looking forward to Monday’s mentoring session',
      body: 'Hi Aarav, feel free to bring one lunar photograph or sketch you are proud of—we can map out your spring project milestones together.',
      isRead: false,
      createdAt: '2026-12-11T09:30:00Z',
    },
    {
      id: 'msg-2',
      senderUserId: 'user-stu-01',
      recipientUserId: 'user-staff-mentor-1',
      senderName: 'Aarav Sharma',
      studentId: 'stu-01',
      subject: 'Re: Looking forward to Monday’s mentoring session',
      body: 'Thank you Dr. Verma! I will bring my telescope exposure log and two questions about Quadratic Equations modelling.',
      isRead: true,
      createdAt: '2026-12-11T10:05:00Z',
    },
  ];

  const journalEntries: JournalEntry[] = [
    {
      id: 'jrn-1',
      studentId: 'stu-01',
      entryDate: '2026-12-11',
      title: 'Why sketching equations helps me breathe',
      content: 'When I tried solving quadratic word problems purely in symbols, I froze up. Drawing the parabola shape first made the roots feel intuitive.',
      moodTag: 'calm',
      isSharedWithMentor: true,
      sharedAt: '2026-12-11T12:00:00Z',
      updatedAt: '2026-12-11T12:00:00Z',
    },
    {
      id: 'jrn-2',
      studentId: 'stu-01',
      entryDate: '2026-12-09',
      title: 'Quiet thoughts after Robotics Club',
      content: 'Our moisture sensor worked on the third try. I still get nervous speaking in front of all 35 classmates, so I am glad written reflection is an option.',
      moodTag: 'reflective',
      isSharedWithMentor: false,
      updatedAt: '2026-12-09T19:15:00Z',
    },
  ];

  const tickets: SupportTicket[] = [
    {
      id: 'tkt-1',
      ticketCode: 'G360-TKT-1042',
      studentId: 'stu-01',
      assignedStaffUserId: 'user-staff-teacher-1',
      category: 'Website Problem',
      isConfidentialSafeguarding: false,
      priority: 'medium',
      status: 'IN PROGRESS',
      subject: 'Weekly checklist PDF export formatting on mobile',
      description: 'When viewing Week 12 checklist on a smaller phone screen, the chapter tag wraps tightly.',
      attachmentName: 'mobile-checklist-view.png',
      responses: [
        {
          id: 'tr-1',
          authorName: 'Prof. Meera Nair',
          authorRole: 'teacher',
          message: 'Thanks for flagging this, Aarav! Logged for our responsive layout update and shared a clean print view.',
          createdAt: '2026-12-10T16:00:00Z',
        },
      ],
      createdAt: '2026-12-10T13:15:00Z',
      updatedAt: '2026-12-10T16:00:00Z',
    },
    {
      id: 'tkt-2',
      ticketCode: 'G360-TKT-1048',
      studentId: 'stu-05',
      assignedStaffUserId: 'user-staff-mentor-1',
      category: 'General Query',
      isConfidentialSafeguarding: false,
      priority: 'low',
      status: 'OPEN',
      subject: 'Requesting extra Peer & Share prompt ideas for Eco Club',
      description: 'Can we suggest an environmental storytelling prompt for next week’s Idea Exchange?',
      responses: [],
      createdAt: '2026-12-11T08:45:00Z',
      updatedAt: '2026-12-11T08:45:00Z',
    },
  ];

  const notifications: AppNotification[] = [
    {
      id: 'not-1',
      userId: 'user-stu-01',
      pillar: 'CONNECT',
      title: 'Mentoring session confirmed',
      message: 'Dr. Kabir Verma confirmed "Connecting Astronomy Interest with Optics & CS" for Dec 14.',
      linkPath: '/student/connect',
      isRead: false,
      createdAt: '2026-12-11T09:30:00Z',
    },
    {
      id: 'not-2',
      userId: 'user-stu-01',
      pillar: 'LEARN',
      title: 'New Week 12 Clarity Checklist',
      message: '5 subject checklists are open for your self-paced learning clarity check.',
      linkPath: '/student/learn',
      isRead: false,
      createdAt: '2026-12-10T08:00:00Z',
    },
    {
      id: 'not-3',
      userId: 'user-stu-01',
      pillar: 'TICKET',
      title: 'Ticket G360-TKT-1042 updated',
      message: 'Status moved to IN PROGRESS with a reply from Prof. Meera Nair.',
      linkPath: '/student/tickets',
      isRead: true,
      createdAt: '2026-12-10T16:00:00Z',
    },
    {
      id: 'not-staff-1',
      userId: 'user-staff-counsellor-1',
      pillar: 'CARE',
      title: 'Confidential Support Request & Attention Alert',
      message: '1 student moved to ATTENTION state and 1 student has an active SUPPORT REQUESTED item.',
      linkPath: '/staff/care',
      isRead: false,
      createdAt: '2026-12-11T09:15:00Z',
    },
  ];

  return {
    isDemoData: true,
    classrooms,
    staff,
    students,
    subjects,
    weeklyChecklists,
    topics,
    learningResponses,
    interests,
    achievements,
    growthGoals,
    wellbeingCheckins,
    supportRequests,
    counsellorFollowups,
    communicationActivities,
    activityObservations,
    mentoringSessions,
    messages,
    journalEntries,
    tickets,
    notifications,
    progressHistory,
    auditLogs: [
      {
        id: 'aud-1',
        actorUserId: 'user-staff-counsellor-1',
        actorName: 'Ananya Sen',
        action: 'SCHEDULED_FOLLOWUP',
        resourceType: 'support_requests',
        resourceId: 'sr-demo-requested',
        metadata: { channel: 'in_person' },
        createdAt: '2026-12-11T10:10:00Z',
      },
    ],
  };
}
