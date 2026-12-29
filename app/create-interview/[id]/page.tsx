import Agent from '@/components/Agent';
import { getCurrentUser } from '@/lib/actions/auth.action';
import { getInterviewById } from '@/lib/actions/general.action';
import { redirect } from 'next/navigation';
import React from 'react'

const page = async ({ params }: RouteParams) => {
    const { id } = await params;
  
    const user = await getCurrentUser();
  
    const interview = await getInterviewById(id);
    if (!interview) redirect("/");
  
  return (
    <>
      <Agent
        userName={user?.name ?? "There"}
        interviewType={interview.type}
        interviewLevel={interview.level}
        interviewRole={interview.role}
        interviewId={id}
        profileImageUrl={user?.profileImageUrl ?? "/profile.png"}
        type="interview"
      />
    </>
  )
}

export default page