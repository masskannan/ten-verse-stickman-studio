import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/NotoSansTamil';
import { Hook } from './Hook';
import { DeskScene } from './DeskScene';
import { ComputerWorld } from './ComputerWorld';
import { BugZoo } from './BugZoo';
import { Chase } from './Chase';
import { Reveal } from './Reveal';
import { InfiniteTunnel } from './InfiniteTunnel';

const SHOW_CAPTIONS = true;
const { fontFamily } = loadFont();

const CAPTIONS = [
  { from: 0, to: 60, text: 'இந்த பக் மூணு நாளா...' },
  { from: 60, to: 240, text: 'findBug()... உள்ளே போவோம்!' },
  { from: 420, to: 720, text: 'கம்ப்யூட்டருக்குள் பக்ஸ்!' },
  { from: 1020, to: 1320, text: 'இதை படிக்கிறவன் லூப்பில் இருக்கான்' },
  { from: 1320, to: 1620, text: 'if (n==0) return;' },
  { from: 1620, to: 1800, text: 'மீண்டும் அதே error...' },
];

class SafeAudio extends React.Component<{ src: string; volume?: number }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  render() {
    if (this.state.err) return null;
    return <Audio src={this.props.src} volume={this.props.volume ?? 0.5} />;
  }
}

export const DevInsideComputer: React.FC = () => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const cap = SHOW_CAPTIONS ? CAPTIONS.find((c) => frame >= c.from && frame < c.to) : null;

  return (
    <AbsoluteFill style={{ backgroundColor: '#06141c' }}>
      <SafeAudio src={staticFile('audio/hum.wav')} volume={0.3} />
      <Sequence from={0} durationInFrames={60}><Hook /></Sequence>
      <Sequence from={60} durationInFrames={180}><DeskScene mode="intro" /></Sequence>
      <Sequence from={240} durationInFrames={180}><ComputerWorld /></Sequence>
      <Sequence from={420} durationInFrames={300}><BugZoo /></Sequence>
      <Sequence from={720} durationInFrames={300}><Chase /></Sequence>
      <Sequence from={1020} durationInFrames={300}><Reveal /></Sequence>
      <Sequence from={1320} durationInFrames={300}><InfiniteTunnel /></Sequence>
      <Sequence from={1620} durationInFrames={180}><DeskScene mode="outro" /></Sequence>

      {cap && (
        <div
          style={{
            position: 'absolute',
            top: 150,
            left: width * 0.06,
            right: width * 0.06,
            textAlign: 'center',
            fontFamily,
            fontSize: 48,
            fontWeight: 700,
            color: '#FFFFFF',
            WebkitTextStroke: '6px #000000',
            paintOrder: 'stroke fill',
          }}
        >
          {cap.text}
        </div>
      )}
    </AbsoluteFill>
  );
};
