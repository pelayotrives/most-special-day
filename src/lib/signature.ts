// Easter egg for whoever opens the console
const ART = [
  "    ____       __",
  "   / __ \\___  / /___ ___  ______",
  "  / /_/ / _ \\/ / __ `/ / / / __ \\",
  " / ____/  __/ / /_/ / /_/ / /_/ /",
  "/_/    \\___/_/\\__,_/\\__, /\\____/",
  "                   /____/",
  "  ______     _",
  " /_  __/____(_)   _____  _____",
  "  / / / ___/ / | / / _ \\/ ___/",
  " / / / /  / /| |/ /  __(__  )",
  "/_/ /_/  /_/ |___/\\___/____/",
].join("\n");

if (typeof window !== "undefined") {
  console.log(
    `%cMade by%c\n${ART}\n%chttps://github.com/pelayotrives`,
    "font: italic 16px Georgia, serif",
    "color: #c8902d; font: bold 12px/1.2 monospace",
    "font-size: 13px"
  );
}

export {};
