import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog.tsx'

/**
 * Confirmación para expulsar a un integrante de una playlist.
 *
 * Se usa desde la lista de participantes de la playlist y desde el diálogo de
 * colaboradores (`UserSearch`), que debe renderizarlo dentro de su propio
 * `Dialog` para que Base UI lo trate como diálogo anidado.
 */
export default function RemoveMemberDialog({
  member,
  open,
  busy = false,
  onOpenChange,
  onConfirm,
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {`¿Sacar a ${member?.username ?? 'esta persona'} de la playlist?`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            Deja de ser colaborador y ya no va a poder agregar ni quitar canciones.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel size="lg" className="h-10 px-4" disabled={busy}>
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            size="lg"
            className="h-10 px-4 bg-(--ds-red) text-(--ds-lighter) hover:bg-(--ds-red)/80"
            disabled={busy}
            onClick={onConfirm}
          >
            Sacar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
