const Footer = () => {
  return (
    <footer className="w-full h-auto p-4 bg-card">
      <div className="text-muted-foreground text-center text-xs ">
        <div className="space-y-1 text-2xs">
          <p>
            Dota 2, and the Dota 2 logo are registered trademarks of{" "}
            <a
              href="https://www.valvesoftware.com/en/"
              className="underline"
              referrerPolicy="no-referrer"
            >
              Valve Corporation.
            </a>
          </p>
          <p>
            This site uses{" "}
            <a
              href="https://www.opendota.com/"
              className="underline"
              referrerPolicy="no-referrer"
            >
              OpenDota's API
            </a>
          </p>
          <p>
            <a href="https://github.com/cjdomacena/rankedgg/issues/new/choose" className="underline">Report a bug or request a feature</a>
            {" · "}
            <a href="https://github.com/cjdomacena/rankedgg/blob/master/CONTRIBUTING.md" className="underline">Contribute on GitHub</a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
