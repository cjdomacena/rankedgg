import { Link, useParams } from "react-router";
import { buttonVariants } from "@/components/ui/button";

const linkClass = buttonVariants({ variant: "link", className: "h-auto px-0" });

const PageNotFound = (props: { message?: string }) => {
  const params = useParams();
  const message = props.message ?? params.message;

  return (
    <section className="grid place-items-center w-full">
      <div>
        <h1 className="text-foreground font-semibold text-3xl text-center capitalize">
          {message?.split("-").join(" ") ?? "404 | Page not Found."}
        </h1>
        <ul className="flex text  gap-4 justify-center mt-4 flex-wrap text-sm">
          <li>
            <Link to="/" className={linkClass}>Home</Link>
          </li>
          <li>
            <Link to="/heroes/all" className={linkClass}>Heroes</Link>
          </li>
          <li>
            <Link to="/matches/professional" className={linkClass}>Pro Matches</Link>
          </li>
          <li>
            <Link to="/matches/public" className={linkClass}>Public Matches</Link>
          </li>
          <li>
            <Link to="/teams" className={linkClass}>Teams</Link>
          </li>
        </ul>
      </div>
    </section>
  );
};

export default PageNotFound;
