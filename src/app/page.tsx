"use client";

// LIBRARIES
import AOS from "aos";
import { useState, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import toast, { Toaster } from "react-hot-toast";
import { Copy } from "lucide-react";

// COMPONENTS
import Card from "../components/card";
import CardsData from "../utils/cards-data.json";
import Carousel from "../components/carousel";
import Contact, { RSVP_CLOSED } from "../components/form";
import Footer from "../components/footer";
import Header from "../components/header";
import Hero from "../components/hero";
import LinkButton from "../components/link-button";
import Modal from "../components/modal";
import Schedule from "../components/schedule";
import Section from "../components/section";
import Timer from "../components/countdown";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

gsap.registerPlugin(ScrollTrigger);

const IBAN = "ES18 0239 0806 7737 1665 6826";

const copyIban = () =>
  navigator.clipboard
    .writeText(IBAN)
    .then(() => toast.success("¡IBAN copiado!"))
    .catch((err) => {
      console.error("Error al copiar el IBAN: ", err);
      toast.error("No se ha podido copiar el IBAN");
    });

const inlineLink =
  "underline decoration-ochre decoration-2 underline-offset-4 hover:bg-ochre-light";

export default function Page() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    AOS.init({
      duration: 700,
      easing: "ease-out-cubic",
      offset: 80,
      once: true,
      disable: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        ".dandelion-image",
        { rotation: 8 },
        {
          rotation: -14,
          transformOrigin: "50% 100%",
          ease: "none",
          scrollTrigger: { trigger: ".dandelion-image", scrub: 1 },
        }
      );
      gsap.fromTo(
        ".bus-image",
        { xPercent: -100 },
        {
          xPercent: 0,
          x: (_, bus: HTMLElement) => bus.parentElement!.offsetWidth - bus.offsetWidth,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: ".bus-road",
            start: "top bottom",
            end: "bottom center",
            scrub: 2,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1) {
        setIsModalOpen(true);
        window.removeEventListener("scroll", handleScroll);
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <Toaster position="top-right" toastOptions={{ className: "text-sm" }} />
      <Header />
      <main>
        <Hero />
        {/* COUNTDOWN */}
        <section className="overflow-hidden bg-ochre">
          <div className="shell flex items-end justify-between gap-8 pt-16 lg:pt-20">
            <div className="space-y-6 pb-16 lg:pb-24">
              <h2 className="font-display text-xl italic">Tempus Fugit</h2>
              <Timer />
              <p className="max-w-sm leading-relaxed">
                Querida familia y amigos: ¡bienvenidos a nuestra boda!
              </p>
            </div>
            <img
              width={302}
              height={586}
              className="dandelion-image -mb-4 h-auto w-24 shrink-0 sm:w-36 lg:mr-16 lg:w-44"
              src="/images/dandelion.png"
              alt=""
            />
          </div>
        </section>

        <Section id="localizacion" title="Cuándo y dónde">
          <div className="max-w-prose space-y-4">
            <p>
              La ceremonia se celebrará el <strong>12 de julio de 2025</strong> a las 13:00h en la{" "}
              <strong>Parroquia de Nuestra Señora de La Braña</strong> (El Franco, Asturias).
              Después lo celebraremos en <strong>Ferpel Gastronómico</strong> (Ortiguera, Asturias).
            </p>
            <p>
              La Virgen de La Braña tiene mucho significado para nosotros. Los abuelos de Esther le
              han transmitido una devoción que le ha acompañado desde siempre. Desde que se juntaron
              nuestros caminos y compartimos nuestras ilusiones y proyectos, la Virgen de La Braña
              ha estado presente.
            </p>
            <p>
              Ahora, con motivo de nuestra boda, no hemos podido escoger otro sitio más especial.
              Estamos seguros de que este rinconcito de Asturias también os cautivará y por eso
              queremos compartirlo con todos vosotros.
            </p>
          </div>
          <Schedule
            items={[
              {
                time: "Viernes, 20:30",
                title: "Espicha en La Villa (Navia)",
                detail: "La noche antes de la boda, para tomar algo todos juntos",
                action: (
                  <LinkButton
                    text="Ver espicha"
                    link="https://maps.app.goo.gl/vubP45tdF6Ct8tM7A"
                    variant="outline"
                    className="justify-self-start"
                  />
                ),
              },
              {
                time: "Sábado, 13:00",
                title: "Ceremonia en Nuestra Señora de La Braña",
                detail: "El Franco, Asturias",
                action: (
                  <LinkButton
                    text="Ver iglesia"
                    link="https://maps.app.goo.gl/Spe4vqqGHisnVEEAA"
                    variant="outline"
                    className="justify-self-start"
                  />
                ),
              },
              {
                time: "Después",
                title: "Celebración en Ferpel Gastronómico",
                detail: "Ortiguera, Asturias",
                action: (
                  <LinkButton
                    text="Ver finca"
                    link="https://maps.app.goo.gl/bXBaY4NNC6rTWXvFA"
                    variant="outline"
                    className="justify-self-start"
                  />
                ),
              },
            ]}
          />
          <iframe
            title="Mapa de la Parroquia de Nuestra Señora de La Braña"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2895.2794262438165!2d-6.861466487302301!3d43.47563867099053!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd3165e880fc28cb%3A0xd675a5006de9c171!2sParroquia%20de%20Nuestra%20Se%C3%B1ora%20de%20La%20Bra%C3%B1a!5e0!3m2!1ses!2ses!4v1733343729611!5m2!1ses!2ses"
            className="h-80 w-full rounded-lg border-none grayscale lg:h-96"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </Section>

        <Section id="transporte" title="Transporte" className="bg-muted">
          <p className="max-w-prose">
            Para vuestra comodidad, vamos a organizar un par de autobuses y así os despreocupáis de
            conducir. El itinerario será el siguiente:
          </p>
          <Schedule
            items={[
              {
                time: "12:00",
                title: "Salida desde Navia",
                detail: (
                  <a
                    className={inlineLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    href="https://maps.app.goo.gl/b9pheLVkQ4n1vYdZ8"
                  >
                    Estación de Autobuses de Navia
                  </a>
                ),
              },
              {
                time: "12:20",
                title: "Parada en La Caridad",
                detail: (
                  <>
                    <a
                      className={inlineLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      href="https://maps.app.goo.gl/BC8Qnr1p1sgPTGnV7"
                    >
                      La Caridad
                    </a>
                    , y desde allí hasta la Parroquia de Nuestra Señora de La Braña
                  </>
                ),
              },
              { time: "Tras la ceremonia", title: "Traslado desde la iglesia hasta la finca" },
              {
                time: "01:00",
                title: "Retorno desde Ferpel Gastronómico",
                detail: "Con parada en la Estación de Autobuses de Navia y final en La Caridad",
              },
            ]}
          />
          {!RSVP_CLOSED && (
            <p>
              Por favor, confirmad si utilizaréis este servicio en el{" "}
              <a href="#asistencia" className={inlineLink}>
                formulario de la última sección
              </a>
              .
            </p>
          )}
          <div className="bus-road overflow-hidden border-b-2 border-foreground">
            <img
              width={1086}
              height={328}
              className="bus-image h-auto w-60 sm:w-80"
              src="/images/bus.png"
              alt=""
            />
          </div>
        </Section>

        <Section id="alojamiento" title="Alojamiento">
          <p className="max-w-prose">
            Sabemos que muchos venís de muy lejos, por lo que hemos seleccionado algunos
            alojamientos cercanos que podrían interesaros. Estas son algunas opciones, pero no las
            únicas (para apartamentos o casas rurales grandes, recomendamos buscar en{" "}
            <strong>Booking, Airbnb</strong> y <strong>Google Maps</strong>). Recordad reservar con
            antelación para no quedaros sin habitación.
          </p>
          <Carousel />
          <LinkButton
            text="Ver más hoteles"
            link="https://www.booking.com/searchresults.es.html?ss=Ortiguera%2C+Asturias%2C+Spain&ssne=El+Franco&ssne_untouched=El+Franco&label=gog235jc-1DCAMoRkIJZWwtZnJhbmNvSApYA2hGiAEBmAEKuAEHyAEM2AED6AEB-AECiAIBqAIDuAKGrfm5BsACAdICJGViYWEyMGNjLWY2NTYtNDAwZS1iNjJlLWQ0ZWU5YjA2Y2QyZdgCBOACAQ&aid=356980&lang=es&sb=1&src_elem=sb&src=searchresults&dest_id=-394784&dest_type=city&ac_position=0&ac_click_type=b&ac_langcode=en&ac_suggestion_list_length=1&search_selected=true&search_pageview_id=27a3980b64160131&ac_meta=GhAyN2EzOTgwYjY0MTYwMTMxIAAoATICZW46CW9ydGlndWVyYUAASgBQAA%3D%3D&checkin=2025-07-11&checkout=2025-07-13&group_adults=2&no_rooms=1&group_children=0"
          />
        </Section>

        <Section
          id="musica"
          title="Canciones imprescindibles"
          className="bg-foreground text-background"
          titleClassName="text-ochre"
        >
          <p className="max-w-prose">
            Nos encantaría que formarais parte de la banda sonora del día más especial de nuestras
            vidas. Hemos creado una playlist y nos gustaría que añadierais vuestras canciones
            favoritas para echar unos buenos bailes. ¡Se admite de todo, pero solo valen temazos!
          </p>
          <iframe
            title="Playlist de la boda en Spotify"
            src="https://open.spotify.com/embed/playlist/3h5PyVNSerLzbi3z6YUeMW?utm_source=generator&theme=0"
            className="h-[352px] w-full rounded-xl"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          ></iframe>
          <LinkButton
            text="¡Añade un temazo!"
            link="https://open.spotify.com/playlist/3h5PyVNSerLzbi3z6YUeMW?si=h0sUCX4ZRO-Gk1yxvryCsA&pt=3cf1dcefac3cd723f4614fe027c2e362&pi=4fazhxdTR5WR4"
            className="bg-ochre text-foreground hover:bg-ochre-light"
          />
        </Section>

        <Section id="regalo" title="Oda a la generosidad">
          <p className="font-display text-xl italic leading-relaxed">
            No buscamos fortuna, solo tu compañía, <br />
            pero si un detalle quieres tener... ¡Qué alegría! <br />
            Tenemos una cuenta: ¡La hemos abierto conjunta! <br />
            Si quieres participar, mira abajo y apunta.
          </p>
          <Accordion type="single" collapsible className="border-t">
            <AccordionItem value="cuenta">
              <AccordionTrigger>Cuenta bancaria</AccordionTrigger>
              <AccordionContent>
                <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[6rem_1fr] sm:gap-y-3">
                  <dt className="text-muted-foreground">Titular</dt>
                  <dd>Javier de la Vega | Esther Aragay</dd>
                  <dt className="text-muted-foreground">IBAN</dt>
                  <dd className="tabular-nums">{IBAN}</dd>
                  <dt className="text-muted-foreground">Banco</dt>
                  <dd>EVO Banco</dd>
                </dl>
                <Button variant="outline" size="sm" className="mt-5" onClick={copyIban}>
                  <Copy aria-hidden />
                  Copiar IBAN
                </Button>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Section>

        <Section id="sitios-de-interes" title="Sitios de interés" className="border-t">
          <p className="max-w-prose">
            Estamos seguros de que a todos os encanta Asturias, pero es probable que no conozcáis
            esta zona más occidental. Por eso nos hace ilusión compartir con vosotros algunos de los
            lugares más destacados de la zona y que disfrutéis visitándolos tanto como nosotros.
          </p>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
            {CardsData.map((card) => (
              <Card
                key={card.id}
                title={card.title}
                description={card.description}
                image={card.image}
                link={card.link}
              />
            ))}
          </div>
          <LinkButton
            text="Ver más sitios"
            link="https://www.turismoasturias.es/descubre/costa/villas-marineras/marinera-ortiguera"
          />
        </Section>

        <Section id="asistencia" title="Asistencia" className="bg-muted">
          {!RSVP_CLOSED && (
            <p className="max-w-prose">
              Para organizar todo de la mejor manera posible, os pedimos que rellenéis el formulario
              de confirmación de asistencia con todos los datos necesarios. Esto nos va a ayudar a
              asegurar que cada detalle esté a vuestro gusto.
            </p>
          )}
          <Contact />
        </Section>
      </main>
      {/* MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="¿Te unes al reto runner?"
        description="Por supuesto, no podía faltar un poco de running antes del enlace. Acompáñanos en este reto y ¡corre por La Braña!"
        image="/images/reto-runner.jpg"
        closure="Iremos compartiendo entrenamientos y más detalles sobre la carrera más adelante."
        items={[
          "Viernes 11 de Julio a las 17:00 horas",
          "12 km y 370 m de desnivel",
          "Salida desde La Caridad y meta en la Iglesia de Nuestra Señora de La Braña",
        ]}
        buttonLink="mailto:javivb95@hotmail.com?subject=Quiero%20inscribirme%20al%20reto%20runner"
        buttonText="Inscríbete"
      />
      <Footer />
    </>
  );
}
