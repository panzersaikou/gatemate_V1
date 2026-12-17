import type { LoadRoutes, Route } from '../../navigation/routes';

const gates = [
  { gate: 'B12', corridor: 90 },
  { gate: 'B16', corridor: 150 },
  { gate: 'B20', corridor: 210 },
];

function makeRoute({ gate, corridor }: (typeof gates)[number]): Route {
  return {
    id: 'demo-t2-' + gate,
    terminal: 'T2 航站楼',
    floor: '3F',
    gate,
    legs: [
      { from: '3 号安检口', direction: 'straight', instruction: '直行至咖啡店', meters: 80 },
      { from: '咖啡店', direction: 'right', instruction: '右转，沿主通道前行', meters: corridor },
      {
        from: gate + ' 指示牌',
        direction: 'left',
        instruction: '左转，前往 ' + gate + ' 登机口',
        meters: 70,
      },
    ],
  };
}

export const loadDemoRoutes: LoadRoutes = async () => gates.map(makeRoute);
