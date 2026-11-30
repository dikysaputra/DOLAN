import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Bell, CheckCheck, ChevronRight } from 'lucide-react-native';
import { useStudentState } from '../hooks/useStudentState';
import { gameService } from '../services/gameService';
import type { NotificationItem, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifikasi'>;

export const NotifikasiScreen: React.FC<Props> = ({ navigation }) => {
  const { notifications } = useStudentState();

  const handleMarkAll = () => {
    gameService.markAllNotificationsRead();
  };

  const handleOpenItem = (item: NotificationItem) => {
    gameService.markNotificationRead(item.id);
    if (item.targetPath?.startsWith('/arena')) {
      const codeMatch = item.targetPath.match(/code=(\d+)/);
      navigation.navigate('MasukArena', { code: codeMatch?.[1] });
    } else if (item.targetPath?.startsWith('/rebut-sawah')) {
      navigation.navigate('RebutSawah', { roomCode: '731504' });
    } else if (item.targetPath?.startsWith('/latihan')) {
      navigation.navigate('MainTabs', { screen: 'Latihan' });
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ArrowLeft size={20} color="#334155" />
          </Pressable>
          <Text style={styles.title}>Notifikasi</Text>
          <Pressable onPress={handleMarkAll} style={styles.markBtn}>
            <CheckCheck size={16} color="#2F5FE8" />
            <Text style={styles.markText}>Tandai dibaca</Text>
          </Pressable>
        </View>

        <View style={styles.list}>
          {notifications.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => handleOpenItem(item)}
              style={[styles.card, item.read ? styles.cardRead : styles.cardUnread]}
            >
              <View style={styles.left}>
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: item.read ? '#F1F5F9' : '#2F5FE8' },
                  ]}
                >
                  <Bell size={16} color={item.read ? '#64748B' : '#FFFFFF'} />
                </View>
                <View style={styles.textWrap}>
                  <View style={styles.titleRow}>
                    <Text style={styles.itemTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    {!item.read ? <View style={styles.dot} /> : null}
                  </View>
                  <Text style={styles.itemMsg}>{item.message}</Text>
                  <Text style={styles.itemTime}>{item.timeAgo}</Text>
                </View>
              </View>
              <ChevronRight size={16} color="#94A3B8" />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  markBtn: {
    minHeight: 40,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  markText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2F5FE8',
  },
  list: {
    gap: 10,
  },
  card: {
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardRead: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  cardUnread: {
    backgroundColor: '#EFF6FF',
    borderColor: 'rgba(47,95,232,0.25)',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    flex: 1,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  textWrap: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    flexShrink: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F43F5E',
  },
  itemMsg: {
    marginTop: 4,
    fontSize: 12,
    color: '#475569',
    lineHeight: 18,
  },
  itemTime: {
    marginTop: 6,
    fontSize: 11,
    color: '#94A3B8',
  },
});
