import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DolanLogo } from '../components/DolanLogo';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const start = Date.now();
    const duration = 2000;

    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round(12 + (elapsed / duration) * 88));
      setProgress(pct);
    }, 45);

    const timer = setTimeout(() => {
      navigation.replace('MainTabs', { screen: 'Beranda' });
    }, duration);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [navigation]);

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.container}>
        <View style={styles.topSpacer} />

        <View style={styles.center}>
          <DolanLogo size="lg" />

          <Text style={styles.title}>DOLAN</Text>
          <Text style={styles.subtitle}>Digital Olah Logika Ajar Nusantara</Text>

          <View style={styles.pill}>
            <Text style={styles.pillText}>Main sambil mikir</Text>
          </View>

          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressLabel}>Menyiapkan arena belajar... {progress}%</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Dikembangkan oleh Pendidikan Teknologi Informasi{'\n'}
            <Text style={styles.footerBold}>Universitas Nurul Huda</Text>
          </Text>
          <Pressable
            onPress={() => navigation.replace('MainTabs', { screen: 'Beranda' })}
            style={styles.skipBtn}
          >
            <Text style={styles.skipText}>Lewati</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#2F5FE8',
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingVertical: 32,
  },
  topSpacer: {
    height: 20,
  },
  center: {
    alignItems: 'center',
  },
  title: {
    marginTop: 22,
    fontSize: 38,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: '500',
    color: '#DBEAFE',
    textAlign: 'center',
    maxWidth: 260,
    lineHeight: 20,
  },
  pill: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  progressWrap: {
    marginTop: 38,
    width: 210,
    alignItems: 'center',
  },
  progressTrack: {
    height: 8,
    width: '100%',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#5EEAD4',
  },
  progressLabel: {
    marginTop: 8,
    fontSize: 11,
    fontWeight: '500',
    color: 'rgba(219,234,254,0.9)',
    fontVariant: ['tabular-nums'],
  },
  footer: {
    alignItems: 'center',
    gap: 8,
  },
  footerText: {
    fontSize: 11,
    lineHeight: 17,
    color: 'rgba(219,234,254,0.9)',
    textAlign: 'center',
  },
  footerBold: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  skipBtn: {
    minHeight: 40,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  skipText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
    textDecorationLine: 'underline',
  },
});
