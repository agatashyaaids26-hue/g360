import { createInitialSeedState } from '@/data/seedData';
import type {
  ActivityObservation,
  AuditLogEntry,
  ClarityLevel,
  CommunicationActivity,
  CounsellorFollowup,
  DirectMessage,
  Growth360StoreState,
  InterestCategory,
  JournalEntry,
  MentoringSession,
  MoodLabel,
  Pillar,
  ProgressHistoryEvent,
  StudentAchievement,
  StudentGrowthGoal,
  StudentInterest,
  StudentLearningResponse,
  SupportRequest,
  SupportTicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  Topic,
  UserRole,
  WellbeingCheckin,
} from '@/types/growth360';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';

const STORE_KEY = 'growth360_demo_store_v1';

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export const dataService = {
  loadStore(): Growth360StoreState {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (raw) {
        return JSON.parse(raw) as Growth360StoreState;
      }
    } catch {
      // ignore storage errors and reseed
    }
    const seed = createInitialSeedState();
    this.saveStore(seed);
    return seed;
  },

  saveStore(state: Growth360StoreState): void {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota edge cases
    }
  },

  resetDemoStore(): Growth360StoreState {
    const seed = createInitialSeedState();
    this.saveStore(seed);
    return seed;
  },

  async logAudit(entry: Omit<AuditLogEntry, 'id' | 'createdAt'>): Promise<void> {
    const state = this.loadStore();
    state.auditLogs.unshift({
      ...entry,
      id: uid('aud'),
      createdAt: new Date().toISOString(),
    });
    this.saveStore(state);

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      await supabase?.functions
        .invoke('audit-log', {
          body: {
            action: entry.action,
            resourceType: entry.resourceType,
            resourceId: entry.resourceId,
            metadata: entry.metadata ?? {},
          },
        })
        .catch(() => undefined);
    }
  },

  // ------------------ LEARN OPERATIONS ------------------
  upsertLearningResponse(
    studentId: string,
    topicId: string,
    clarity: ClarityLevel,
    assistanceRequested: boolean,
    assistanceQuestion?: string,
  ): Growth360StoreState {
    const state = this.loadStore();
    const idx = state.learningResponses.findIndex((r) => r.studentId === studentId && r.topicId === topicId);
    const updatedItem: StudentLearningResponse = {
      id: idx >= 0 ? state.learningResponses[idx].id : uid('lr'),
      studentId,
      topicId,
      clarity,
      assistanceRequested,
      assistanceQuestion: assistanceQuestion?.trim() || undefined,
      staffObservation: idx >= 0 ? state.learningResponses[idx].staffObservation : undefined,
      respondedAt: new Date().toISOString(),
    };
    if (idx >= 0) {
      state.learningResponses[idx] = updatedItem;
    } else {
      state.learningResponses.push(updatedItem);
    }

    if (assistanceRequested) {
      const topic = state.topics.find((t) => t.id === topicId);
      state.progressHistory.unshift({
        id: uid('ph'),
        studentId,
        pillar: 'LEARN',
        stage: 'PRESENT',
        eventTitle: `Requested clarification on ${topic?.title ?? 'topic'}`,
        eventSummary: assistanceQuestion?.trim() || 'Flagged for guided concept clarification.',
        isConfidential: false,
        occurredAt: new Date().toISOString(),
      });
    }

    this.saveStore(state);
    return state;
  },

  addStaffLearningObservation(responseId: string, observation: string): Growth360StoreState {
    const state = this.loadStore();
    const item = state.learningResponses.find((r) => r.id === responseId);
    if (item) {
      item.staffObservation = observation.trim();
      this.saveStore(state);
    }
    return state;
  },

  createTopic(subjectId: string, chapterName: string, title: string, description: string): Growth360StoreState {
    const state = this.loadStore();
    const checklist = state.weeklyChecklists.find((c) => c.subjectId === subjectId) ?? state.weeklyChecklists[0];
    const newTopic: Topic = {
      id: uid('top'),
      checklistId: checklist.id,
      subjectId,
      chapterName: chapterName.trim(),
      title: title.trim(),
      description: description.trim(),
    };
    state.topics.push(newTopic);
    this.saveStore(state);
    return state;
  },

  addInterest(studentId: string, category: InterestCategory, title: string, description: string): Growth360StoreState {
    const state = this.loadStore();
    const item: StudentInterest = {
      id: uid('int'),
      studentId,
      category,
      title: title.trim(),
      description: description.trim(),
      updatedAt: new Date().toISOString(),
    };
    state.interests.unshift(item);
    this.saveStore(state);
    return state;
  },

  deleteInterest(interestId: string): Growth360StoreState {
    const state = this.loadStore();
    state.interests = state.interests.filter((i) => i.id !== interestId);
    this.saveStore(state);
    return state;
  },

  addAchievement(
    studentId: string,
    kind: StudentAchievement['kind'],
    title: string,
    issuerOrContext: string,
    achievedOn: string,
  ): Growth360StoreState {
    const state = this.loadStore();
    const ach: StudentAchievement = {
      id: uid('ach'),
      studentId,
      kind,
      title: title.trim(),
      issuerOrContext: issuerOrContext.trim(),
      achievedOn,
      stage: 'PRESENT',
    };
    state.achievements.unshift(ach);
    state.progressHistory.unshift({
      id: uid('ph'),
      studentId,
      pillar: 'LEARN',
      stage: 'PRESENT',
      eventTitle: `Achievement recorded: ${ach.title}`,
      eventSummary: ach.issuerOrContext,
      isConfidential: false,
      occurredAt: new Date().toISOString(),
    });
    this.saveStore(state);
    return state;
  },

  addGrowthGoal(
    studentId: string,
    pillar: Pillar,
    title: string,
    targetDate: string,
    createdByRole: UserRole,
    meta?: {
      subjectId?: string;
      chapterName?: string;
      topicId?: string;
      topicTitle?: string;
    },
  ): Growth360StoreState {
    const state = this.loadStore();
    const goal: StudentGrowthGoal = {
      id: uid('goal'),
      studentId,
      pillar,
      title: title.trim(),
      subjectId: meta?.subjectId || undefined,
      chapterName: meta?.chapterName?.trim() || undefined,
      topicId: meta?.topicId || undefined,
      topicTitle: meta?.topicTitle?.trim() || undefined,
      targetDate,
      progressPct: 10,
      status: 'active',
      createdByRole,
    };
    state.growthGoals.unshift(goal);
    state.progressHistory.unshift({
      id: uid('ph'),
      studentId,
      pillar,
      stage: 'FUTURE',
      eventTitle: `New ${pillar} Goal: ${goal.title}`,
      eventSummary: meta?.chapterName
        ? `${meta.chapterName}${meta.topicTitle ? ` · ${meta.topicTitle}` : ''} (Target: ${targetDate})`
        : `Target date: ${targetDate}`,
      isConfidential: false,
      occurredAt: new Date().toISOString(),
    });
    this.saveStore(state);
    return state;
  },

  updateGoalProgress(goalId: string, progressPct: number): Growth360StoreState {
    const state = this.loadStore();
    const goal = state.growthGoals.find((g) => g.id === goalId);
    if (goal) {
      goal.progressPct = Math.min(100, Math.max(0, progressPct));
      goal.status = goal.progressPct >= 100 ? 'completed' : 'active';
      this.saveStore(state);
    }
    return state;
  },

  // ------------------ CARE OPERATIONS ------------------
  submitWellbeingCheckin(
    studentId: string,
    payload: {
      skipped: boolean;
      moodLabel?: MoodLabel;
      energyLevel?: number;
      reflectionText?: string;
      shareSummaryWithCounsellor: boolean;
    },
  ): Growth360StoreState {
    const state = this.loadStore();
    const today = new Date().toISOString().slice(0, 10);
    const existingIdx = state.wellbeingCheckins.findIndex((c) => c.studentId === studentId && c.checkinDate === today);

    const record: WellbeingCheckin = {
      id: existingIdx >= 0 ? state.wellbeingCheckins[existingIdx].id : uid('wb'),
      studentId,
      checkinDate: today,
      skipped: payload.skipped,
      moodLabel: payload.skipped ? undefined : payload.moodLabel,
      energyLevel: payload.skipped ? undefined : payload.energyLevel,
      reflectionText: payload.skipped ? undefined : payload.reflectionText?.trim() || undefined,
      shareSummaryWithCounsellor: payload.shareSummaryWithCounsellor,
      createdAt: new Date().toISOString(),
    };

    if (existingIdx >= 0) {
      state.wellbeingCheckins[existingIdx] = record;
    } else {
      state.wellbeingCheckins.unshift(record);
    }

    // Check for repeated stressed/overwhelmed check-ins -> trigger gentle ATTENTION offer
    if (!payload.skipped && (payload.moodLabel === 'stressed' || payload.moodLabel === 'overwhelmed')) {
      const recent = state.wellbeingCheckins
        .filter((c) => c.studentId === studentId && !c.skipped)
        .slice(0, 3);
      const concerningCount = recent.filter((c) => c.moodLabel === 'stressed' || c.moodLabel === 'overwhelmed').length;
      const hasOpenReq = state.supportRequests.some((r) => r.studentId === studentId && r.status !== 'RESOLVED');
      if (concerningCount >= 2 && !hasOpenReq) {
        state.supportRequests.unshift({
          id: uid('sr'),
          studentId,
          assignedCounsellorId: 'staff-counsellor-1',
          workflowState: 'ATTENTION',
          topic: 'Gentle check-in invitation',
          studentMessage: 'Repeated challenging check-ins noted — voluntary private support option offered.',
          preferredChannel: 'private_chat',
          isUrgent: false,
          status: 'OPEN',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }
    }

    this.saveStore(state);
    return state;
  },

  createSupportRequest(
    studentId: string,
    topic: string,
    studentMessage: string,
    preferredChannel: SupportRequest['preferredChannel'],
    isUrgent: boolean,
  ): Growth360StoreState {
    const state = this.loadStore();
    const req: SupportRequest = {
      id: uid('sr'),
      studentId,
      assignedCounsellorId: 'staff-counsellor-1',
      workflowState: 'SUPPORT_REQUESTED',
      topic: topic.trim(),
      studentMessage: studentMessage.trim(),
      preferredChannel,
      isUrgent,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.supportRequests.unshift(req);

    state.notifications.unshift({
      id: uid('not'),
      userId: 'user-staff-counsellor-1',
      pillar: 'CARE',
      title: isUrgent ? 'Urgent Confidential Support Request' : 'New Confidential Support Request',
      message: `A student requested support regarding "${req.topic}".`,
      linkPath: '/staff/care',
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    this.saveStore(state);
    return state;
  },

  addCounsellorFollowup(
    supportRequestId: string,
    counsellorId: string,
    actionNotes: string,
    scheduledFor: string | undefined,
    newStatus: SupportRequest['status'],
  ): Growth360StoreState {
    const state = this.loadStore();
    const req = state.supportRequests.find((r) => r.id === supportRequestId);
    if (req) {
      req.status = newStatus;
      req.updatedAt = new Date().toISOString();
      const followup: CounsellorFollowup = {
        id: uid('cf'),
        supportRequestId,
        counsellorId,
        scheduledFor: scheduledFor || undefined,
        actionNotes: actionNotes.trim(),
        followUpCompleted: newStatus === 'RESOLVED',
        createdAt: new Date().toISOString(),
      };
      state.counsellorFollowups.unshift(followup);
      this.saveStore(state);
    }
    return state;
  },

  // ------------------ CONNECT OPERATIONS ------------------
  createJournalEntry(
    studentId: string,
    title: string,
    content: string,
    moodTag: string,
    isSharedWithMentor: boolean,
  ): Growth360StoreState {
    const state = this.loadStore();
    const now = new Date().toISOString();
    const entry: JournalEntry = {
      id: uid('jrn'),
      studentId,
      entryDate: now.slice(0, 10),
      title: title.trim(),
      content: content.trim(),
      moodTag: moodTag.trim() || undefined,
      isSharedWithMentor,
      sharedAt: isSharedWithMentor ? now : undefined,
      updatedAt: now,
    };
    state.journalEntries.unshift(entry);
    this.saveStore(state);
    return state;
  },

  updateJournalEntry(
    entryId: string,
    updates: Partial<Pick<JournalEntry, 'title' | 'content' | 'moodTag' | 'isSharedWithMentor'>>,
  ): Growth360StoreState {
    const state = this.loadStore();
    const entry = state.journalEntries.find((j) => j.id === entryId);
    if (entry) {
      if (updates.title !== undefined) entry.title = updates.title.trim();
      if (updates.content !== undefined) entry.content = updates.content.trim();
      if (updates.moodTag !== undefined) entry.moodTag = updates.moodTag.trim() || undefined;
      if (updates.isSharedWithMentor !== undefined) {
        entry.isSharedWithMentor = updates.isSharedWithMentor;
        entry.sharedAt = updates.isSharedWithMentor ? new Date().toISOString() : undefined;
      }
      entry.updatedAt = new Date().toISOString();
      this.saveStore(state);
    }
    return state;
  },

  deleteJournalEntry(entryId: string): Growth360StoreState {
    const state = this.loadStore();
    state.journalEntries = state.journalEntries.filter((j) => j.id !== entryId);
    this.saveStore(state);
    return state;
  },

  requestMentoringSession(
    studentId: string,
    mentorId: string,
    title: string,
    agenda: string,
    scheduledAt: string,
  ): Growth360StoreState {
    const state = this.loadStore();
    const session: MentoringSession = {
      id: uid('ms'),
      studentId,
      mentorId,
      title: title.trim(),
      agenda: agenda.trim(),
      scheduledAt,
      durationMinutes: 25,
      status: 'requested',
    };
    state.mentoringSessions.unshift(session);
    this.saveStore(state);
    return state;
  },

  updateMentoringSessionStatus(
    sessionId: string,
    status: MentoringSession['status'],
    sessionNotes?: string,
  ): Growth360StoreState {
    const state = this.loadStore();
    const s = state.mentoringSessions.find((m) => m.id === sessionId);
    if (s) {
      s.status = status;
      if (sessionNotes !== undefined) s.sessionNotes = sessionNotes.trim();
      this.saveStore(state);
    }
    return state;
  },

  sendDirectMessage(
    senderUserId: string,
    recipientUserId: string,
    senderName: string,
    studentId: string,
    subject: string,
    body: string,
  ): Growth360StoreState {
    const state = this.loadStore();
    const msg: DirectMessage = {
      id: uid('msg'),
      senderUserId,
      recipientUserId,
      senderName,
      studentId,
      subject: subject.trim(),
      body: body.trim(),
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    state.messages.unshift(msg);
    this.saveStore(state);
    return state;
  },

  createCommunicationActivity(
    classroomId: string,
    title: string,
    formatType: CommunicationActivity['formatType'],
    alternativeFormats: string[],
    description: string,
    weekLabel: string,
  ): Growth360StoreState {
    const state = this.loadStore();
    state.communicationActivities.unshift({
      id: uid('act'),
      classroomId,
      title: title.trim(),
      formatType,
      alternativeFormats,
      description: description.trim(),
      weekLabel: weekLabel.trim(),
      createdAt: new Date().toISOString(),
    });
    this.saveStore(state);
    return state;
  },

  addActivityObservation(
    activityId: string,
    studentId: string,
    observerName: string,
    participationMode: ActivityObservation['participationMode'],
    strengthsNoted: string[],
    constructiveObservation: string,
    milestoneUnlocked?: string,
  ): Growth360StoreState {
    const state = this.loadStore();
    const obs: ActivityObservation = {
      id: uid('obs'),
      activityId,
      studentId,
      observerName,
      participationMode,
      strengthsNoted,
      constructiveObservation: constructiveObservation.trim(),
      milestoneUnlocked: milestoneUnlocked?.trim() || undefined,
      observedAt: new Date().toISOString(),
    };
    state.activityObservations.unshift(obs);
    state.progressHistory.unshift({
      id: uid('ph'),
      studentId,
      pillar: 'CONNECT',
      stage: 'PRESENT',
      eventTitle: milestoneUnlocked ? `Milestone: ${milestoneUnlocked}` : 'Communication Observation Recorded',
      eventSummary: constructiveObservation.trim(),
      isConfidential: false,
      occurredAt: new Date().toISOString(),
    });
    this.saveStore(state);
    return state;
  },

  // ------------------ TICKETS & NOTIFICATIONS ------------------
  createTicket(payload: {
    studentId: string;
    category: TicketCategory;
    priority: TicketPriority;
    subject: string;
    description: string;
    attachmentName?: string;
  }): Growth360StoreState {
    const state = this.loadStore();
    const isSafeguarding = payload.category === 'Confidential Safeguarding' || payload.category === 'Mentor Concern';
    const ticketCode = `G360-TKT-${Math.floor(1050 + Math.random() * 8900)}`;
    const ticket: SupportTicket = {
      id: uid('tkt'),
      ticketCode,
      studentId: payload.studentId,
      assignedStaffUserId: isSafeguarding ? 'user-staff-counsellor-1' : 'user-staff-teacher-1',
      category: payload.category,
      isConfidentialSafeguarding: isSafeguarding,
      priority: payload.priority,
      status: 'OPEN',
      subject: payload.subject.trim(),
      description: payload.description.trim(),
      attachmentName: payload.attachmentName,
      responses: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.tickets.unshift(ticket);
    this.saveStore(state);
    return state;
  },

  updateTicket(
    ticketId: string,
    updates: {
      status?: TicketStatus;
      priority?: TicketPriority;
      assignedStaffUserId?: string;
      resolutionNotes?: string;
      reply?: { authorName: string; authorRole: UserRole; message: string };
    },
  ): Growth360StoreState {
    const state = this.loadStore();
    const t = state.tickets.find((item) => item.id === ticketId);
    if (t) {
      if (updates.status) t.status = updates.status;
      if (updates.priority) t.priority = updates.priority;
      if (updates.assignedStaffUserId) t.assignedStaffUserId = updates.assignedStaffUserId;
      if (updates.resolutionNotes !== undefined) t.resolutionNotes = updates.resolutionNotes.trim();
      if (updates.reply && updates.reply.message.trim()) {
        t.responses.push({
          id: uid('tr'),
          authorName: updates.reply.authorName,
          authorRole: updates.reply.authorRole,
          message: updates.reply.message.trim(),
          createdAt: new Date().toISOString(),
        });
      }
      t.updatedAt = new Date().toISOString();
      this.saveStore(state);
    }
    return state;
  },

  markNotificationRead(notificationId: string): Growth360StoreState {
    const state = this.loadStore();
    const n = state.notifications.find((item) => item.id === notificationId);
    if (n) {
      n.isRead = true;
      this.saveStore(state);
    }
    return state;
  },

  addProgressEvent(event: Omit<ProgressHistoryEvent, 'id' | 'occurredAt'>): Growth360StoreState {
    const state = this.loadStore();
    state.progressHistory.unshift({
      ...event,
      id: uid('ph'),
      occurredAt: new Date().toISOString(),
    });
    this.saveStore(state);
    return state;
  },

  updateStudentProfile(
    studentId: string,
    updates: {
      fullName: string;
      email: string;
      gradeSection: string;
      rollNumber: string;
      careConsentMentorSummary: boolean;
      aiInsightsEnabled: boolean;
    },
  ): Growth360StoreState {
    const state = this.loadStore();
    const stu = state.students.find((s) => s.id === studentId);
    if (stu) {
      const cleanName = updates.fullName.trim();
      const parts = cleanName.split(/\s+/).filter(Boolean);
      stu.fullName = cleanName || stu.fullName;
      stu.email = updates.email.trim() || stu.email;
      stu.gradeSection = updates.gradeSection.trim() || stu.gradeSection;
      stu.rollNumber = updates.rollNumber.trim() || stu.rollNumber;
      stu.careConsentMentorSummary = updates.careConsentMentorSummary;
      stu.aiInsightsEnabled = updates.aiInsightsEnabled;
      if (parts.length >= 2) {
        stu.avatarInitials = `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
      } else if (parts.length === 1) {
        stu.avatarInitials = parts[0].slice(0, 2).toUpperCase();
      }
      this.saveStore(state);
    }
    return state;
  },

  updateStaffProfile(
    staffId: string,
    updates: {
      fullName: string;
      email: string;
      department: string;
      specialisation?: string;
      officeHours: string;
      bio: string;
    },
  ): Growth360StoreState {
    const state = this.loadStore();
    const member = state.staff.find((m) => m.id === staffId);
    if (member) {
      member.fullName = updates.fullName.trim() || member.fullName;
      member.email = updates.email.trim() || member.email;
      member.department = updates.department.trim() || member.department;
      member.specialisation = updates.specialisation?.trim() || undefined;
      member.officeHours = updates.officeHours.trim() || member.officeHours;
      member.bio = updates.bio.trim();
      this.saveStore(state);
    }
    return state;
  },
};
