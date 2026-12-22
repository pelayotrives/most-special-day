// LIBRERÍAS
import { useState, useEffect } from "react";
import Countdown from "react-countdown";

const Timer = () => {
  const targetDate = new Date("2025-07-12T00:00:00");

  const isMediumScreen = () => window.innerWidth >= 768;
  const [showSeconds, setShowSeconds] = useState(false);

  useEffect(() => {
    const handleResize = () => setShowSeconds(isMediumScreen());
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const renderer = ({
    days,
    hours,
    minutes,
    seconds,
    completed,
  }: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    completed: boolean;
  }) => {
    if (completed) {
      return (
        <p className="font-display text-4xl leading-tight md:text-5xl md:leading-tight">
          ¡Gracias a todos!
        </p>
      );
    }

    const timeUnits = [
      { value: days, label: "días" },
      { value: hours, label: "horas" },
      { value: minutes, label: "min" },
    ];

    if (showSeconds) {
      timeUnits.push({ value: seconds, label: "s" });
    }

    return (
      <div className="flex gap-6">
        {timeUnits.map((unit, index) => (
          <div key={index}>
            <div className="font-display text-4xl tabular-nums md:text-5xl">
              {unit.value.toString().padStart(2, "0")}
            </div>
            <div className="mt-1 text-sm">{unit.label}</div>
          </div>
        ))}
      </div>
    );
  };

  return <Countdown date={targetDate} renderer={renderer} />;
};

export default Timer;
