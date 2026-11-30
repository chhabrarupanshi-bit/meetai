"use client";
import { ErrorState } from '@/components/ui/error-state';
import { useTRPC } from '@/trpc/client';
import { useSuspenseQuery } from '@tanstack/react-query';
import React from 'react'
import CallProvider from '../components/call-provider';

interface Props {
    meetingId: string;
}

const CallView = ({ meetingId }: Props) => {
    const trpc = useTRPC();
    const {data} = useSuspenseQuery(
        trpc.meetings.getOne.queryOptions({
            id: meetingId,
        })
    );

    if (data.status === "completed") {
        return (
            <div className='flex flex-col items-center justify-center h-screen'>
                <ErrorState 
                title="Meeting has ended"
                description="You can no longer join this meeting"
                />
            </div>
        )
    }
  return (
    <div >
      <CallProvider meetingId={meetingId} meetingName={data.name} />
    </div>
  )
}

export default CallView