export type OptionKey = 'A' | 'B' | 'C' | 'D';

export type BloomLevel = 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6';

export type ConfidenceLevel = 'Ragu' | 'Cukup yakin' | 'Yakin';

export type GameMode = 'speed-clash' | 'rebut-sawah';

export interface QuestionOption {
  key: OptionKey;
  text: string;
}

export interface Question {
  id: string;
  subject: string;
  chapter: string;
  text: string;
  options: QuestionOption[];
  correctKey: OptionKey;
  explanation: string;
  hint?: string;
  bloom: BloomLevel;
  durationSec: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  nickname: string;
  initials: string;
  nis: string;
  className: string;
  school: string;
  weeklyPoints: number;
  weeklyDelta: string;
  totalPoints: number;
  rank: number;
  totalStudents: number;
  accuracy: number;
  streakDays: number;
  sessionsPlayed: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  initials: string;
  className: string;
  points: number;
  monthlyPoints?: number;
  rankChange?: number;
  accuracy: number;
  streakDays: number;
  isCurrentUser?: boolean;
}

export interface PracticeModule {
  id: string;
  title: string;
  shortTitle?: string;
  shortCode?: string;
  subject: string;
  chapterLabel: string;
  levelRange?: string;
  totalQuestions: number;
  completedQuestions: number;
  bestScore?: number;
  statusLabel: string;
  questionIds: string[];
  accentColor: 'blue' | 'teal' | 'orange' | 'amber';
}

export interface LiveRoom {
  code: string;
  mode: GameMode;
  title: string;
  subject: string;
  chapter: string;
  teacherName: string;
  joinedCount: number;
  questionIds: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
  targetPath?: string;
}

export type TeamId = 'A' | 'B' | 'C' | 'D';

export interface TeamInfo {
  id: TeamId;
  name: string;
  shortLabel: string;
  colorHex: string;
  bgClass: string;
  textClass: string;
  captainName: string;
  memberCount: number;
  score: number;
}

export interface GridTile {
  row: number;
  col: number;
  coordLabel: string;
  points: number;
  owner: TeamId | null;
  isLumbung?: boolean;
}
