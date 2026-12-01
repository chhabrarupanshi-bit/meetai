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
  const [isJoining, setIsJoining] = useState(false);

  const handleJoin = async () => {
    if (!call || isJoining) return;

    setIsJoining(true);
    try {
      await call.join();
      setShow("call");
    } catch (error) {
      console.error("Failed to join call:", error);
    } finally {
      setIsJoining(false);
    }
  };

  const handleLeave = async () => {
    if (!call) return;

    try {
      if (call.state.callingState !== CallingState.LEFT) {
        await call.leave();
      }
    } catch (error) {
      console.warn("Call already left or failed to leave:", error);
    } finally {
      setShow("ended");
    }
  };

  return (
    <StreamTheme>
      <div className="h-screen w-screen overflow-hidden bg-[#020b07] text-white">
        {show === "lobby" && (
          <CallLobby onJoin={handleJoin} isJoining={isJoining} />
        )}
        {show === "call" && (
          <CallActive meetingName={meetingName} onLeave={handleLeave} />
          
        )}
        {show === "ended" && <CallEnded />}
      </div>
    </StreamTheme>
  );
};

export default CallUI;