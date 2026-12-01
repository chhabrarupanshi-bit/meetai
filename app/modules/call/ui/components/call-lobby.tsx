import Link from "next/link";
import { Loader2Icon, LogInIcon, SparklesIcon, XIcon } from "lucide-react";
import {
  DefaultVideoPlaceholder,
  type StreamVideoParticipant,
  ToggleAudioPreviewButton,
  ToggleVideoPreviewButton,
  useCallStateHooks,
  VideoPreview,
} from "@stream-io/video-react-sdk";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { generatedAvatarUri } from "@/lib/avatar";

interface Props {
  onJoin: () => void;
  isJoining?: boolean;
}

const DisabledVideoPreview = () => {
  const { data } = authClient.useSession();

  return (
    <DefaultVideoPlaceholder
      participant={
        {
          name: data?.user.name ?? "User",
          image:
            data?.user.image ??
            generatedAvatarUri({
              seed: data?.user.name ?? "User",
              variant: "initials",
            }),
        } as StreamVideoParticipant
      }
    />
  );
};

const AllowBrowserPermissions = () => {
  return (
    <p className="text-sm text-emerald-100/80 text-center px-6">
      Please grant your browser permission to access your camera and
      microphone.
    </p>
  );
};

export const CallLobby = ({ onJoin, isJoining = false }: Props) => {
  const { useCameraState, useMicrophoneState } = useCallStateHooks();

  const { hasBrowserPermission: hasCameraPermission } = useCameraState();
  const { hasBrowserPermission: hasMicPermission } = useMicrophoneState();

  const hasBrowserMediaPermission = hasCameraPermission && hasMicPermission;

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden flex items-center justify-center bg-[#03130c] p-4">
      {/* Ambient Emerald & Indigo Background Glows */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-emerald-500/25 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-500/25 blur-[120px]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(16,185,129,0.12)_0%,_rgba(3,19,12,0.95)_75%)]" />

      {/* Glowing Frosted White Pop-up Card */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center justify-center gap-y-6 bg-white/95 backdrop-blur-xl rounded-2xl p-8 shadow-[0_0_50px_rgba(16,185,129,0.22),0_25px_60px_rgba(0,0,0,0.75)] border border-white ring-2 ring-emerald-400/30">
        {/* Top Badge + Header */}
        <div className="flex flex-col items-center gap-y-2 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
            <SparklesIcon className="size-3.5 text-emerald-600" />
            AI Meeting Room
          </span>
          <h6 className="text-2xl font-bold tracking-tight text-slate-900">
            Ready to join?
          </h6>
          <p className="text-sm text-slate-500">
            Set up your audio and video before joining
          </p>
        </div>

        {/* Camera Preview Box */}
        <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-inner [&_.str-video\_\_video-preview-container]:!w-full [&_.str-video\_\_video-preview-container]:!h-56 [&_.str-video\_\_video-preview-container]:!border-0 [&_.str-video\_\_video-preview-container]:!bg-slate-900 [&_.str-video\_\_video-placeholder]:!bg-slate-900">
          <VideoPreview
            DisabledVideoPreview={
              hasBrowserMediaPermission
                ? DisabledVideoPreview
                : AllowBrowserPermissions
            }
            NoCameraPreview={DisabledVideoPreview}
          />
        </div>

        {/* Mic & Camera Toggle Pill */}
        <div className="flex items-center justify-center gap-x-3 rounded-full bg-slate-100 px-4 py-2 border border-slate-200/80">
          <ToggleAudioPreviewButton />
          <ToggleVideoPreviewButton />
        </div>

        {/* Cancel & Join Call Buttons */}
        <div className="flex items-center justify-between gap-x-3 w-full pt-3 border-t border-slate-200">
          <Button
            nativeButton={false}
            variant="outline"
            disabled={isJoining}
            className="bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border-red-200 hover:border-red-600 rounded-xl px-5 font-semibold shadow-sm transition-all duration-200 cursor-pointer"
            render={<Link href="/meeting" />}
          >
            <XIcon className="size-4 mr-1.5" />
            Cancel
          </Button>

          <Button
            onClick={onJoin}
            disabled={isJoining}
            className="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 disabled:opacity-70 text-white font-semibold px-6 rounded-xl shadow-lg shadow-emerald-500/30 transition-all cursor-pointer"
          >
            {isJoining ? (
              <>
                <Loader2Icon className="size-4 mr-2 animate-spin" />
                Joining...
              </>
            ) : (
              <>
                <LogInIcon className="size-4 mr-2" />
                Join Call
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};