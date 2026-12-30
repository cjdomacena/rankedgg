const Footer = () => {
  return (
    <footer className="w-full border-t border-border bg-background px-4 py-3 text-xs text-muted-foreground sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <p>
            Dota 2, and the Dota 2 logo are registered trademarks of{" "}
            <a
              href="https://www.valvesoftware.com/en/"
              className="underline decoration-border underline-offset-4 hover:text-foreground"
              referrerPolicy="no-referrer"
            >
              Valve Corporation.
            </a>
          </p>
          <p>
            This site uses{" "}
            <a
              href="https://www.opendota.com/"
              className="underline decoration-border underline-offset-4 hover:text-foreground"
              referrerPolicy="no-referrer"
            >
              OpenDota's API
            </a>
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-x-3 gap-y-1">
          <a href="https://github.com/cjdomacena/rankedgg/issues/new/choose" className="underline decoration-border underline-offset-4 hover:text-foreground">Report a bug or request a feature</a>
          <a href="https://github.com/cjdomacena/rankedgg/blob/master/CONTRIBUTING.md" className="underline decoration-border underline-offset-4 hover:text-foreground">Contribute on GitHub</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
