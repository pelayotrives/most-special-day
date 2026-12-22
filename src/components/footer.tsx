import { ArrowUp, Infinity as InfinityIcon } from "lucide-react";
import HeaderData from "../utils/header-data.json";

const Footer = () => (
  <footer className="bg-foreground text-background">
    <div className="shell pb-8 pt-16 lg:pt-24">
      <div className="grid gap-12 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-24">
        <div>
          <p className="font-display text-5xl leading-none tracking-tight lg:text-7xl lg:leading-none">
            Esther <span className="italic text-ochre">&</span> Javier
          </p>
          <p className="mt-6 flex items-center gap-2 text-sm">
            12/07/2025 –
            <InfinityIcon role="img" aria-label="infinito" className="size-5 text-ochre" />
          </p>
        </div>
        <nav aria-label="Pie de página">
          <ul className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm">
            {HeaderData.map(({ id, name, url }) => (
              <li key={id}>
                <a href={url} className="link-hover">
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="mt-16 flex items-center justify-between gap-6 border-t border-background/20 pt-6 text-sm">
        <p>La Braña, Asturias</p>
        <a href="#inicio" className="link-hover inline-flex items-center gap-2">
          Volver arriba
          <ArrowUp aria-hidden className="size-4 text-ochre" />
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
