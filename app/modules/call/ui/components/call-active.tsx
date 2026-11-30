import Image from 'next/image';
import Link from 'next/link';
import {
  SpeakerLayout,
  CallControls,
} from '@stream-io/video-react-sdk';

interface Props {
  meetingName: string;
  onLeave: () => void;
}

export const CallActive = ({ meetingName, onLeave }: Props) => {
  return (
    <div className="flex flex-col justify-between h-screen w-full p-4 md:p-6 bg-radial from-sidebar-accent to-sidebar text-white overflow-hidden">
      
      {/* 1. Top Floating Header (Glassmorphism Pill) */}
      <header className="flex items-center justify-between w-full max-w-5xl mx-auto px-4 py-2.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 shadow-lg">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center justify-center p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all duration-200"
          >
            <Image
              src="/logo.png"
              alt="Logo"
              width={24}
              height={24}
              className="object-contain"
            />
          </Link>
          <div className="flex flex-col">
            <span className="text-xs text-white/60 font-medium">Active Meeting</span>
            <h4 className="text-sm md:text-base font-semibold tracking-wide truncate max-w-[200px] md:max-w-md">
              {meetingName}
            </h4>
          </div>
        </div>

        {/* Live Status Badge */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-medium text-emerald-400">Live</span>
        </div>
      </header>

      {/* 2. Middle Video Stage */}
      <main className="flex-1 flex items-center justify-center w-full max-w-6xl mx-auto my-4 overflow-hidden rounded-2xl">
        <SpeakerLayout participantsBarPosition="bottom" />
      </main>

      {/* 3. Bottom Floating Call Controls */}
      <footer className="flex justify-center w-full">
        <div className="px-6 py-2 rounded-full bg-black/50 backdrop-blur-md border border-white/10 shadow-2xl">
          <CallControls onLeave={onLeave} />
        </div>
      </footer>

    </div>
  );
};