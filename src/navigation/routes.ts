// View models for the client, independent of the airport's wire format.
export type Leg = {
  from: string;
  direction: 'straight' | 'left' | 'right';
  instruction: string;
  meters: number;
};

export type Route = {
  id: string;
  terminal: string;
  floor: string;
  gate: string;
  legs: readonly Leg[];
};

export type LoadRoutes = (signal: AbortSignal) => Promise<readonly Route[]>;

// Confirmed position is manual. No GPS or indoor positioning is inferred.
export function progress(route: Route, completed: number) {
  if (!Number.isInteger(completed) || completed < 0 || completed > route.legs.length) {
    throw new RangeError('Invalid route progress');
  }
  const meters = route.legs.slice(completed).reduce((sum, leg) => sum + leg.meters, 0);
  return {
    current: route.legs[completed] ?? null,
    meters,
    minutes: Math.ceil(meters / 60),
    arrived: completed === route.legs.length,
  };
}
