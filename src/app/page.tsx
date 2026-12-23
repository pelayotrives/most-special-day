"use client";

// LIBRARIES
import { useCallback, useEffect, useState } from "react";
import { Toaster } from "@/components/ui/sonner";

// COMPONENTS
import "@/lib/signature";
import BranaSketch from "../components/brana-sketch";
import Bus from "../components/bus";
import Carousel from "../components/carousel";
import Contact, { RSVP_CLOSED } from "../components/form";
import Dandelion from "../components/dandelion";
import Footer from "../components/footer";
import Gift from "../components/gift";
import Header from "../components/header";
import Hero from "../components/hero";
import Invitation from "../components/invitation";
import LinkButton from "../components/link-button";
import Map from "../components/map";
import Modal from "../components/modal";
import Panel from "../components/panel";
import Places from "../components/places";
import ProgressBar from "../components/progress-bar";
import Schedule from "../components/schedule";
import Section from "../components/section";
import ShootingStars from "../components/shooting-stars";

export default function Page() {
  const [isInvitationOpen, setIsInvitationOpen] = useState(false);
  const showInvitation = useCallback(() => setIsInvitationOpen(true), []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1) {
        showInvitation();
        window.removeEventListener("scroll", handleScroll);
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, [showInvitation]);

  return (
    <>
      <Toaster position="top-right" containerAriaLabel="Notificaciones" />
      <Header />
      <main>
        <Hero onTourEnd={showInvitation} />
        <Panel
          id="tempus"
          hold="h-[170svh]"
          className="flex overflow-hidden bg-ochre motion-reduce:relative"
        >
          {/* Fainter behind the text, which on wide screens sits over the drawing */}
          <BranaSketch
            panelId="tempus"
            className="opacity-25 lg:[mask-image:linear-gradient(to_right,rgb(0_0_0/0.35)_34%,#000_48%)]"
          />
          <ShootingStars className="night hidden" />
          <div className="shell relative flex flex-1 pt-16 lg:items-center lg:pt-0">
            <div className="relative z-10 space-y-6">
              <h2 className="font-display text-xl italic">Tempus Fugit</h2>
              <p className="font-display text-4xl leading-tight md:text-5xl md:leading-tight">
                ¡Gracias a todos!
              </p>
              <p className="max-w-xs leading-relaxed">
                Querida familia y amigos: gracias por acompañarnos en un día que no olvidaremos.
              </p>
            </div>
            <Dandelion
              panelId="tempus"
              className="absolute -bottom-4 right-0 h-[62%] sm:right-12 lg:right-16 lg:h-[92%]"
            />
          </div>
        </Panel>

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
                time: "Viernes, 17:00",
                title: "Reto runner hasta La Braña",
                detail: "12 km y 370 m de desnivel, con salida desde La Caridad",
                action: (
                  <Modal
                    trigger="¿Te apuntas al reto?"
                    title="¿Te unes al reto runner?"
                    description="Por supuesto, no podía faltar un poco de running antes del enlace. Acompáñanos en este reto y ¡corre por La Braña!"
                    image="/images/running-challenge.jpg"
                    notice={{
                      title: "La carrera ya se ha celebrado",
                      text: "Las inscripciones están cerradas. ¡Gracias a todos los que corristeis con nosotros!",
                    }}
                    items={[
                      "Viernes 11 de Julio a las 17:00 horas",
                      "12 km y 370 m de desnivel",
                      "Salida desde La Caridad y meta en la Iglesia de Nuestra Señora de La Braña",
                    ]}
                    buttonText="Inscríbete"
                  />
                ),
              },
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
          <Map
            title="Mapa de la Parroquia de Nuestra Señora de La Braña"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2895.2794262438165!2d-6.861466487302301!3d43.47563867099053!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd3165e880fc28cb%3A0xd675a5006de9c171!2sParroquia%20de%20Nuestra%20Se%C3%B1ora%20de%20La%20Bra%C3%B1a!5e0!3m2!1ses!2ses!4v1733343729611!5m2!1ses!2ses"
          />
        </Section>

        <Section id="transporte" title="Transporte" className="bg-muted" hold="h-[170svh]">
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
                    className="link"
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
                      className="link"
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
              <a href="#asistencia" className="link">
                formulario de la última sección
              </a>
              .
            </p>
          )}
          <Bus panelId="transporte" />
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
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          ></iframe>
          <LinkButton
            text="¡Añade un temazo!"
            link="https://open.spotify.com/playlist/3h5PyVNSerLzbi3z6YUeMW?si=h0sUCX4ZRO-Gk1yxvryCsA&pt=3cf1dcefac3cd723f4614fe027c2e362&pi=4fazhxdTR5WR4"
            className="bg-ochre text-foreground hover:bg-ochre-light"
          />
          <ShootingStars />
        </Section>

        <Gift />

        <Section id="sitios-de-interes" title="Sitios de interés">
          <p className="max-w-prose">
            Estamos seguros de que a todos os encanta Asturias, pero es probable que no conozcáis
            esta zona más occidental. Por eso nos hace ilusión compartir con vosotros algunos de los
            lugares más destacados de la zona y que disfrutéis visitándolos tanto como nosotros.
          </p>
          <Places />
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
      <Invitation isOpen={isInvitationOpen} onClose={() => setIsInvitationOpen(false)} />
      <Footer onInvitation={showInvitation} />
      <ProgressBar />
    </>
  );
}
