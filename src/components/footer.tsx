import { ArrowUp, Infinity as InfinityIcon, Mail } from "lucide-react";
import HeaderData from "../utils/header-data.json";

const Footer = ({ onInvitation }: { onInvitation: () => void }) => (
  <footer className="relative overflow-hidden bg-foreground text-background">
    {/* Real map of the surroundings, with the sanctuary in the middle */}
    <img
      src="/images/brana-map.svg"
      alt=""
      loading="lazy"
      className="absolute inset-0 size-full object-cover opacity-65 [mask-image:radial-gradient(closest-side,#000_40%,transparent)]"
    />
    <div className="shell relative pb-8 pt-16 lg:pt-24">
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
        <p className="whitespace-nowrap">La Braña, Asturias</p>
        <div className="flex flex-wrap justify-end gap-x-6 gap-y-3 max-[426px]:gap-x-1">
          <button
            type="button"
            onClick={onInvitation}
            className="link-hover inline-flex items-center gap-2 max-[426px]:p-2"
          >
            <span className="max-[426px]:sr-only">Invitación</span>
            <Mail aria-hidden className="size-4 text-ochre max-[426px]:size-5" />
          </button>
          <a href="#inicio" className="link-hover inline-flex items-center gap-2 max-[426px]:p-2">
            <span className="max-[426px]:sr-only">Volver arriba</span>
            <ArrowUp aria-hidden className="size-4 text-ochre max-[426px]:size-5" />
          </a>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
