export type UserRole = 'student' | 'teacher' | 'mentor' | 'counsellor' | 'admin';

export type Pillar = 'LEARN' | 'CARE' | 'CONNECT';

export type ClarityLevel = 'clear' | 'needs_revision' | 'difficult' | 'help_requested';

export type CareWorkflowState = 'NORMAL' | 'ATTENTION' | 'SUPPORT_REQUESTED';

export type MoodLabel = 'joyful' | 'calm' | 'neutral' | 'tired' | 'stressed' | 'overwhelmed';

export type TicketStatus = 'OPEN' | 'IN PROGRESS' | 'WAITING FOR RESPONSE' | 'RESOLVED' | 'CLOSED';

export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TicketCategory =
  | 'Website Problem'
  | 'Technical Bug'
  | 'Login & Authentication'
  | 'Mentor Concern'
  | 'Platform Complaint'
  | 'General Query'
  | 'Confidential Safeguarding';

export type DevelopmentStage = 'PAST' | 'PRESENT' | 'FUTURE';

export type CommunicationFormat =
  | 'Speak for 60 Seconds'
  | 'Pair and Share'
  | 'Idea Exchange'
  | 'Group Discussions'
  | 'Real-World Role Play'
  | 'Written Reflection'
  | 'Small-Group Dialogue';

export interface AuthSession {
  mode: 'supabase' | 'demo_sandbox';
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  studentId?: string;
  staffId?: string;
  staffVerified?: boolean;
  confidentialClearance?: boolean;
}

export interface StudentProfile {
  id: string;
  userId: string;
  studentUid: string; // e.g., G360-STU-0001
  fullName: string;
  email: string;
  rollNumber: string;
  gradeSection: string;
  classroomId: string;
  assignedMentorId: string;
  assignedCounsellorId: string;
  careConsentMentorSummary: boolean;
  aiInsightsEnabled: boolean;
  avatarInitials: string;
}

export interface StaffMember {
  id: string;
  userId: string;
  staffUid: string;
  fullName: string;
  email: string;
  role: 'teacher' | 'mentor' | 'counsellor';
  department: string;
  specialisation?: string;
  officeHours: string;
  confidentialClearance: boolean;
  bio: string;
}

export interface Classroom {
  id: string;
  name: string;
  gradeSection: string;
  academicYear: string;
  leadTeacherId: string;
}

export interface Subject {
  id: string;
  classroomId: string;
  code: string;
  name: string;
  teacherId: string;
}

export interface WeeklyChecklist {
  id: string;
  classroomId: string;
  subjectId: string;
  weekLabel: string;
  weekStart: string;
}

export interface Topic {
  id: string;
  checklistId: string;
  subjectId: string;
  chapterName: string;
  title: string;
  description: string;
}

export interface StudentLearningResponse {
  id: string;
  studentId: string;
  topicId: string;
  clarity: ClarityLevel;
  confidenceNote?: string;
  assistanceRequested: boolean;
  assistanceQuestion?: string;
  staffObservation?: string;
  respondedAt: string;
}

export type InterestCategory =
  | 'hobby'
  | 'extracurricular'
  | 'creative'
  | 'sports'
  | 'strength'
  | 'career_interest'
  | 'aspiration';

export interface StudentInterest {
  id: string;
  studentId: string;
  category: InterestCategory;
  title: string;
  description: string;
  updatedAt: string;
}

export interface StudentAchievement {
  id: string;
  studentId: string;
  kind: 'academic' | 'non_academic' | 'certification' | 'milestone';
  title: string;
  issuerOrContext: string;
  achievedOn: string;
  stage: DevelopmentStage;
}

export interface StudentGrowthGoal {
  id: string;
  studentId: string;
  pillar: Pillar;
  title: string;
  subjectId?: string;
  chapterName?: string;
  topicId?: string;
  topicTitle?: string;
  targetDate: string;
  progressPct: number;
  status: 'active' | 'completed' | 'paused';
  createdByRole: UserRole;
}

export interface WellbeingCheckin {
  id: string;
  studentId: string;
  checkinDate: string;
  skipped: boolean;
  moodLabel?: MoodLabel;
  energyLevel?: number; // 1-5
  reflectionText?: string;
  shareSummaryWithCounsellor: boolean;
  createdAt: string;
}

export interface SupportRequest {
  id: string;
  studentId: string;
  assignedCounsellorId: string;
  workflowState: CareWorkflowState;
  topic: string;
  studentMessage: string;
  preferredChannel: 'private_chat' | 'in_person' | 'audio_call';
  isUrgent: boolean;
  status: 'OPEN' | 'SCHEDULED' | 'IN_FOLLOWUP' | 'RESOLVED';
  createdAt: string;
  updatedAt: string;
}

export interface CounsellorFollowup {
  id: string;
  supportRequestId: string;
  counsellorId: string;
  scheduledFor?: string;
  actionNotes: string;
  followUpCompleted: boolean;
  createdAt: string;
}

export interface CommunicationActivity {
  id: string;
  classroomId: string;
  title: string;
  formatType: CommunicationFormat;
  alternativeFormats: string[];
  description: string;
  weekLabel: string;
  createdAt: string;
}

export interface ActivityObservation {
  id: string;
  activityId: string;
  studentId: string;
  observerName: string;
  participationMode: 'verbal' | 'written' | 'paired' | 'small_group';
  strengthsNoted: string[];
  constructiveObservation: string;
  milestoneUnlocked?: string;
  observedAt: string;
}

export interface MentoringSession {
  id: string;
  studentId: string;
  mentorId: string;
  title: string;
  agenda: string;
  scheduledAt: string;
  durationMinutes: number;
  status: 'requested' | 'confirmed' | 'completed' | 'cancelled';
  sessionNotes?: string;
}

export interface DirectMessage {
  id: string;
  senderUserId: string;
  recipientUserId: string;
  senderName: string;
  studentId: string;
  subject: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  studentId: string;
  entryDate: string;
  title: string;
  content: string;
  moodTag?: string;
  isSharedWithMentor: boolean;
  sharedAt?: string;
  updatedAt: string;
}

export interface TicketResponseItem {
  id: string;
  authorName: string;
  authorRole: UserRole;
  message: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  studentId: string;
  assignedStaffUserId?: string;
  category: TicketCategory;
  isConfidentialSafeguarding: boolean;
  priority: TicketPriority;
  status: TicketStatus;
  subject: string;
  description: string;
  attachmentName?: string;
  resolutionNotes?: string;
  responses: TicketResponseItem[];
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  pillar: Pillar | 'TICKET' | 'SYSTEM';
  title: string;
  message: string;
  linkPath: string;
  isRead: boolean;
  createdAt: string;
}

export interface ProgressHistoryEvent {
  id: string;
  studentId: string;
  pillar: Pillar;
  stage: DevelopmentStage;
  eventTitle: string;
  eventSummary: string;
  isConfidential: boolean;
  occurredAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorUserId: string;
  actorName: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface Growth360StoreState {
  isDemoData: true;
  classrooms: Classroom[];
  staff: StaffMember[];
  students: StudentProfile[];
  subjects: Subject[];
  weeklyChecklists: WeeklyChecklist[];
  topics: Topic[];
  learningResponses: StudentLearningResponse[];
  interests: StudentInterest[];
  achievements: StudentAchievement[];
  growthGoals: StudentGrowthGoal[];
  wellbeingCheckins: WellbeingCheckin[];
  supportRequests: SupportRequest[];
  counsellorFollowups: CounsellorFollowup[];
  communicationActivities: CommunicationActivity[];
  activityObservations: ActivityObservation[];
  mentoringSessions: MentoringSession[];
  messages: DirectMessage[];
  journalEntries: JournalEntry[];
  tickets: SupportTicket[];
  notifications: AppNotification[];
  progressHistory: ProgressHistoryEvent[];
  auditLogs: AuditLogEntry[];
}
