import { useEffect, useRef, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/**
 * Biografía de una persona en la cabecera del perfil.
 *
 * Muestra como máximo 3 líneas, así que una bio larga (o una sola palabra sin
 * espacios) no deforma la cabecera. Solo si el texto queda recortado aparece
 * "Ver más", que abre el texto completo en un panel flotante: el panel flota
 * encima de la página y no mueve nada de lo que hay alrededor.
 *
 * @param {object} props
 * @param {string|null} [props.bio]
 * @param {string} [props.className] Ancho máximo y márgenes del contenedor.
 */
export default function ProfileBio({ bio, className = "" }) {
  const text = bio?.trim() ?? "";
  const textRef = useRef(null);
  const [truncated, setTruncated] = useState(false);

  // Detecta si el texto no entra en las 3 líneas (también al cambiar el ancho).
  useEffect(() => {
    const element = textRef.current;
    if (!element) return undefined;

    const measure = () => setTruncated(element.scrollHeight > element.clientHeight + 1);

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text]);

  if (!text) return ``;

  return (
    <div className={`min-w-0 ${className}`}>
      <p
        ref={textRef}
        className="TextRegluar line-clamp-3 wrap-anywhere text-muted-foreground"
      >
        “{text}”
      </p>

      {truncated && (
        <Popover>
          <PopoverTrigger
            render={
              <button
                type="button"
                className="TextMedium mt-1 cursor-pointer rounded text-accent hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              />
            }
          >
            Ver más
          </PopoverTrigger>

          <PopoverContent align="end" className="max-h-64 w-80 overflow-y-auto p-4">
            <p className="TextRegluar wrap-anywhere whitespace-pre-line">{text}</p>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}