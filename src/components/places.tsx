import Card from "./card";
import LinkButton from "./link-button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselSteps,
} from "@/components/ui/carousel";
import CardsData from "../utils/cards-data.json";

const Places = () => (
  <Carousel opts={{ align: "start" }} aria-label="Sitios de interés">
    <CarouselContent>
      {CardsData.map(({ id, title, description, image, link }) => (
        <CarouselItem key={id} className="basis-3/4 sm:basis-2/5 lg:basis-[30%]">
          <Card title={title} description={description} image={image} link={link} />
        </CarouselItem>
      ))}
    </CarouselContent>
    <div className="mt-8 flex items-center gap-2">
      <CarouselPrevious className="static size-10 translate-y-0" />
      <CarouselNext className="static size-10 translate-y-0" />
      <LinkButton
        className="ml-auto"
        text="Ver más sitios"
        link="https://www.turismoasturias.es/descubre/costa/villas-marineras/marinera-ortiguera"
      />
    </div>
    <CarouselSteps className="mt-4" />
  </Carousel>
);

export default Places;
