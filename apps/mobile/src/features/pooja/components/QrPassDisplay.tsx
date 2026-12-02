import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import QRCode from 'qrcode';

interface Props {
  value: string;
  size?: number;
}

export const QrPassDisplay: React.FC<Props> = ({ value, size = 180 }) => {
  const matrix = useMemo(() => {
    try {
      const qr = QRCode.create(value || 'INVALID', { errorCorrectionLevel: 'M' });
      const count = qr.modules.size;
      const cells: Array<{ x: number; y: number }> = [];
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.modules.get(r, c)) {
            cells.push({ x: c, y: r });
          }
        }
      }
      return { count, cells };
    } catch {
      return null;
    }
  }, [value]);

  if (!matrix) return null;

  const quietZone = 2;
  const totalModules = matrix.count + quietZone * 2;
  const cellSize = size / totalModules;

  return (
    <View style={[styles.wrap, { width: size + 16, height: size + 16 }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Rect x={0} y={0} width={size} height={size} fill="#FFFFFF" />
        {matrix.cells.map((cell, idx) => (
          <Rect
            key={idx}
            x={(cell.x + quietZone) * cellSize}
            y={(cell.y + quietZone) * cellSize}
            width={cellSize}
            height={cellSize}
            fill="#112620"
          />
        ))}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EADDC2',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
});
