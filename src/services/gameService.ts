import mockData from '../data/mockData.json';
import type {
  ApiPetakRow,
  GridTile,
  NotificationItem,
  TeamId,
} from '../types';

const STORAGE_KEYS = {
  NOTIFICATIONS: 'dolan_notifications_v1',
} as const;

// Disamakan dengan warnaTim di web (tokens.js) agar konsisten di smartboard dan HP.
export const TEAM_META: Record<
  TeamId,
  { id: TeamId; name: string; shortLabel: string; bgClass: string; colorHex: string }
> = {
  A: { id: 'A', name: 'Tim Komering', shortLabel: 'A', bgClass: 'bg-[#E5484D]', colorHex: '#E5484D' },
  B: { id: 'B', name: 'Tim Ogan', shortLabel: 'B', bgClass: 'bg-[#3E63DD]', colorHex: '#3E63DD' },
  C: { id: 'C', name: 'Tim Musi', shortLabel: 'C', bgClass: 'bg-[#30A46C]', colorHex: '#30A46C' },
  D: { id: 'D', name: 'Tim Lematang', shortLabel: 'D', bgClass: 'bg-[#F5A524]', colorHex: '#F5A524' },
};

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
    // Ignore storage quota errors
  }
}

export const gameService = {
  normalizeRoomCode(input: string): string {
    return input.replace(/\D/g, '').slice(0, 6);
  },

  formatRoomCode(code: string): string {
    const digits = this.normalizeRoomCode(code);
    if (digits.length <= 3) return digits;
    return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  },

  mapPetakToGrid(rows: ApiPetakRow[]): GridTile[][] {
    const grid: GridTile[][] = Array.from({ length: 5 }, (_, r) =>
      Array.from({ length: 5 }, (_, c) => ({
        row: r,
        col: c,
        coordLabel: `${r + 1}-${c + 1}`,
        points: r === 2 && c === 2 ? 500 : 100,
        owner: null,
        lockedByTeam: null,
        isLumbung: r === 2 && c === 2,
      }))
    );

    for (const item of rows) {
      const r = item.baris - 1;
      const c = item.kolom - 1;
      if (r >= 0 && r < 5 && c >= 0 && c < 5) {
        grid[r][c] = {
          row: r,
          col: c,
          coordLabel: `${item.baris}-${item.kolom}`,
          points: item.nilai,
          owner: item.timPemilik,
          lockedByTeam: item.timKunci ?? null,
          isLumbung: item.nilai >= 500 || (r === 2 && c === 2),
        };
      }
    }
    return grid;
  },

  // Jika tim belum punya petak sama sekali, semua petak kosong & tidak dikunci tim lain boleh dipilih.
  // Setelah tim memiliki minimal 1 petak, pilih petak kosong bersebelahan yang tidak dikunci tim lain.
  getAdjacentAvailableCoords(grid: GridTile[][], teamId: TeamId): Set<string> {
    const available = new Set<string>();
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];

    const bisaDipilih = (tile: GridTile) =>
      tile.owner === null && (!tile.lockedByTeam || tile.lockedByTeam === teamId);

    let hasOwnedTile = false;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c].owner === teamId) {
          hasOwnedTile = true;
          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (
              nr >= 0 &&
              nr < grid.length &&
              nc >= 0 &&
              nc < grid[nr].length &&
              bisaDipilih(grid[nr][nc])
            ) {
              available.add(`${nr}-${nc}`);
            }
          }
        }
      }
    }

    if (!hasOwnedTile || available.size === 0) {
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          if (bisaDipilih(grid[r][c])) {
            available.add(`${r}-${c}`);
          }
        }
      }
    }

    return available;
  },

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
};
