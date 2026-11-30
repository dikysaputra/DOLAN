import AsyncStorage from '@react-native-async-storage/async-storage';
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
  NOTIFICATIONS: 'dolan_notifications_v1',
  REBUT_SAWAH: 'dolan_rebut_sawah_v1',
} as const;

const ALL_QUESTIONS: Question[] = [
  ...(questionsData.matematika_bab3 as Question[]),
  ...(questionsData.matematika_bab2_fungsi as Question[]),
  ...(questionsData.biologi_bab2 as Question[]),
];

const QUESTION_MAP = new Map<string, Question>(ALL_QUESTIONS.map((q) => [q.id, q]));

interface RebutSawahState {
  grid: GridTile[][];
  teams: TeamInfo[];
  round: number;
}

function createInitialGridAndTeams(): RebutSawahState {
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
}

// In-memory store synced with AsyncStorage so UI reads stay synchronous and responsive.
let studentOverride: Partial<StudentProfile> = {};
let practiceProgress: Record<string, number> = {};
let notificationsCache: NotificationItem[] = (mockData.notifications as NotificationItem[]).map(
  (n) => ({ ...n })
);
let rebutSawahCache: RebutSawahState = createInitialGridAndTeams();

const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((cb) => cb());
}

async function persistItem<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage write errors
  }
}

export const gameService = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  async hydrate(): Promise<void> {
    try {
      const [rawStudent, rawPractice, rawNotif, rawSawah] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.STUDENT),
        AsyncStorage.getItem(STORAGE_KEYS.PRACTICE),
        AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
        AsyncStorage.getItem(STORAGE_KEYS.REBUT_SAWAH),
      ]);

      if (rawStudent) {
        studentOverride = JSON.parse(rawStudent) as Partial<StudentProfile>;
      }
      if (rawPractice) {
        practiceProgress = JSON.parse(rawPractice) as Record<string, number>;
      }
      if (rawNotif) {
        notificationsCache = JSON.parse(rawNotif) as NotificationItem[];
      }
      if (rawSawah) {
        rebutSawahCache = JSON.parse(rawSawah) as RebutSawahState;
      }
      notifyListeners();
    } catch {
      // Fallback gracefully to bundled mockData
    }
  },

  // --- Student Profile ---
  getStudentProfile(): StudentProfile {
    const base = mockData.student as StudentProfile;
    const merged = { ...base, ...studentOverride };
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
    studentOverride = updated;
    void persistItem(STORAGE_KEYS.STUDENT, updated);
    notifyListeners();
    return updated;
  },

  recordSessionResult(
    pointsEarned: number,
    correctCount: number,
    totalQuestions: number
  ): StudentProfile {
    const current = this.getStudentProfile();
    const prevAnswered = current.sessionsPlayed * 10;
    const prevCorrect = Math.round((current.accuracy / 100) * prevAnswered);
    const nextTotalAnswered = prevAnswered + totalQuestions;
    const nextAccuracy =
      nextTotalAnswered > 0
        ? Math.min(99, Math.round(((prevCorrect + correctCount) / nextTotalAnswered) * 100))
        : current.accuracy;

    const updated: StudentProfile = {
      ...current,
      weeklyPoints: current.weeklyPoints + pointsEarned,
      totalPoints: current.totalPoints + pointsEarned,
      accuracy: nextAccuracy,
      sessionsPlayed: current.sessionsPlayed + 1,
    };
    studentOverride = updated;
    void persistItem(STORAGE_KEYS.STUDENT, updated);
    notifyListeners();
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
      return {
        valid: false,
        error: 'Masukkan kode room 6 digit dari smartboard terlebih dahulu.',
      };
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
    return baseModules.map((mod) => {
      const completed = practiceProgress[mod.id] ?? mod.completedQuestions;
      const clamped = Math.min(mod.totalQuestions, Math.max(0, completed));
      let statusLabel = 'baru';
      if (clamped >= mod.totalQuestions) {
        statusLabel = `selesai ${clamped}/${mod.totalQuestions}`;
      } else if (clamped > 0) {
        statusLabel = `lanjutkan ${clamped}/${mod.totalQuestions}`;
      }
      return {
        ...mod,
        completedQuestions: clamped,
        statusLabel,
      };
    });
  },

  getPracticeModuleById(moduleId: string): PracticeModule | undefined {
    return this.getPracticeModules().find((m) => m.id === moduleId);
  },

  savePracticeProgress(moduleId: string, completedCount: number): PracticeModule[] {
    const prev = practiceProgress[moduleId] ?? 0;
    practiceProgress = {
      ...practiceProgress,
      [moduleId]: Math.max(prev, completedCount),
    };
    void persistItem(STORAGE_KEYS.PRACTICE, practiceProgress);
    notifyListeners();
    return this.getPracticeModules();
  },

  // --- Leaderboard ---
  getLeaderboardRaw(studentArg?: StudentProfile): LeaderboardEntry[] {
    const baseStudent = studentArg ?? {
      ...(mockData.student as StudentProfile),
      ...studentOverride,
    };
    const raw = (mockData.leaderboard as LeaderboardEntry[]).map((item) => {
      if (item.isCurrentUser || item.id === baseStudent.id) {
        return {
          ...item,
          name: baseStudent.name,
          initials: baseStudent.initials,
          points: baseStudent.weeklyPoints,
          accuracy: baseStudent.accuracy,
          streakDays: baseStudent.streakDays,
          isCurrentUser: true,
        };
      }
      return item;
    });
    return raw.sort((a, b) => b.points - a.points);
  },

  getLeaderboard(): LeaderboardEntry[] {
    return this.getLeaderboardRaw();
  },

  // --- Notifications ---
  getNotifications(): NotificationItem[] {
    return notificationsCache;
  },

  markNotificationRead(id: string): NotificationItem[] {
    notificationsCache = notificationsCache.map((n) => (n.id === id ? { ...n, read: true } : n));
    void persistItem(STORAGE_KEYS.NOTIFICATIONS, notificationsCache);
    notifyListeners();
    return notificationsCache;
  },

  markAllNotificationsRead(): NotificationItem[] {
    notificationsCache = notificationsCache.map((n) => ({ ...n, read: true }));
    void persistItem(STORAGE_KEYS.NOTIFICATIONS, notificationsCache);
    notifyListeners();
    return notificationsCache;
  },

  // --- Rebut Sawah (Territory Grid 5x5) ---
  createInitialRebutSawahState(): RebutSawahState {
    return createInitialGridAndTeams();
  },

  getRebutSawahState(): RebutSawahState {
    return rebutSawahCache;
  },

  saveRebutSawahState(state: RebutSawahState): void {
    rebutSawahCache = state;
    void persistItem(STORAGE_KEYS.REBUT_SAWAH, state);
  },

  resetRebutSawahState(): RebutSawahState {
    const fresh = createInitialGridAndTeams();
    rebutSawahCache = fresh;
    void persistItem(STORAGE_KEYS.REBUT_SAWAH, fresh);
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
    studentOverride = {};
    practiceProgress = {};
    notificationsCache = (mockData.notifications as NotificationItem[]).map((n) => ({ ...n }));
    rebutSawahCache = createInitialGridAndTeams();
    void Promise.all([
      AsyncStorage.removeItem(STORAGE_KEYS.STUDENT),
      AsyncStorage.removeItem(STORAGE_KEYS.PRACTICE),
      AsyncStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS),
      AsyncStorage.removeItem(STORAGE_KEYS.REBUT_SAWAH),
    ]);
    notifyListeners();
  },
};
