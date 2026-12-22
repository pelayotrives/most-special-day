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

const Header = () => (
  <header className="sticky top-0 z-40 border-b bg-background">
    <div className="shell flex h-16 items-center justify-between">
      <img src="/logos/main-logo.svg" alt="Esther y Javier" className="h-7 brightness-0" />
      <nav aria-label="Principal" className="hidden lg:block">
        <ul className="flex gap-7 text-sm">
          {HeaderData.map((link) => (
            <li key={link.id}>
              <a
                href={link.url}
                className="py-2 decoration-ochre decoration-2 underline-offset-8 hover:underline"
              >
                {link.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {/* MOBILE */}
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon" className="-mr-2 lg:hidden" aria-label="Abrir menú">
            <Menu className="!size-5" />
          </Button>
        </DialogTrigger>
        <DialogContent
          aria-describedby={undefined}
          className="w-[calc(100%-3rem)] max-w-sm rounded-lg p-7"
        >
          <DialogTitle className="font-display text-2xl font-normal">Menú</DialogTitle>
          <ul className="divide-y">
            {HeaderData.map((link) => (
              <li key={link.id}>
                <DialogClose asChild>
                  <a href={link.url} className="block py-3">
                    {link.name}
                  </a>
                </DialogClose>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  </header>
);

export default Header;
