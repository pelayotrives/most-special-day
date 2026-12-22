// LIBRARIES
import { useState, useRef } from "react";
import toast from "react-hot-toast";
import { Pause, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const AudioButton = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    // Audio does not exist on the server, so it is created on the first click
    audioRef.current ??= new Audio("/audio/mighty_oaks_the_great_northwest.mp3");
    if (isPlaying) {
      audioRef.current.pause();
      toast.success("¡Audio pausado!");
    } else {
      audioRef.current.play();
      toast.success("¡Audio activado!");
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <Button
      onClick={togglePlay}
      variant="outline"
      size="icon"
      className="size-11 rounded-full border-foreground"
      aria-label={isPlaying ? "Pausar música" : "Reproducir música"}
    >
      {isPlaying ? <Pause /> : <Volume2 />}
    </Button>
  );
};

export default AudioButton;
