"use client";
import { authClient } from '@/lib/auth-client';
import { LoaderIcon } from "lucide-react";
import React from 'react'
import CallConnect from './call-connect';
import { generatedAvatarUri } from '@/lib/avatar';

interface Props {
    meetingId: string;
    meetingName: string;
}



const CallProvider = ({ meetingId, meetingName }: Props) => {
    const {data , isPending} = authClient.useSession();

    if(!data || isPending){
        return (
            <div className='flex flex-col items-center justify-center h-screen bg-radial from-sidebar-accent to-sidebar text-white'>
                <LoaderIcon className='size-6 animate-spin text-white' />
            </div>
        )
    }
  return (
    <CallConnect
    meetingId={meetingId}
    meetingName={meetingName}
    userId={data.user.id}
    userName={data.user.name}
    userImage={data.user.image ?? generatedAvatarUri({ seed: data.user.name , variant: "initials" })}
    />
  )
}

export default CallProvider