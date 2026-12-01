"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  CallControls,
  ParticipantView,
  StreamTheme,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import { BotIcon, MicIcon, SendIcon, Volume2Icon } from "lucide-react";

interface Props {
  meetingName: string;
  onLeave: () => void;
  agentName?: string;
  agentInstructions?: string;
}

export const CallActive = ({
  meetingName,
  onLeave,
  agentName = "AI Agent",
  agentInstructions = "You are a helpful, smart AI assistant helping the user in a live meeting.",
}: Props) => {
  const { useMicrophoneState, useLocalParticipant } = useCallStateHooks();
  const { isMute } = useMicrophoneState();
  const localParticipant = useLocalParticipant();

  const [mounted, setMounted] = useState(false);
  const [agentStatus, setAgentStatus] = useState<
    "idle" | "listening" | "thinking" | "speaking"
  >("idle");
  const [lastTranscript, setLastTranscript] = useState<string>("");
  const [agentReply, setAgentReply] = useState<string>(
    "Hi! Unmute your mic to speak, or type a message below to talk with me."
  );
  const [textInput, setTextInput] = useState<string>("");

  const isProcessingRef = useRef(false);
  const recognitionRef = useRef<any>(null);
  const isMuteRef = useRef(isMute);
  const captionEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    isMuteRef.current = isMute;
  }, [isMute]);

  useEffect(() => {
    captionEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [agentReply, lastTranscript]);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  const resumeListening = () => {
    isProcessingRef.current = false;
    if (!isMuteRef.current) {
      setAgentStatus("listening");
      try {
        recognitionRef.current?.start();
      } catch {}
    } else {
      setAgentStatus("idle");
    }
  };

  const speakResponse = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resumeListening();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            (v.name.includes("Google") ||
              v.name.includes("Natural") ||
              v.name.includes("Zira") ||
              v.name.includes("David"))
        ) || voices.find((v) => v.lang.startsWith("en"));

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      const fallbackTimer = setTimeout(() => {
        resumeListening();
      }, Math.max(4000, text.length * 80));

      utterance.onstart = () => setAgentStatus("speaking");
      utterance.onend = () => {
        clearTimeout(fallbackTimer);
        resumeListening();
      };
      utterance.onerror = () => {
        clearTimeout(fallbackTimer);
        resumeListening();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      resumeListening();
    }
  };

  const askAgent = async (userMessage: string) => {
    if (!userMessage.trim() || isProcessingRef.current) return;

    isProcessingRef.current = true;
    setAgentStatus("thinking");
    setLastTranscript(userMessage);

    try {
      const res = await fetch("/api/agent-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          agentName,
          instructions: agentInstructions,
        }),
      });

      const data = await res.json();
      if (data.reply) {
        setAgentReply(data.reply);
        speakResponse(data.reply);
      } else {
        setAgentReply(
          data.error || "API error—check GROQ_API_KEY in .env.local"
        );
        resumeListening();
      }
    } catch (err) {
      console.error("Agent reply error:", err);
      setAgentReply("Network error while reaching AI Agent.");
      resumeListening();
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const msg = textInput;
    setTextInput("");
    askAgent(msg);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    if (isMute) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
        recognitionRef.current = null;
      }
      if (!isProcessingRef.current) {
        setAgentStatus("idle");
      }
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onstart = () => {
      if (!isProcessingRef.current) {
        setAgentStatus("listening");
      }
    };

    recognition.onresult = (event: any) => {
      const latestResult = event.results[event.results.length - 1];
      if (latestResult.isFinal) {
        const transcript = latestResult[0].transcript;
        try {
          recognition.stop();
        } catch {}
        askAgent(transcript);
      }
    };

    recognition.onend = () => {
      if (
        !isMuteRef.current &&
        !isProcessingRef.current &&
        recognitionRef.current
      ) {
        try {
          recognition.start();
        } catch {}
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {}

    return () => {
      recognitionRef.current = null;
      try {
        recognition.stop();
      } catch {}
    };
  }, [isMute]);

  const handleLeave = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    onLeave();
  };

  if (!mounted) return null;

  return createPortal(
    <StreamTheme>
      <div
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "16px 24px",
        }}
        className="overflow-hidden bg-radial from-sidebar-accent to-sidebar text-white"
      >
        {/* 1. Top Floating Header (Original Pill Style) */}
        <header
          style={{ flexShrink: 0 }}
          className="flex items-center justify-between w-full max-w-5xl mx-auto px-4 py-2.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 shadow-lg"
        >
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
              <span className="text-xs text-white/60 font-medium">
                Active Meeting
              </span>
              <h4 className="text-sm md:text-base font-semibold tracking-wide truncate max-w-[200px] md:max-w-md">
                {meetingName}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-medium text-emerald-400">Live</span>
          </div>
        </header>

        {/* 2. Middle Video Stage (Centered & Symmetrical) */}
        <main className="flex-1 flex items-center justify-center w-full max-w-6xl mx-auto my-3 min-h-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full h-full max-h-[450px]">
            {/* Left: User Stream Video Tile (Original Clean Tile) */}
            <div className="relative w-full h-full rounded-2xl overflow-hidden bg-black/30 border border-white/10 flex items-center justify-center [&_.str-video\_\_participant-view]:!w-full [&_.str-video\_\_participant-view]:!h-full [&_.str-video\_\_participant-view]:!max-w-none [&_.str-video\_\_participant-view]:!rounded-none">
              {localParticipant ? (
                <ParticipantView
                  participant={localParticipant}
                  trackType="videoTrack"
                />
              ) : (
                <span className="text-sm text-white/50">
                  Connecting video...
                </span>
              )}
            </div>

            {/* Right: Live AI Agent Tile (Original Emerald Theme) */}
            <div className="relative w-full h-full rounded-2xl bg-[#03130c]/90 border border-emerald-500/25 shadow-xl flex flex-col items-center justify-between p-5 text-center overflow-hidden">
              {/* Top-Right Status Pill */}
              <div className="w-full flex justify-end">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 border border-white/10 text-xs">
                  {agentStatus === "speaking" && (
                    <>
                      <Volume2Icon className="w-3.5 h-3.5 text-emerald-400 animate-bounce" />
                      <span className="text-emerald-400 font-medium">
                        Speaking...
                      </span>
                    </>
                  )}
                  {agentStatus === "thinking" && (
                    <>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span className="text-emerald-300 font-medium">
                        Thinking...
                      </span>
                    </>
                  )}
                  {agentStatus === "listening" && (
                    <>
                      <MicIcon className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                      <span className="text-emerald-300 font-medium">
                        Listening...
                      </span>
                    </>
                  )}
                  {agentStatus === "idle" && (
                    <span className="text-white/50">Ready</span>
                  )}
                </div>
              </div>

              {/* AI Avatar & Title */}
              <div className="flex flex-col items-center justify-center">
                <div
                  className={`relative flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/15 border-2 transition-all duration-300 ${
                    agentStatus === "speaking"
                      ? "border-emerald-400 scale-105 shadow-[0_0_30px_rgba(16,185,129,0.45)]"
                      : agentStatus === "listening"
                      ? "border-emerald-500/50"
                      : "border-white/15"
                  }`}
                >
                  <BotIcon className="w-10 h-10 text-emerald-400" />
                </div>

                <h3 className="mt-3 text-lg font-semibold text-white">
                  {agentName}
                </h3>
                <p className="text-xs text-emerald-400/80">
                  Live Voice &amp; Chat Agent
                </p>
              </div>

              {/* Live Captions Box + Input */}
              <div className="w-full max-w-md space-y-2.5">
                <div
                  style={{ scrollbarWidth: "none" }}
                  className="w-full max-h-24 overflow-y-auto [&::-webkit-scrollbar]:hidden space-y-1.5 bg-black/40 border border-white/10 rounded-xl p-3 text-left"
                >
                  {lastTranscript && (
                    <p className="text-xs text-white/60">
                      <span className="font-semibold text-white/80">You:</span>{" "}
                      &ldquo;{lastTranscript}&rdquo;
                    </p>
                  )}
                  <p className="text-sm text-emerald-100 leading-relaxed">
                    {agentReply}
                  </p>
                  <div ref={captionEndRef} />
                </div>

                <form
                  onSubmit={handleTextSubmit}
                  className="flex items-center gap-2 w-full"
                >
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Ask AI Agent anything..."
                    className="flex-1 px-3.5 py-2 rounded-full bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-emerald-400"
                  />
                  <button
                    type="submit"
                    className="p-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white transition"
                    title="Send"
                  >
                    <SendIcon className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => speakResponse(agentReply)}
                    className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 transition"
                    title="Replay Voice"
                  >
                    <Volume2Icon className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </main>

        {/* 3. Bottom Floating Call Controls (Original Dock) */}
        <footer
          style={{ flexShrink: 0 }}
          className="flex justify-center w-full"
        >
          <div className="px-6 py-2 rounded-full bg-black/50 backdrop-blur-md border border-white/10 shadow-2xl">
            <CallControls onLeave={handleLeave} />
          </div>
        </footer>
      </div>
    </StreamTheme>,
    document.body
  );
};