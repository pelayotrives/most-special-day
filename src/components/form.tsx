import emailjs from "@emailjs/browser";
import { useForm, type FieldError, type SubmitHandler } from "react-hook-form";
import toast from "react-hot-toast";
import { CalendarX2, SendHorizontal } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// Con `false` desaparece el aviso y el formulario vuelve a admitir envíos
export const RSVP_CLOSED: boolean = true;

const closedField = "disabled:border-border disabled:bg-accent disabled:opacity-100";

interface FormData {
  name: string;
  surname?: string;
  email: string;
  phone?: string;
  guest: boolean;
  guest_name?: string;
  guest_surname?: string;
  bus: boolean;
  preparty: boolean;
  allergies?: string;
}

interface FieldProps extends React.ComponentProps<typeof Input> {
  label: string;
  name: string;
  error?: FieldError;
}

const Field = ({ label, error, ...props }: FieldProps) => (
  <div className="space-y-2">
    <Label htmlFor={props.name}>
      {label}
      {props["aria-required"] && <span aria-hidden> *</span>}
    </Label>
    <Input
      id={props.name}
      aria-invalid={!!error}
      aria-describedby={error && `${props.name}-error`}
      className={`aria-[invalid=true]:border-destructive ${closedField}`}
      {...props}
    />
    {error && (
      <p id={`${props.name}-error`} className="text-sm text-destructive">
        {error.message}
      </p>
    )}
  </div>
);

const CheckField = ({ label, ...props }: React.ComponentProps<"input"> & { label: string }) => (
  <Label className="flex cursor-pointer items-center gap-3 py-3 leading-normal has-[:disabled]:cursor-not-allowed has-[:disabled]:text-muted-foreground">
    <input
      type="checkbox"
      className="size-4 shrink-0 accent-ochre-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      {...props}
    />
    {label}
  </Label>
);

export default function Contact() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormData>();

  const isGuest = watch("guest", false);

  const transformData = (data: FormData) => {
    return {
      ...data,
      guest: data.guest ? "Sí" : "No",
      bus: data.bus ? "Sí" : "No",
      preparty: data.preparty ? "Sí" : "No",
      guest_name: data.guest ? data.guest_name || "CAMPO NO RELLENADO" : "N/A",
      guest_surname: data.guest ? data.guest_surname || "CAMPO NO RELLENADO" : "N/A",
      surname: data.surname || "CAMPO NO RELLENADO",
      phone: data.phone || "CAMPO NO RELLENADO",
      allergies: data.allergies || "CAMPO NO RELLENADO",
    };
  };

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    if (RSVP_CLOSED) return;
    try {
      await emailjs.send(
        process.env.NEXT_PUBLIC_SERVICE_ID!,
        process.env.NEXT_PUBLIC_TEMPLATE_ID!,
        transformData(data),
        process.env.NEXT_PUBLIC_USER_ID!
      );
      toast.success("¡Correo enviado con éxito!");
      reset();
    } catch (error) {
      console.error("Error al enviar el correo:", error);
      toast.error("¡Hubo un error al enviar el correo!");
    }
  };

  return (
    <div className="space-y-6">
      {RSVP_CLOSED && (
        <Alert role="note" className="border-ochre bg-ochre-light">
          <CalendarX2 className="size-5" aria-hidden />
          <AlertTitle className="leading-normal">
            El periodo de confirmación ha terminado
          </AlertTitle>
          <AlertDescription>
            Ya no se pueden enviar respuestas. Si tenéis que cambiar algo, hablad directamente con
            nosotros.
          </AlertDescription>
        </Alert>
      )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <fieldset disabled={RSVP_CLOSED || isSubmitting} className="space-y-8">
          <legend className="sr-only">Confirmación de asistencia</legend>
          <div className="!mt-0 grid gap-6 sm:grid-cols-2">
            <Field
              label="Nombre"
              autoComplete="given-name"
              aria-required
              error={errors.name}
              {...register("name", { required: "El nombre es requerido" })}
            />
            <Field label="Apellidos" autoComplete="family-name" {...register("surname")} />
            <Field
              label="Email"
              type="email"
              autoComplete="email"
              aria-required
              error={errors.email}
              {...register("email", {
                required: "El email es requerido",
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  message: "Formato de email inválido",
                },
              })}
            />
            <Field label="Teléfono" type="tel" autoComplete="tel" {...register("phone")} />
          </div>
          <div className="divide-y border-y">
            <CheckField label="Utilizaré el autobús" {...register("bus")} />
            <CheckField label="Asistiré a la espicha del viernes" {...register("preparty")} />
            <CheckField label="Iré con acompañante" {...register("guest")} />
          </div>
          {isGuest && (
            <div className="grid gap-6 sm:grid-cols-2">
              <Field
                label="Nombre del acompañante"
                autoComplete="off"
                aria-required
                error={errors.guest_name}
                {...register("guest_name", { required: "El nombre del acompañante es requerido" })}
              />
              <Field
                label="Apellidos del acompañante"
                autoComplete="off"
                {...register("guest_surname")}
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="allergies">Alergias o necesidades alimentarias</Label>
            <Textarea
              id="allergies"
              rows={3}
              className={closedField}
              maxLength={200}
              aria-describedby="allergies-hint"
              {...register("allergies")}
            />
            <p id="allergies-hint" className="text-sm text-muted-foreground">
              Máximo 200 caracteres
            </p>
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={RSVP_CLOSED || isSubmitting}
            className="w-full sm:w-auto"
          >
            {RSVP_CLOSED ? "Confirmación cerrada" : isSubmitting ? "Enviando…" : "Enviar"}
            {!RSVP_CLOSED && <SendHorizontal aria-hidden />}
          </Button>
        </fieldset>
      </form>
    </div>
  );
}
