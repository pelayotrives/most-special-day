// LIBRARIES
import { useState, useRef } from "react";
import toast from "react-hot-toast";
import { Volume2 } from "lucide-react";

const AudioButton = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    // Audio no existe en el servidor: se crea en el primer clic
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
    <button
      onClick={togglePlay}
      className="group flex items-center justify-center size-10 bg-transparent border-2 border-white rounded-full transition-all duration-250 ease-in-out hover:size-12"
    >
      <Volume2 className="size-5 text-white transition-all duration-250 ease-in-out group-hover:size-6" />
    </button>
  );
};

export default AudioButton;
