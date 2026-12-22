import LinkButton from "./link-button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  image: string;
  title: string;
  description: string;
  items: string[];
  closure: string;
  buttonLink: string;
  buttonText: string;
}

const Modal = ({
  isOpen,
  onClose,
  title,
  description,
  closure,
  image,
  items,
  buttonLink,
  buttonText,
}: ModalProps) => (
  <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="max-h-[90dvh] w-[calc(100%-3rem)] max-w-3xl gap-0 overflow-y-auto rounded-lg p-0 md:grid-cols-[2fr_3fr]">
      <img src={image} alt="" className="h-44 w-full object-cover object-top md:h-full" />
      <div className="space-y-4 p-7 text-sm leading-relaxed md:p-10">
        <DialogTitle className="pr-6 font-display text-2xl font-normal leading-tight">
          {title}
        </DialogTitle>
        <DialogDescription className="leading-relaxed">{description}</DialogDescription>
        <ul className="divide-y border-y">
          {items.map((item) => (
            <li key={item} className="py-2.5">
              {item}
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground">{closure}</p>
        <LinkButton text={buttonText} link={buttonLink} />
      </div>
    </DialogContent>
  </Dialog>
);

export default Modal;
