import { ArrowLeft, CircleAlert, SearchX } from "lucide-react";
import { Link } from "react-router";

export default function MatchState({ id, backTo, notFound = false, retry }: { id: string; backTo: string; notFound?: boolean; retry?: () => void }) {
  return <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
    <Link to={backTo} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden="true" />{backTo === "/matches/professional" ? "Back to professional matches" : "Back to public matches"}</Link>
    <section className="mt-6 rounded-2xl border border-border bg-card p-6 sm:p-8">
      {notFound ? <SearchX className="mb-4 size-8 text-muted-foreground" aria-hidden="true" /> : <CircleAlert className="mb-4 size-8 text-amber-400" aria-hidden="true" />}
      <h1 className="text-2xl font-bold">{notFound ? "Match not found" : "Could not load this match"}</h1>
      <p className="mt-2 break-words text-sm text-muted-foreground">{notFound ? `OpenDota could not find match #${id}. Check the match ID or return to the match list.` : "OpenDota could not return this match right now. Please try again in a moment."}</p>
      {retry && <button type="button" onClick={retry} className="mt-4 rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">Try again</button>}
    </section>
  </main>;
}
