import ArrowRight from 'lucide-react-native/icons/arrow-right';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import Check from 'lucide-react-native/icons/check';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import Clock3 from 'lucide-react-native/icons/clock-3';
import CornerUpLeft from 'lucide-react-native/icons/corner-up-left';
import CornerUpRight from 'lucide-react-native/icons/corner-up-right';
import Footprints from 'lucide-react-native/icons/footprints';
import Navigation from 'lucide-react-native/icons/navigation';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import X from 'lucide-react-native/icons/x';
import { useState, type ComponentType } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { progress, type Route } from '../../navigation/routes';

const blue = '#2659ee';
const ink = '#122347';
const gray = '#526482';
const turns = { straight: ArrowUp, left: CornerUpLeft, right: CornerUpRight };

type Props = {
  routes: readonly Route[];
  MapView: ComponentType<{ route: Route; completed: number }>;
  demo: boolean;
};

export function Guidance({ routes, MapView, demo }: Props) {
  const [route, setRoute] = useState(routes[0]);
  const [completed, setCompleted] = useState(0);
  const [selecting, setSelecting] = useState(false);
  const { current, meters, minutes, arrived } = progress(route, completed);
  const Icon = current ? turns[current.direction] : Check;
  const lastLeg = completed === route.legs.length - 1;

  function select(next: Route) {
    if (route.id !== next.id) {
      setRoute(next);
      setCompleted(0);
    }
    setSelecting(false);
  }

  return (
    <ScrollView contentContainerStyle={s.content}>
      <View style={s.row}>
        <View style={s.inline}>
          <View style={s.logo}>
            <Navigation size={20} color="white" fill="white" />
          </View>
          <Text style={s.brand}>GateMate</Text>
        </View>
        {demo && <Text style={s.badge}>演示模式</Text>}
      </View>

      <View style={{ gap: 8 }}>
        <Text style={s.caption}>
          {route.terminal} · {route.floor}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="切换登机口"
          onPress={() => setSelecting(true)}
          style={s.inline}
        >
          <Text style={s.title}>
            前往 <Text style={s.accent}>{route.gate}</Text> 登机口
          </Text>
          <ChevronDown size={24} color={ink} />
        </Pressable>
        <View style={s.inline}>
          <Clock3 size={17} color={gray} />
          <Text style={s.caption}>约 {minutes} 分钟</Text>
          <View style={s.divider} />
          <Footprints size={17} color={gray} />
          <Text style={s.caption}>剩余 {meters} 米</Text>
        </View>
      </View>

      <MapView route={route} completed={completed} />

      <View style={s.panel}>
        <View style={s.inline} accessibilityLiveRegion="polite">
          <View style={s.turn}>
            <Icon size={30} color={blue} strokeWidth={2.6} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.caption}>
              {current ? current.from + '  ·  ' + current.meters + ' 米' : '路线已完成'}
            </Text>
            <Text style={s.instruction}>
              {current?.instruction ?? '已到达 ' + route.gate + ' 登机口'}
            </Text>
          </View>
        </View>
        <View style={s.inline}>
          {route.legs.map((leg, i) => (
            <View key={i} style={[s.bar, i <= completed && s.active]} />
          ))}
          <Text style={s.counter}>
            {Math.min(completed + 1, route.legs.length)} / {route.legs.length}
          </Text>
        </View>
        <View style={s.inline}>
          {completed > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="上一步"
              onPress={() => setCompleted(completed - 1)}
              style={s.previous}
            >
              <ChevronLeft size={24} color={ink} />
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            onPress={() => setCompleted(arrived ? 0 : completed + 1)}
            style={({ pressed }) => [s.primary, pressed && { opacity: 0.8 }]}
          >
            <Text style={s.action}>{arrived ? '重新开始' : lastLeg ? '确认到达' : '下一步'}</Text>
            {arrived ? <RotateCcw color="white" size={19} /> : <ArrowRight color="white" size={21} />}
          </Pressable>
        </View>
      </View>

      {demo && <Text style={s.note}>路线与距离均为模拟数据，请以机场现场指引为准</Text>}
      <Modal
        visible={selecting}
        transparent
        animationType="fade"
        onRequestClose={() => setSelecting(false)}
      >
        <View style={s.overlay}>
          <View style={[s.panel, { maxWidth: 400, maxHeight: '85%', width: '100%' }]}>
            <View style={s.row}>
              <Text style={s.instruction}>选择登机口</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="关闭"
                hitSlop={12}
                onPress={() => setSelecting(false)}
              >
                <X color={ink} />
              </Pressable>
            </View>
            <ScrollView>
              {routes.map((option) => (
                <Pressable
                  key={option.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: route.id === option.id }}
                  style={[s.row, { paddingVertical: 16 }]}
                  onPress={() => select(option)}
                >
                  <Text style={s.instruction}>{option.gate}</Text>
                  <Text style={s.caption}>
                    {option.terminal} · {option.floor}
                  </Text>
                  {route.id === option.id ? <Check color={blue} /> : <View style={{ width: 24 }} />}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  content: { width: '100%', maxWidth: 480, alignSelf: 'center', padding: 20, gap: 22 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  logo: { backgroundColor: blue, padding: 7, borderRadius: 11 },
  brand: { fontSize: 22, letterSpacing: -0.7, fontWeight: '800', color: ink },
  badge: {
    backgroundColor: '#e5ecff',
    color: '#274fc5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 13,
    fontWeight: '600',
    borderRadius: 16,
  },
  note: { color: gray, fontSize: 12, textAlign: 'center' },
  caption: { color: gray, fontWeight: '500', fontSize: 15 },
  title: { fontSize: 31, fontWeight: '800', color: ink, flexShrink: 1 },
  accent: { color: blue },
  divider: { width: 1, height: 14, backgroundColor: '#cad4e5', marginHorizontal: 6 },
  panel: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 19,
    gap: 18,
    borderWidth: 1,
    borderColor: '#e4eaf5',
  },
  turn: { borderRadius: 16, backgroundColor: '#eef3ff', padding: 13, marginRight: 4 },
  instruction: { fontWeight: '700', color: ink, fontSize: 20 },
  bar: { height: 5, backgroundColor: '#edf1fa', borderRadius: 4, flex: 1 },
  active: { backgroundColor: blue },
  counter: { fontWeight: '600', fontSize: 13, color: gray },
  previous: { padding: 15, backgroundColor: '#eff3fa', borderRadius: 16 },
  primary: {
    flex: 1,
    backgroundColor: blue,
    borderRadius: 16,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
  },
  action: { fontSize: 17, fontWeight: '700', color: 'white' },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#12234766',
  },
});
