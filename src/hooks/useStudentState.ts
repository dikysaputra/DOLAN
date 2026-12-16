import { useCallback, useEffect, useState } from 'react';
import { getStoredSiswa, mobileApi } from '../services/api';
import { gameService } from '../services/gameService';
import type { ApiBerandaResponse, ApiSiswa, NotificationItem } from '../types';

export function useStudentState() {
  const [siswa, setSiswa] = useState<ApiSiswa | null>(() => getStoredSiswa());
  const [beranda, setBeranda] = useState<ApiBerandaResponse | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    gameService.getNotifications()
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await mobileApi.beranda();
      setBeranda(data);
      setSiswa(data.siswa);
      setNotifications(gameService.getNotifications());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data dari server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    siswa,
    beranda,
    notifications,
    unreadCount,
    loading,
    error,
    refreshAll,
  };
}
