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
        </div>
      </div>
    </footer>
  );
};

export default Footer;
