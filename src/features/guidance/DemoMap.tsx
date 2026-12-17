import { View } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text } from 'react-native-svg';
import type { Route } from '../../navigation/routes';

const gateX: Record<string, number> = { B12: 174, B16: 250, B20: 326 };
const blue = '#2659ee';

// A schematic for the demo fixtures only. Coordinates are SVG units, not GPS.
export function DemoMap({ route, completed }: { route: Route; completed: number }) {
  const x = gateX[route.gate];
  const points = [
    [63, 239],
    [63, 135],
    [x, 135],
    [x, 53],
  ];
  const [cx, cy] = points[completed];
  const line = points.map((p) => p.join(',')).join(' ');
  const walked = points
    .slice(0, completed + 1)
    .map((p) => p.join(','))
    .join(' ');

  return (
    <View
      accessible
      accessibilityLabel={'模拟路线图，3 号安检口至 ' + route.gate}
      style={{ aspectRatio: 360 / 272, width: '100%', borderRadius: 24, overflow: 'hidden' }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 360 272">
        <Rect width="360" height="272" fill="#e4ecfa" />
        <G stroke="#c9d6eb" strokeWidth={1.5} fill="#fff">
          {[22, 98, 174, 250, 326].map((pos) => (
            <Path key={pos} d={`M${pos - 8} 40 v-58 h16 v58`} />
          ))}
          <Path d="M-3 34 H363 V168 H174 V275 H-3 Z" />
        </G>
        <G fill="#eaf0f8" stroke="#d9e3f1">
          <Rect x="-12" y="78" width="48" height="28" rx="5" />
          {[90, 188, 264].map((pos, index) => (
            <Rect key={pos} x={pos} y="78" width={index ? 48 : 68} height="28" rx="5" />
          ))}
          <Rect x="-8" y="163" width="42" height="65" rx="5" />
          <Rect x="91" y="163" width="59" height="65" rx="5" />
          <Rect x="91" y="234" width="59" height="45" rx="5" />
          {[0, 1, 2, 3].map((i) => (
            <Rect key={i} x={5 + i * 10} y="238" width="5" height="35" rx="2" />
          ))}
        </G>
        <G fill="#7386a4" fontSize="11" fontWeight="600" textAnchor="middle">
          <Text x="124" y="96">
            咖啡店
          </Text>
          <Text x="212" y="96">
            商店
          </Text>
          <Text x="288" y="96">
            商店
          </Text>
          <Text x="120" y="199">
            休息区
          </Text>
          <Text x="120" y="254">
            安检口
          </Text>
        </G>
        <G fill="none" strokeLinecap="round" strokeLinejoin="round">
          <Path d={'M' + line} stroke="#cfdeff" strokeWidth="13" />
          <Path d={'M' + line} stroke={blue} strokeWidth="5" />
          {completed > 0 && <Path d={'M' + walked} stroke="#95a8c7" strokeWidth="5" />}
        </G>
        {points.slice(0, -1).map(([px, py], i) => (
          <Circle
            key={i}
            cx={px}
            cy={py}
            r={5}
            fill="white"
            stroke={i < completed ? '#95a8c7' : blue}
            strokeWidth={3}
          />
        ))}
        {Object.entries({ B04: 22, B08: 98, ...gateX }).map(([label, pos]) => {
          const target = label === route.gate;
          return (
            <G key={label}>
              <Rect x={pos - 20} y={39} width="40" height="26" rx="8" fill={target ? blue : '#eff3fa'} />
              <Text
                x={pos}
                y="56.5"
                textAnchor="middle"
                fontSize="13"
                fontWeight="bold"
                fill={target ? 'white' : '#7586a2'}
              >
                {label}
              </Text>
            </G>
          );
        })}
        {completed < route.legs.length && (
          <G transform={`translate(${cx} ${cy})`}>
            <Circle r="24" fill={blue} opacity={0.12} />
            <Circle r="14" fill={blue} stroke="white" strokeWidth="3" />
            <Path d="M0 -8 L6 6 L0 3 L-6 6 Z" fill="white" rotation={completed === 1 ? 90 : 0} />
          </G>
        )}
        <G fill="#7386a4" textAnchor="middle" fontWeight="bold">
          <Text x="267" y="223" fontSize="18">
            T2 · 3F
          </Text>
          <Text x="267" y="241" fontSize="11">
            出发层示意图
          </Text>
        </G>
      </Svg>
    </View>
  );
}
