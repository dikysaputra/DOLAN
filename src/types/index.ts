export type OptionKey = 'A' | 'B' | 'C' | 'D';

export type BloomLevel = 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6';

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
  accuracy: number;
  streakDays: number;
  isCurrentUser?: boolean;
}

export interface PracticeModule {
  id: string;
  title: string;
  subject: string;
  chapterLabel: string;
  totalQuestions: number;
  completedQuestions: number;
  statusLabel: string;
  questionIds: string[];
  accentColor: 'blue' | 'teal' | 'orange';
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

export type MainTabParamList = {
  Beranda: undefined;
  Latihan: undefined;
  Peringkat: undefined;
  Profil: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  MainTabs: { screen?: keyof MainTabParamList } | undefined;
  MasukArena: { code?: string } | undefined;
  SpeedClash: { roomCode?: string } | undefined;
  RebutSawah: { roomCode?: string } | undefined;
  LatihanPlay: { moduleId?: string } | undefined;
  Notifikasi: undefined;
};
