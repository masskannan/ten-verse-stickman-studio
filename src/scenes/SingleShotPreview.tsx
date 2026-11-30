import React from 'react';
import { Shot09ComboFight } from './shots/Shot09ComboFight';
import { Shot11SonicFlight } from './shots/Shot11SonicFlight';

export const SingleShotPreview: React.FC<{ shotId?: string }> = ({ shotId = 'shot_09_fight' }) => {
  if (shotId === 'shot_11_flight') return <Shot11SonicFlight />;
  return <Shot09ComboFight />;
};
