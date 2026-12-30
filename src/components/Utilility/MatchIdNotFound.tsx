import React from "react";
import PageHeaderBG from "../Header/PageHeaderBG";
import PrimaryLayout from "../Layouts/PrimaryLayout";
import Divider from "./Divider";
import { cn } from "@/lib/utils";

type Props = {
  matchId: string | number;
};

const Unavailable = ({ className }: { className: string }) => (
  <div className={cn("w-full grid place-items-center rounded-xl bg-card ring-1 ring-foreground/10", className)}>
    <h4 className="text-xs text-muted-foreground">Data not available.</h4>
  </div>
);

const MatchIdNotFound = ({ matchId }: Props) => {
  return (
    <PrimaryLayout>
      <PageHeaderBG />
      <div className="border-b bg-card">
        <div className="container mx-auto px-12 py-4 gap-2 flex justify-between items-center">
          <div className="w-full space-y-2">
            <h1>Match ID: {matchId} not found</h1>
          </div>
          <div className="w-56 space-y-2 text-xs">
            <h1>Data not available.</h1>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-8 container mx-auto gap-4 p-8">
        <div className="2xl:col-span-2 xl:col-span-2 col-span-8">
          <Unavailable className="h-12" />
          <div className="space-y-4 mt-4">
            <Unavailable className="h-36" />
            <Unavailable className="h-36" />
            <Unavailable className="h-36" />
          </div>
        </div>
        
        
        <div className="2xl:col-span-6 xl:col-span-6 col-span-8 grid grid-cols-6 gap-2">
          <div className="2xl:col-span-6 xl:col-span-6 col-span-8">
            <Unavailable className="h-56" />
          </div>
          <div className="2xl:col-span-6 xl:col-span-6 col-span-8">
            <Unavailable className="h-56" />
          </div>
          <Divider className="col-span-8">Benchmarks</Divider>
          <div className="2xl:col-span-6 xl:col-span-6 col-span-8 grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-4">
            {Array.from({ length: 8 }, (_, i) => (
              <Unavailable key={i} className="h-60" />
            ))}
          </div>
        </div>
      </div>
    </PrimaryLayout>
  );
};

export default MatchIdNotFound;
