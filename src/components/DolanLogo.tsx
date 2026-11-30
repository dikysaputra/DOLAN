import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface DolanLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

const DIMENSIONS: Record<NonNullable<DolanLogoProps['size']>, { box: number; radius: number; pad: number }> = {
  sm: { box: 36, radius: 12, pad: 4 },
  md: { box: 56, radius: 16, pad: 6 },
  lg: { box: 96, radius: 24, pad: 8 },
};

export const DolanLogo: React.FC<DolanLogoProps> = ({ size = 'md' }) => {
  const dim = DIMENSIONS[size];
  const svgSize = dim.box - dim.pad * 2;

  return (
    <View
      style={[
        styles.container,
        {
          width: dim.box,
          height: dim.box,
          borderRadius: dim.radius,
          padding: dim.pad,
        },
      ]}
    >
      <Svg width={svgSize} height={svgSize} viewBox="0 0 100 100" fill="none">
        <Rect x={6} y={6} width={40} height={40} rx={11} fill="#A5B4FC" />
        <Rect x={54} y={6} width={40} height={40} rx={11} fill="#FDBA74" />
        <Rect x={6} y={54} width={40} height={40} rx={11} fill="#5EEAD4" />
        <Rect x={54} y={54} width={40} height={40} rx={11} fill="#F9A8D4" />
        <Circle cx={50} cy={50} r={19} fill="#0F0F2E" />
        <Path
          d="M50 36L53.9 44.3L63 45.5L56.3 51.9L58 60.9L50 56.5L42 60.9L43.7 51.9L37 45.5L46.1 44.3L50 36Z"
          fill="#FACC15"
        />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
});
