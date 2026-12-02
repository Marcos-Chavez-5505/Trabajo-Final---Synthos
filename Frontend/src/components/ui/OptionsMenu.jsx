import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import MaskIcon from "@/components/ui/MaskIcon.jsx";
import threeDotsIcon from "@synthos/shared/assets/icons/three_dots.svg";

const ITEM_BASE =
  "TextRegular flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left";
const ITEM_DEFAULT = `${ITEM_BASE} hover:bg-(--ds-volume)`;
const ITEM_DESTRUCTIVE = `${ITEM_BASE} text-(--ds-red) hover:bg-(--ds-red)/10`;

/**
 * Menú de tres puntitos con un popover.
 *
 * Props:
 *  - items: Array<{ label, icon?, destructive?, onSelect }>  (los falsy se ignoran)
 *  - label: aria-label del botón
 *  - disabled: deshabilita el botón
 *  - align: alineación del popover respecto al botón
 *
 * El ícono de cada opción se tiñe con el color del texto (rojo si es
 * `destructive`), por eso se dibuja con `MaskIcon` y no con <img>.
 */
export default function OptionsMenu({
  items,
  label = "Opciones",
  disabled = false,
  align = "end",
}) {
  const [open, setOpen] = useState(false);
  const visible = items.filter(Boolean);

  if (visible.length === 0) return null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            aria-label={label}
            disabled={disabled}
            className="rounded p-1 opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-30"
          />
        }
      >
        <img src={threeDotsIcon} alt="" aria-hidden="true" className="h-5 w-5" />
      </PopoverTrigger>

      <PopoverContent align={align} className="w-52 gap-0 p-1">
        {visible.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              setOpen(false);
              item.onSelect();
            }}
            className={item.destructive ? ITEM_DESTRUCTIVE : ITEM_DEFAULT}
          >
            {item.icon && (
              <MaskIcon src={item.icon} className="size-5 shrink-0" />
            )}
            {item.label}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}