import { CalendarX2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ModalProps {
  trigger: string;
  image: string;
  title: string;
  description: string;
  items: string[];
  notice: { title: string; text: string };
  buttonText: string;
}

const Modal = ({ trigger, title, description, image, items, notice, buttonText }: ModalProps) => (
  <Dialog>
    <DialogTrigger asChild>
      <Button variant="outline" className="justify-self-start">
        {trigger}
      </Button>
    </DialogTrigger>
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
        <Alert role="note" className="border-ochre bg-ochre-light">
          <CalendarX2 className="size-5" aria-hidden />
          <AlertTitle className="leading-normal">{notice.title}</AlertTitle>
          <AlertDescription>{notice.text}</AlertDescription>
        </Alert>
        <Button disabled>{buttonText}</Button>
      </div>
    </DialogContent>
  </Dialog>
);

export default Modal;
