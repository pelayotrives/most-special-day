import LinkButton from "./link-button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselSteps,
} from "@/components/ui/carousel";
import SlidesData from "../utils/slides-data.json";

const HotelCarousel = () => (
  <Carousel opts={{ align: "start", loop: true }} aria-label="Hoteles recomendados">
    <CarouselContent className="-ml-6">
      {SlidesData.map((slide) => (
        <CarouselItem key={slide.id} className="flex flex-col pb-1 pl-6 sm:basis-1/2">
          <img
            className="aspect-[3/2] w-full rounded-lg object-cover"
            src={slide.image}
            alt=""
            loading="lazy"
          />
          <h3 className="mt-4 font-display text-xl">{slide.title}</h3>
          <p className="text-sm text-ochre-dark">{slide.subtitle}</p>
          <p className="mb-5 mt-2 line-clamp-3 text-sm text-muted-foreground">
            {slide.description}
          </p>
          <LinkButton
            text={slide.buttonText}
            link={slide.buttonLink}
            variant="outline"
            className="mt-auto self-start"
          />
        </CarouselItem>
      ))}
    </CarouselContent>
    <div className="mt-8 flex gap-2">
      <CarouselPrevious className="static size-10 translate-y-0" />
      <CarouselNext className="static size-10 translate-y-0" />
    </div>
    <CarouselSteps className="mt-4" />
  </Carousel>
);

export default HotelCarousel;
