import { type SubmitEvent, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {};

const MatchIdSearch = (props: Props) => {
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (Number(q) > 0) {
      navigate(`/matches/${Number(q)}`);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-12 w-80 items-center gap-1 rounded-lg border border-input bg-card px-3 text-foreground focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 sm:w-88"
    >
      <FaSearch className="shrink-0 text-muted-foreground" />
      <Input
        className="flex-1 border-0 px-2 focus-visible:ring-0 dark:bg-transparent"
        aria-label="Match ID"
        placeholder="Enter Match ID"
        type="number"
        pattern="[0-9]*"
        value={q}
        onChange={(e) => setQ(e.currentTarget.value)}
        onKeyDown={(evt) => ["e", "E", "+", "-"].includes(evt.key) && evt.preventDefault()}
      />
      {q !== "" ? (
        <Button variant="ghost" size="sm" className="w-14" onClick={() => setQ("")}>
          Clear
        </Button>
      ) : (
        <div className="w-14 shrink-0"></div>
      )}
      <Button type="submit" variant="secondary" size="sm" disabled={!(Number(q) > 0)}>
        Search
      </Button>
    </form>
  );
};

export default MatchIdSearch;
