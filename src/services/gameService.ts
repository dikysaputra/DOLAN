import mockData from '../data/mockData.json';
import questionsData from '../data/questions.json';
import type {
  GridTile,
  LeaderboardEntry,
  LiveRoom,
  NotificationItem,
  PracticeModule,
  Question,
  StudentProfile,
  TeamId,
  TeamInfo,
} from '../types';

const STORAGE_KEYS = {
  STUDENT: 'dolan_student_v1',
  PRACTICE: 'dolan_practice_v1',
  PRACTICE_META: 'dolan_practice_meta_v1',
  NOTIFICATIONS: 'dolan_notifications_v1',
  REBUT_SAWAH: 'dolan_rebut_sawah_v1',
} as const;

const ALL_QUESTIONS: Question[] = [
  ...(questionsData.matematika_bab3 as Question[]),
  ...(questionsData.matematika_bab2_fungsi as Question[]),
  ...(questionsData.biologi_bab2 as Question[]),
  ...(questionsData.sejarah_pergerakan as Question[]),
];

const QUESTION_MAP = new Map<string, Question>(ALL_QUESTIONS.map((q) => [q.id, q]));

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export const gameService = {
  // --- Student Profile ---
  getStudentProfile(): StudentProfile {
    const base = mockData.student as StudentProfile;
    const saved = safeReadStorage<Partial<StudentProfile>>(STORAGE_KEYS.STUDENT, {});
    const merged = { ...base, ...saved };
    // Recompute rank dynamically from leaderboard
    const board = this.getLeaderboardRaw(merged);
    const entry = board.findIndex((item) => item.isCurrentUser);
    return {
      ...merged,
      rank: entry >= 0 ? entry + 1 : merged.rank,
    };
  },

  updateNickname(nickname: string): StudentProfile {
    const current = this.getStudentProfile();
    const cleaned = nickname.trim() || 'Rara';
    const updated: StudentProfile = {
      ...current,
      nickname: cleaned,
    };
    safeWriteStorage(STORAGE_KEYS.STUDENT, updated);
    return updated;
  },

  recordSessionResult(pointsEarned: number, correctCount: number, totalQuestions: number): StudentProfile {
    const current = this.getStudentProfile();
    const prevAnswered = current.sessionsPlayed * 10;
    const prevCorrect = Math.round((current.accuracy / 100) * prevAnswered);
    const nextTotalAnswered = prevAnswered + totalQuestions;
    const nextAccuracy = nextTotalAnswered > 0
      ? Math.min(99, Math.round(((prevCorrect + correctCount) / nextTotalAnswered) * 100))
      : current.accuracy;

    const updated: StudentProfile = {
      ...current,
      weeklyPoints: current.weeklyPoints + pointsEarned,
      totalPoints: current.totalPoints + pointsEarned,
      accuracy: nextAccuracy,
      sessionsPlayed: current.sessionsPlayed + 1,
    };
    safeWriteStorage(STORAGE_KEYS.STUDENT, updated);
    return this.getStudentProfile();
  },

  // --- Rooms & Questions ---
  getLiveRooms(): LiveRoom[] {
    return mockData.liveRooms as LiveRoom[];
  },

  normalizeRoomCode(input: string): string {
    return input.replace(/\D/g, '').slice(0, 6);
  },

  formatRoomCode(code: string): string {
    const digits = this.normalizeRoomCode(code);
    if (digits.length <= 3) return digits;
    return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  },

  validateRoomCode(rawCode: string): { valid: boolean; room?: LiveRoom; error?: string } {
    const digits = this.normalizeRoomCode(rawCode);
    if (digits.length === 0) {
      return { valid: false, error: 'Masukkan kode room 6 digit dari smartboard terlebih dahulu.' };
    }
    if (digits.length < 6) {
      return { valid: false, error: 'Kode room harus terdiri dari 6 digit angka.' };
    }
    const rooms = this.getLiveRooms();
    const matched = rooms.find((r) => r.code === digits);
    if (!matched) {
      return {
        valid: false,
        error: `Room ${this.formatRoomCode(digits)} tidak ditemukan. Coba 482 913 (Speed Clash) atau 731 504 (Rebut Sawah).`,
      };
    }
    return { valid: true, room: matched };
  },

  getRoomByCode(rawCode: string): LiveRoom | undefined {
    const digits = this.normalizeRoomCode(rawCode);
    return this.getLiveRooms().find((r) => r.code === digits);
  },

  getQuestionsByIds(ids: string[]): Question[] {
    return ids
      .map((id) => QUESTION_MAP.get(id))
      .filter((q): q is Question => Boolean(q));
  },

  // --- Practice Modules ---
  getPracticeModules(): PracticeModule[] {
    const baseModules = mockData.practiceModules as PracticeModule[];
    const progressMap = safeReadStorage<Record<string, number>>(STORAGE_KEYS.PRACTICE, {});
    const meta = safeReadStorage<{ bestScores?: Record<string, number>; lastModuleId?: string }>(
      STORAGE_KEYS.PRACTICE_META,
      {}
    );
    return baseModules.map((mod) => {
      const completed = progressMap[mod.id] ?? mod.completedQuestions;
      const clamped = Math.min(mod.totalQuestions, Math.max(0, completed));
      const bestScore = meta.bestScores?.[mod.id] ?? mod.bestScore;
      let statusLabel = 'Baru';
      if (clamped >= mod.totalQuestions) {
        statusLabel = 'Selesai';
      } else if (clamped > 0) {
        statusLabel = 'Sedang';
      }
      return {
        ...mod,
        completedQuestions: clamped,
        bestScore,
        statusLabel,
      };
    });
  },

  getLastPracticedModule(): PracticeModule {
    const modules = this.getPracticeModules();
    const meta = safeReadStorage<{ lastModuleId?: string }>(STORAGE_KEYS.PRACTICE_META, {});
    if (meta.lastModuleId) {
      const found = modules.find((m) => m.id === meta.lastModuleId);
      if (found) return found;
    }
    return modules.find((m) => m.statusLabel === 'Sedang') ?? modules[0];
  },

  getPracticeModuleById(moduleId: string): PracticeModule | undefined {
    return this.getPracticeModules().find((m) => m.id === moduleId);
  },

  savePracticeProgress(moduleId: string, completedCount: number): PracticeModule[] {
    const progressMap = safeReadStorage<Record<string, number>>(STORAGE_KEYS.PRACTICE, {});
    const prev = progressMap[moduleId] ?? 0;
    progressMap[moduleId] = Math.max(prev, completedCount);
    safeWriteStorage(STORAGE_KEYS.PRACTICE, progressMap);

    const meta = safeReadStorage<{ bestScores?: Record<string, number>; lastModuleId?: string }>(
      STORAGE_KEYS.PRACTICE_META,
      {}
    );
    safeWriteStorage(STORAGE_KEYS.PRACTICE_META, { ...meta, lastModuleId: moduleId });
    return this.getPracticeModules();
  },

  savePracticeScore(moduleId: string, scorePercent: number): PracticeModule[] {
    const meta = safeReadStorage<{ bestScores?: Record<string, number>; lastModuleId?: string }>(
      STORAGE_KEYS.PRACTICE_META,
      {}
    );
    const prevBest = meta.bestScores?.[moduleId] ?? 0;
    safeWriteStorage(STORAGE_KEYS.PRACTICE_META, {
      lastModuleId: moduleId,
      bestScores: {
        ...(meta.bestScores ?? {}),
        [moduleId]: Math.max(prevBest, scorePercent),
      },
    });
    return this.getPracticeModules();
  },

  // --- Leaderboard ---
  getLeaderboardRaw(
    studentOverride?: StudentProfile,
    period: 'week' | 'month' = 'week'
  ): LeaderboardEntry[] {
    const baseStudent = studentOverride ?? {
      ...(mockData.student as StudentProfile),
      ...safeReadStorage<Partial<StudentProfile>>(STORAGE_KEYS.STUDENT, {}),
    };
    const raw = (mockData.leaderboard as LeaderboardEntry[]).map((item) => {
      if (item.isCurrentUser || item.id === baseStudent.id) {
        return {
          ...item,
          name: baseStudent.name,
          initials: baseStudent.initials,
          points: period === 'month' ? baseStudent.totalPoints : baseStudent.weeklyPoints,
          accuracy: baseStudent.accuracy,
          streakDays: baseStudent.streakDays,
          isCurrentUser: true,
        };
      }
      return {
        ...item,
        points:
          period === 'month'
            ? (item.monthlyPoints ?? Math.round(item.points * 4.2))
            : item.points,
      };
    });
    return raw.sort((a, b) => b.points - a.points);
  },

  getLeaderboard(period: 'week' | 'month' = 'week'): LeaderboardEntry[] {
    return this.getLeaderboardRaw(undefined, period);
  },

  getTeamLeaderboard(period: 'week' | 'month' = 'week'): TeamInfo[] {
    const state = this.getRebutSawahState();
    const list = (state.teams ?? (mockData.teams as TeamInfo[])).map((t) => ({
      ...t,
      score: period === 'month' ? t.score * 4 + 120 : t.score,
    }));
    return list.sort((a, b) => b.score - a.score);
  },

  // --- Notifications ---
  getNotifications(): NotificationItem[] {
    const base = mockData.notifications as NotificationItem[];
    return safeReadStorage<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, base);
  },

  markNotificationRead(id: string): NotificationItem[] {
    const list = this.getNotifications().map((n) => (n.id === id ? { ...n, read: true } : n));
    safeWriteStorage(STORAGE_KEYS.NOTIFICATIONS, list);
    return list;
  },

  markAllNotificationsRead(): NotificationItem[] {
    const list = this.getNotifications().map((n) => ({ ...n, read: true }));
    safeWriteStorage(STORAGE_KEYS.NOTIFICATIONS, list);
    return list;
  },

  // --- Rebut Sawah (Territory Grid 5x5) ---
  createInitialRebutSawahState(): { grid: GridTile[][]; teams: TeamInfo[]; round: number } {
    const pointMatrix = [
      [100, 200, 100, 200, 100],
      [200, 300, 200, 300, 200],
      [100, 200, 500, 200, 100],
      [200, 300, 200, 300, 200],
      [100, 200, 100, 200, 100],
    ];

    const initialOwners: Record<string, TeamId> = {
      '0-0': 'A',
      '0-1': 'A',
      '1-0': 'A',
      '0-4': 'B',
      '1-4': 'B',
      '4-0': 'C',
      '3-0': 'C',
      '4-4': 'D',
      '4-3': 'D',
    };

    const grid: GridTile[][] = pointMatrix.map((rowVals, r) =>
      rowVals.map((pts, c) => {
        const key = `${r}-${c}`;
        return {
          row: r,
          col: c,
          coordLabel: `${r + 1}-${c + 1}`,
          points: pts,
          owner: initialOwners[key] ?? null,
          isLumbung: r === 2 && c === 2,
        };
      })
    );

    const teams = (mockData.teams as TeamInfo[]).map((t) => ({ ...t }));
    return { grid, teams, round: 1 };
  },

  getRebutSawahState(): { grid: GridTile[][]; teams: TeamInfo[]; round: number } {
    const fallback = this.createInitialRebutSawahState();
    return safeReadStorage(STORAGE_KEYS.REBUT_SAWAH, fallback);
  },

  saveRebutSawahState(state: { grid: GridTile[][]; teams: TeamInfo[]; round: number }): void {
    safeWriteStorage(STORAGE_KEYS.REBUT_SAWAH, state);
  },

  resetRebutSawahState(): { grid: GridTile[][]; teams: TeamInfo[]; round: number } {
    const fresh = this.createInitialRebutSawahState();
    safeWriteStorage(STORAGE_KEYS.REBUT_SAWAH, fresh);
    return fresh;
  },

  getAdjacentAvailableCoords(grid: GridTile[][], teamId: TeamId): Set<string> {
    const available = new Set<string>();
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];

    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c].owner === teamId) {
          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (
              nr >= 0 &&
              nr < grid.length &&
              nc >= 0 &&
              nc < grid[nr].length &&
              grid[nr][nc].owner === null
            ) {
              available.add(`${nr}-${nc}`);
            }
          }
        }
      }
    }
    return available;
  },

  resetAllDemoData(): void {
    localStorage.removeItem(STORAGE_KEYS.STUDENT);
    localStorage.removeItem(STORAGE_KEYS.PRACTICE);
    localStorage.removeItem(STORAGE_KEYS.PRACTICE_META);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.REBUT_SAWAH);
  },
};
