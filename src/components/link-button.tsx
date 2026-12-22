import { ArrowUpRight } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";

interface LinkButtonProps extends Pick<ButtonProps, "variant" | "className"> {
  text: string;
  link: string;
}

const LinkButton = ({ text, link, ...props }: LinkButtonProps) => (
  <Button asChild {...props}>
    <a href={link} target="_blank" rel="noopener noreferrer">
      {text}
      <ArrowUpRight aria-hidden />
    </a>
  </Button>
);

export default LinkButton;
