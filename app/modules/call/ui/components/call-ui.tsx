"use client";

import React, { useState } from "react";
import {
  CallingState,
  StreamTheme,
  useCall,
} from "@stream-io/video-react-sdk";
import { CallLobby } from "./call-lobby";
import { CallActive } from "./call-active";
import { CallEnded } from "./call-ended";

interface Props {
  meetingName: string;
}

const CallUI = ({ meetingName }: Props) => {
  const call = useCall();
  const [show, setShow] = useState<"lobby" | "call" | "ended">("lobby");

  const handleJoin = async () => {
    if (!call) return;

    try {
      await call.join();
      setShow("call");
    } catch (error) {
      console.error("Failed to join call:", error);
    }
  };

  const handleLeave = async () => {
    if (!call) return;

    try {
      // Check karein ki call pehle se leave toh nahi ho chuki (CallControls khud leave() chala deta hai)
      if (call.state.callingState !== CallingState.LEFT) {
        await call.leave();
      }
    } catch (error) {
      console.warn("Call already left or failed to leave:", error);
    } finally {
      // Chahe error aaye ya pehle se left ho, user ko CallEnded screen dikha dein
      setShow("ended");
    }
  };

  return (
    <StreamTheme>
      <div className="flex flex-col items-center justify-center h-screen w-full bg-radial from-sidebar-accent to-sidebar text-white">
        {show === "lobby" && <CallLobby onJoin={handleJoin} />}
        {show === "call" && (
          <CallActive meetingName={meetingName} onLeave={handleLeave} />
        )}
        {show === "ended" && <CallEnded />}
      </div>
    </StreamTheme>
  );
};

export default CallUI;