import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "../../ui-rnr/AlertDialog";
import { CONFIRM_DIALOG_STYLES as styles } from "./ConfirmDialog.styles";

/**
 * Confirmación de una acción con el `AlertDialog` de ui-rnr.
 *
 * Reemplaza `Alert.alert` para las confirmaciones de la app: mismo lenguaje
 * visual que el resto de los diálogos y soporte de tema.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {(open: boolean) => void} [props.onOpenChange]
 * @param {string} props.title
 * @param {string} [props.description]
 * @param {string} [props.actionLabel]
 * @param {string} [props.cancelLabel]
 * @param {boolean} [props.destructive]
 * @param {boolean} [props.hideCancel] Oculta "Cancelar" (avisos con una salida).
 * @param {() => void} [props.onConfirm]
 * @param {() => void} [props.onCancel]
 */
export default function ConfirmDialog({
	open,
	onOpenChange,
	title,
	description,
	actionLabel = "Confirmar",
	cancelLabel = "Cancelar",
	destructive = false,
	hideCancel = false,
	onConfirm,
	onCancel,
}) {
	return (
		<AlertDialog open={open} onOpenChange={onOpenChange}>
			<AlertDialogContent size="sm" showCloseButton={false}>
				<AlertDialogHeader>
					<AlertDialogTitle>{title}</AlertDialogTitle>
					{description ? (
						<AlertDialogDescription>{description}</AlertDialogDescription>
					) : null}
				</AlertDialogHeader>

				<AlertDialogFooter>
					{hideCancel ? null : (
						<AlertDialogCancel onPress={onCancel}>
							{cancelLabel}
						</AlertDialogCancel>
					)}

					<AlertDialogAction
						onPress={onConfirm}
						style={destructive ? styles.destructiveAction : undefined}
					>
						{actionLabel}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
