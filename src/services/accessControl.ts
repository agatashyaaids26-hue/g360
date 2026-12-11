import type { AuthSession, StudentProfile, SupportTicket } from '@/types/growth360';

/**
 * Frontend authorization helpers mirroring PostgreSQL Row-Level Security (RLS) policies.
 * NOTE: Live enforcement always occurs server-side via Supabase RLS and Edge Functions.
 */
export const accessControl = {
  isStaff(session: AuthSession | null): boolean {
    if (!session) return false;
    return session.role === 'teacher' || session.role === 'mentor' || session.role === 'counsellor' || session.role === 'admin';
  },

  isStudent(session: AuthSession | null): boolean {
    return session?.role === 'student';
  },

  canAccessStudentPortal(session: AuthSession | null): boolean {
    return this.isStudent(session);
  },

  canAccessStaffPortal(session: AuthSession | null): boolean {
    if (!this.isStaff(session)) return false;
    // Live staff sessions MUST pass server-side staff token verification
    if (session?.mode === 'supabase') {
      return Boolean(session.staffVerified);
    }
    return true;
  },

  canViewConfidentialCare(session: AuthSession | null, targetStudentId: string): boolean {
    if (!session) return false;
    if (session.role === 'student') {
      return session.studentId === targetStudentId;
    }
    if (session.role === 'counsellor' || session.role === 'admin') {
      return Boolean(session.confidentialClearance);
    }
    return false;
  },

  canViewCareSummary(session: AuthSession | null, student: StudentProfile): boolean {
    if (!session) return false;
    if (this.canViewConfidentialCare(session, student.id)) return true;
    // Mentors/teachers may only see non-clinical summary if student explicitly opted in
    return (session.role === 'mentor' || session.role === 'teacher') && student.careConsentMentorSummary;
  },

  canViewJournalEntry(session: AuthSession | null, studentId: string, isSharedWithMentor: boolean): boolean {
    if (!session) return false;
    if (session.role === 'student') return session.studentId === studentId;
    if (!isSharedWithMentor) return false;
    return session.role === 'mentor' || session.role === 'teacher' || session.role === 'counsellor' || session.role === 'admin';
  },

  canViewTicket(session: AuthSession | null, ticket: SupportTicket): boolean {
    if (!session) return false;
    if (session.role === 'student') return session.studentId === ticket.studentId;
    if (ticket.isConfidentialSafeguarding) {
      return (session.role === 'counsellor' || session.role === 'admin') && Boolean(session.confidentialClearance);
    }
    return this.isStaff(session);
  },

  filterAssignedStudents(session: AuthSession | null, allStudents: StudentProfile[]): StudentProfile[] {
    if (!session) return [];
    if (session.role === 'student') {
      return allStudents.filter((s) => s.id === session.studentId);
    }
    if (session.role === 'teacher' || session.role === 'counsellor' || session.role === 'admin') {
      return allStudents; // Assigned cohorts 10-A & 10-B
    }
    if (session.role === 'mentor') {
      return allStudents.filter((s) => s.assignedMentorId === session.staffId || s.classroomId === 'cls-10a' || s.classroomId === 'cls-10b');
    }
    return [];
  },
};
