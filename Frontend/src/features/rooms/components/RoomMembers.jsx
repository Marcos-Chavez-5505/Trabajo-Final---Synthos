import { Link } from "react-router-dom";
import Avatar from "@/components/ui/Avatar.jsx";
import OptionsMenu from "@/components/ui/OptionsMenu.jsx";
import { toastMessages } from "@/lib/toastMessages.js";
import gavelIcon from "@synthos/shared/assets/icons/gavel.svg";

// Mismas reglas de cupo que la tarjeta del listado (roomCardModel): la
// anfitriona se muestra aparte y el tope de 9 evita desbordes.
const DEFAULT_CAPACITY = 10;
const MAX_GUEST_SLOTS = 9;

// `navigator.clipboard` solo existe en contextos seguros (HTTPS o localhost).
// Si la app se abre por http://<IP> (red local, Docker, celular), no está
// definido: se cae a `execCommand("copy")`, que funciona sin HTTPS.
function copyWithSelection(text) {
  const field = document.createElement("textarea");

  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();

  try {
    return document.execCommand("copy");
  } finally {
    document.body.removeChild(field);
  }
}

async function copyRoomCode(code) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(code);
    } else if (!copyWithSelection(code)) {
      throw new Error("copy-unavailable");
    }

    toastMessages.roomCodeCopied();
  } catch {
    toastMessages.roomCodeCopyError(code);
  }
}

/**
 * Integrantes de la sala (sin la anfitriona, que va en la cabecera).
 *
 * - El título lleva el cupo: "Integrantes 3/10" (incluye a la anfitriona).
 * - Sin nadie más: estado vacío con el código de la sala para compartir.
 * - Los lugares libres se muestran como círculos punteados debajo de la lista,
 *   igual que la bandeja de la tarjeta del listado.
 * - Quien está desconectado se ve atenuado.
 * - La anfitriona puede expulsar desde el menú de cada persona.
 */
export default function RoomMembers({
  room,
  viewerId,
  isHost,
  onlineIds,
  onKick,
}) {
  const guests = room.members
    .filter((member) => member.role !== "host")
    .sort((a, b) =>
      a.username.localeCompare(b.username, "es", { sensitivity: "base" }),
    );

  const capacity = room.maxCapacity ?? DEFAULT_CAPACITY;
  const slots = Math.min(Math.max(0, capacity - 1), MAX_GUEST_SLOTS);
  const empty = Math.max(0, slots - guests.length);

  return (
    <section
      aria-label="Integrantes"
      className="SurfaceLight rounded-(--ds-radius-lg) p-6"
    >
      <h2 className="text-foreground Header3 flex items-baseline justify-between gap-3">
        Integrantes
        <span className="TextFucsia TextRegluar font-bold">
          {room.members.length} / {room.maxCapacity ?? "—"}
        </span>
      </h2>

      {guests.length === 0 ? (
        <EmptyMembers code={room.code} />
      ) : (
        <>
          <ul className="mt-4 flex flex-col gap-2">
            {guests.map((member) => {
              const online = onlineIds.has(String(member.userId));
              const name = member.username || "Usuario";

              return (
                <li key={member.userId} className="flex items-center gap-4 p-1">
                  <div
                    className={`relative shrink-0 ${online ? "" : "opacity-60"}`}
                  >
                    <Avatar
                      src={member.avatarUrl}
                      name={member.username || "?"}
                      to={`/profile/${member.userId}`}
                      className="h-10 w-10"
                    />
                    {/* El verde de "en línea" todavía no tiene token en tokens.css. */}
                    <span
                      className={`absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-(--ds-surface-light) ${
                        online ? "bg-green-500" : "bg-(--ds-plaster)"
                      }`}
                      aria-hidden="true"
                      title={online ? "En línea" : "Desconectado"}
                    />
                  </div>

                  <p
                    className={`TextRegluar min-w-0 flex-1 truncate ${
                      online ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    <Link
                      to={`/profile/${member.userId}`}
                      className="hover:underline"
                    >
                      {name}
                    </Link>
                    <span className="sr-only">
                      , {online ? "en línea" : "desconectado"}
                    </span>
                    {member.userId === viewerId && (
                      <span className="text-muted-foreground TextMedium">
                        {" "}
                        (vos)
                      </span>
                    )}
                  </p>

                  {isHost && (
                    <OptionsMenu
                      label={`Opciones de ${name}`}
                      items={[
                        {
                          label: "Expulsar de la sala",
                          icon: gavelIcon,
                          destructive: true,
                          onSelect: () => onKick(member.userId, member.username),
                        },
                      ]}
                    />
                  )}
                </li>
              );
            })}
          </ul>

          {empty > 0 && <FreeSlots count={empty} />}
        </>
      )}
    </section>
  );
}

function FreeSlots({ count }) {
  const label = `${count} ${count === 1 ? "lugar libre" : "lugares libres"}`;

  return (
    <div
      className="mt-4 flex flex-wrap items-center gap-2"
      role="group"
      aria-label={label}
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="h-10 w-10 rounded-full border-2 border-dashed border-(--ds-wall)"
        />
      ))}
      <span className="text-muted-foreground TextMedium ml-1">{label}</span>
    </div>
  );
}

function EmptyMembers({ code }) {
  return (
    <div className="mt-4 flex flex-col items-center gap-3 text-center">
      <p className="text-muted-foreground TextRegluar flex flex-col">
        <span className="mb-1 font-bold">Todavía no hay nadie más.</span>
        <span>
          Compartí el código{" "}
          <span className="TextFucsia font-bold">{code}</span> para que se sumen.
        </span>
      </p>

      <button
        type="button"
        onClick={() => copyRoomCode(code)}
        className="Volume TextRegluar font-bold rounded-lg px-3 py-2 hover:brightness-110"
      >
        Copiar
      </button>
    </div>
  );
}