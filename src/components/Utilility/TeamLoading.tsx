import React from 'react'
import { Skeleton } from '@/components/ui/skeleton'

type Props = {}

const TeamLoading = (props: Props) => {
  return (
    <Skeleton className="w-full rounded-xl h-64" />
  );
}

export default TeamLoading