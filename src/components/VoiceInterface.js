import {
  useVoiceAssistant,
  AudioTrack,
  useTracks,
  useLocalParticipant
} from '@upliftai/assistants-react';
import { Track } from 'livekit-client';
import { Mic, MicOff, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { VoiceOrb } from './VoiceOrb';

export function VoiceInterface({ onDisconnect }) {
  const { state } = useVoiceAssistant();
  const { localParticipant } = useLocalParticipant();
  const [isMicEnabled, setIsMicEnabled] = useState(true);
  const [volumeLevel, setVolumeLevel] = useState(0);

  // Get audio tracks for visualization
  const tracks = useTracks([Track.Source.Microphone], {
    onlySubscribed: true,
  });
  const agentTrack = tracks.find((t) => !t.participant.isLocal);

  // Track audio volume for orb reactivity
  useEffect(() => {
    if (!agentTrack?.track) return;

    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;

    const mediaStream = new MediaStream([agentTrack.track.mediaStreamTrack]);
    const source = audioContext.createMediaStreamSource(mediaStream);
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const updateVolume = () => {
      analyser.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      setVolumeLevel(average / 255); // Normalize to 0-1
      requestAnimationFrame(updateVolume);
    };

    updateVolume();

    return () => {
      source.disconnect();
      audioContext.close();
    };
  }, [agentTrack]);

  // Sync mic state with actual track state
  useEffect(() => {
    if (!localParticipant) return;

    const micTrack = localParticipant.getTrackPublication(Track.Source.Microphone);
    if (micTrack) {
      setIsMicEnabled(!micTrack.isMuted);
    }
  }, [localParticipant]);

  // Toggle microphone function
  const toggleMicrophone = async () => {
    if (!localParticipant) return;

    const micTrack = localParticipant.getTrackPublication(Track.Source.Microphone);
    if (micTrack) {
      if (micTrack.isMuted) {
        await micTrack.unmute();
        setIsMicEnabled(true);
      } else {
        await micTrack.mute();
        setIsMicEnabled(false);
      }
    }
  };

  // Determine orb properties based on voice state
  const isOrbActive = state === 'speaking' || state === 'thinking' || state === 'listening';
  const orbIntensity = isOrbActive ? 0.6 + (volumeLevel * 0.8) : 0.2;

  // Get status text and color based on state
  const getStatusInfo = () => {
    switch (state) {
      case 'listening':
        return { text: 'Listening...', color: '#3b82f6' };
      case 'thinking':
        return { text: 'Thinking...', color: '#f59e0b' };
      case 'speaking':
        return { text: 'Speaking...', color: '#10b981' };
      case 'connecting':
        return { text: 'Connecting...', color: '#6b7280' };
      default:
        return { text: 'Ready', color: '#9ca3af' };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div className="relative w-full h-full bg-white">
      {/* Hidden audio track */}
      {agentTrack && <AudioTrack trackRef={agentTrack} />}

      {/* Shader-based Orb visualization */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="relative w-[500px] h-[500px]"
          style={{
            transform: `scale(${1 + (volumeLevel * 0.3)})`,
            filter: `drop-shadow(0 0 ${60 + (volumeLevel * 80)}px rgba(16, 185, 129, ${0.3 + (volumeLevel * 0.4)})) brightness(${1 + (volumeLevel * 0.2)})`,
            transition: 'transform 0.15s ease-out'
          }}
        >
          <VoiceOrb
            hue={160}
            hoverIntensity={orbIntensity}
            rotateOnHover={true}
            forceHoverState={isOrbActive}
          />
        </div>
      </div>

      {/* Status Label */}
      <div className="fixed top-12 left-1/2 -translate-x-1/2 z-[9999]">
        <div
          className="flex items-center gap-2.5 px-8 py-3 bg-white rounded-3xl shadow-lg"
          style={{ border: `2px solid ${statusInfo.color}` }}
        >
          <div
            className="w-2 h-2 rounded-full"
            style={{
              background: statusInfo.color,
              animation: isOrbActive ? 'pulse 2s infinite' : 'none'
            }}
          />
          <span
            className="text-base font-semibold"
            style={{ color: statusInfo.color }}
          >
            {statusInfo.text}
          </span>
        </div>
      </div>

      {/* Controls at bottom */}
      <div className="fixed bottom-[60px] left-1/2 -translate-x-1/2 flex gap-6 z-[9999]">
        <button
          onClick={toggleMicrophone}
          className="w-[72px] h-[72px] rounded-full border-4 border-emerald-500 bg-white text-emerald-500 flex items-center justify-center cursor-pointer transition-all duration-200 shadow-lg hover:bg-emerald-500 hover:text-white hover:scale-105"
        >
          {isMicEnabled ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
        </button>

        <button
          onClick={onDisconnect}
          className="w-[72px] h-[72px] rounded-full border-4 border-red-500 bg-white text-red-500 flex items-center justify-center cursor-pointer transition-all duration-200 shadow-lg hover:bg-red-500 hover:text-white hover:scale-105"
        >
          <X className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
