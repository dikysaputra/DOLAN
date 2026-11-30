import { useCallback, useEffect, useState } from 'react';
import { gameService } from '../services/gameService';
import type { NotificationItem, PracticeModule, StudentProfile } from '../types';

export function useStudentState() {
  const [student, setStudent] = useState<StudentProfile>(() => gameService.getStudentProfile());
  const [modules, setModules] = useState<PracticeModule[]>(() =>
    gameService.getPracticeModules()
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    gameService.getNotifications()
  );

  const refreshAll = useCallback(() => {
    setStudent(gameService.getStudentProfile());
    setModules(gameService.getPracticeModules());
    setNotifications(gameService.getNotifications());
  }, []);

  useEffect(() => {
    return gameService.subscribe(refreshAll);
  }, [refreshAll]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    student,
    modules,
    notifications,
    unreadCount,
    refreshAll,
  };
}
