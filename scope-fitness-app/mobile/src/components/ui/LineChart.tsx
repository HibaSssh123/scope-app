import { View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { colors } from '../../theme';

export function LineChart({ data, width = 300, height = 110, color = colors.primary }: { data: number[]; width?: number; height?: number; color?: string }) {
  if (data.length < 2) {
    return (
      <View style={{ height, alignItems: 'center', justifyContent: 'center' }} />
    );
  }
  const pad = 10;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const step = (width - pad * 2) / (data.length - 1);
  const points = data.map((v, i) => {
    const x = pad + i * step;
    const y = pad + (1 - (v - min) / range) * (height - pad * 2);
    return `${x},${y}`;
  });

  return (
    <Svg width={width} height={height}>
      <Line x1={pad} y1={height / 2} x2={width - pad} y2={height / 2} stroke={colors.border} strokeWidth={1} strokeDasharray="4 4" />
      <Polyline points={points.join(' ')} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      {data.map((_, i) => {
        const [x, y] = points[i].split(',').map(Number);
        return <Circle key={i} cx={x} cy={y} r={i === data.length - 1 ? 5 : 3} fill={color} />;
      })}
    </Svg>
  );
}
