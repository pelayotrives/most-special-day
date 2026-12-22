import { type CSSProperties, useEffect, useState } from "react";
import { Infinity as InfinityIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import HeaderData from "../utils/header-data.json";

/** URL of the section that fills most of the screen. */
const useActiveSection = () => {
  const [active, setActive] = useState<string>();

  useEffect(() => {
    const update = () =>
      setActive(
        HeaderData.findLast(
          ({ url }) =>
            document.querySelector(url)!.getBoundingClientRect().top < window.innerHeight / 2
        )?.url
      );
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return active;
};

// The mobile menu comes down like a curtain instead of zooming in like the other dialogs
const CURTAIN = {
  "--tw-enter-scale": 1,
  "--tw-enter-opacity": 1,
  "--tw-enter-translate-x": 0,
  "--tw-enter-translate-y": "-100%",
  "--tw-exit-scale": 1,
  "--tw-exit-opacity": 1,
  "--tw-exit-translate-x": 0,
  "--tw-exit-translate-y": "-100%",
} as CSSProperties;

const Header = () => {
  const active = useActiveSection();
  // Section under the pointer or with the focus, named instead of the current one
  const [pointed, setPointed] = useState<string>();
  const label = HeaderData.find(({ url }) => url === (pointed ?? active))?.name ?? "Inicio";
  const current = (url: string) => (active === url ? "location" : undefined);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
      <nav aria-label="Principal" className="shell flex h-16 items-center gap-5">
        <a href="#inicio" aria-label="Esther y Javier, volver al inicio" className="mr-auto">
          <img src="/logos/main-logo.svg" alt="" className="h-9 brightness-0" />
        </a>
        <span
          key={label}
          aria-hidden
          className="font-display text-lg italic duration-300 animate-in fade-in slide-in-from-right-2 motion-reduce:animate-none"
        >
          {label}
        </span>
        <ul className="hidden lg:flex" onPointerLeave={() => setPointed(undefined)}>
          {HeaderData.map(({ id, name, url }) => (
            <li key={id}>
              <a
                href={url}
                aria-label={name}
                aria-current={current(url)}
                onPointerEnter={() => setPointed(url)}
                onFocus={(event) => event.target.matches(":focus-visible") && setPointed(url)}
                onBlur={() => setPointed(undefined)}
                className="group flex h-11 w-9 items-center px-[3px]"
              >
                <span className="h-0.5 w-full bg-foreground/20 transition-all group-hover:h-2 group-hover:bg-foreground group-aria-[current=location]:h-2 group-aria-[current=location]:bg-ochre" />
              </a>
            </li>
          ))}
        </ul>
        {/* MOBILE */}
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="-mr-2 lg:hidden" aria-label="Abrir menú">
              <span aria-hidden className="flex w-6 flex-col items-end gap-[7px]">
                <span className="h-0.5 w-full bg-foreground" />
                <span className="h-0.5 w-2/3 bg-ochre" />
              </span>
            </Button>
          </DialogTrigger>
          <DialogContent
            aria-describedby={undefined}
            style={CURTAIN}
            className="left-0 top-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto border-0 bg-foreground px-7 py-0 text-background duration-500 ease-out sm:rounded-none sm:px-12"
          >
            <DialogTitle className="sr-only">Menú</DialogTitle>
            <div className="flex h-16 shrink-0 items-center">
              <img src="/logos/main-logo.svg" alt="" className="h-9" />
            </div>
            <ul className="my-auto divide-y divide-background/15 py-4">
              {HeaderData.map(({ id, name, url }, i) => (
                <li
                  key={id}
                  style={{ animationDelay: `${200 + i * 50}ms` }}
                  className="duration-500 animate-in fade-in fill-mode-both slide-in-from-bottom-4 motion-reduce:animate-none"
                >
                  <DialogClose asChild>
                    <a
                      href={url}
                      aria-current={current(url)}
                      className="flex items-baseline gap-6 py-3 font-display text-xl transition-colors hover:text-ochre aria-[current=location]:italic aria-[current=location]:text-ochre"
                    >
                      <span
                        aria-hidden
                        className="w-5 font-sans text-xs not-italic tabular-nums text-ochre"
                      >
                        {String(id).padStart(2, "0")}
                      </span>
                      {name}
                    </a>
                  </DialogClose>
                </li>
              ))}
            </ul>
            <p className="flex shrink-0 items-center gap-2 pb-7 pt-4 text-sm">
              12/07/2025 –
              <InfinityIcon role="img" aria-label="infinito" className="size-5 text-ochre" />
              <span className="ml-auto">La Braña, Asturias</span>
            </p>
          </DialogContent>
        </Dialog>
      </nav>
    </header>
  );
};

export default Header;
