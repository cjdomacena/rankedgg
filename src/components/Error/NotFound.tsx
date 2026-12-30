import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";

const linkClass = buttonVariants({ variant: "link", className: "h-auto px-0" });

const LINKS = [
  { to: "/", text: "Home" },
  { to: "/heroes/all", text: "Heroes" },
  { to: "/matches/professional", text: "Pro Matches" },
  { to: "/matches/public", text: "Public Matches" },
  { to: "/teams", text: "Teams" },
];

const NotFound = ({ message }: { message?: string }) => {
  return (
    <section className="grid place-items-center w-full">
      <div>
        <h1 className="text-foreground font-semibold text-3xl text-center capitalize">
          {message?.split("-").join(" ") ?? "404 | Page not Found."}
        </h1>
        <ul className="flex text  gap-4 justify-center mt-4 flex-wrap text-sm">
          {LINKS.map(({ to, text }) => (
            <li key={to}>
              <Link to={to} className={linkClass}>
                {text}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default NotFound;
