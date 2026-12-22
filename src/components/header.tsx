import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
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

const Header = () => {
  const active = useActiveSection();

  const links = (items: typeof HeaderData, className: string) => (
    <ul className={`hidden gap-6 text-sm lg:flex xl:gap-8 ${className}`}>
      {items.map(({ id, name, url }) => (
        <li key={id}>
          <a
            href={url}
            aria-current={active === url ? "location" : undefined}
            className="link-hover whitespace-nowrap py-2 aria-[current=location]:decoration-ochre"
          >
            {name}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
      <nav
        aria-label="Principal"
        className="shell flex h-16 items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-10"
      >
        {links(HeaderData.slice(0, 3), "")}
        <a href="#inicio" aria-label="Esther y Javier, volver al inicio">
          <img src="/logos/main-logo.svg" alt="" className="h-9 brightness-0" />
        </a>
        {links(HeaderData.slice(3), "justify-end")}
        {/* MOBILE */}
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" className="-mr-4 lg:hidden">
              Menú
              <Menu aria-hidden className="!size-5" />
            </Button>
          </DialogTrigger>
          <DialogContent
            aria-describedby={undefined}
            className="w-[calc(100%-3rem)] max-w-sm rounded-lg p-8"
          >
            <DialogTitle className="text-sm font-normal text-muted-foreground">Menú</DialogTitle>
            <ul className="space-y-1">
              {HeaderData.map(({ id, name, url }) => (
                <li key={id}>
                  <DialogClose asChild>
                    <a
                      href={url}
                      aria-current={active === url ? "location" : undefined}
                      className="link-hover block py-2 font-display text-2xl aria-[current=location]:decoration-ochre"
                    >
                      {name}
                    </a>
                  </DialogClose>
                </li>
              ))}
            </ul>
          </DialogContent>
        </Dialog>
      </nav>
    </header>
  );
};

export default Header;
