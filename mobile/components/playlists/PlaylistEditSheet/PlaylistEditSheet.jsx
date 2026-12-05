import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import {
	BottomSheetInput,
	BottomSheetModal,
	BottomSheetScrollContent,
} from "../../ui/BottomSheet/BottomSheet";
import { CloseIcon } from "../../icons";
import { colors } from "../../../theme";
import { PLAYLIST_EDIT_SHEET_STYLES as styles } from "./PlaylistEditSheet.styles";

const MAX_NAME = 60;
const MAX_DESCRIPTION = 200;
const SNAP_POINTS = ["80%"];

/**
 * Edición de nombre y descripción de una playlist en un sheet.
 *
 * El padre decide cómo persistir (`onSave`, service + toasts) y devuelve
 * `true` cuando guardó. El sheet valida el nombre vacío inline, igual que el
 * formulario web, y conserva el contador de la descripción.
 */
export default function PlaylistEditSheet({
	open,
	onClose,
	initialName = "",
	initialDescription = "",
	onSave,
	title = "Editar playlist",
	submitLabel = "Guardar",
	maxName = MAX_NAME,
}) {
	const [name, setName] = useState(initialName);
	const [description, setDescription] = useState(initialDescription);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const sheetRef = useRef(null);
	const presentedRef = useRef(false);

	// Presentar/cerrar el modal según `open`. Llamar a dismiss() sobre un modal
	// que nunca se presentó lo deja en estado inconsistente.
	useEffect(() => {
		if (open) {
			presentedRef.current = true;
			sheetRef.current?.present();
		} else if (presentedRef.current) {
			sheetRef.current?.dismiss();
		}
	}, [open]);

	function handleDismiss() {
		presentedRef.current = false;
		onClose?.();
	}

	// Cada apertura arranca con los datos actuales de la playlist: el padre
	// remonta el sheet con una `key` distinta (mismo criterio que web).
	const trimmedName = name.trim();
	const descriptionTooLong = description.length > MAX_DESCRIPTION;

	async function handleSave() {
		if (saving) return;

		if (!trimmedName) {
			setError("Ponele un nombre a la playlist.");
			return;
		}

		setError("");
		setSaving(true);

		try {
			const saved = await onSave?.({
				name: trimmedName,
				description,
			});

			if (saved) onClose?.();
		} finally {
			setSaving(false);
		}
	}

	return (
		<BottomSheetModal
			ref={sheetRef}
			snapPoints={SNAP_POINTS}
			enableDynamicSizing={false}
			onDismiss={handleDismiss}
			accessibilityLabel={title}
		>
			<BottomSheetScrollContent
				keyboardShouldPersistTaps="handled"
				showsVerticalScrollIndicator={false}
				contentContainerStyle={styles.content}
			>
				<View style={styles.header}>
					<Text style={styles.title}>{title}</Text>
					<Pressable
						onPress={onClose}
						disabled={saving}
						style={({ pressed }) => [styles.close, pressed && styles.pressed]}
						accessibilityRole="button"
						accessibilityLabel="Cerrar"
						hitSlop={8}
					>
						<CloseIcon size={22} color={colors.textPrimary} />
					</Pressable>
				</View>

				<View style={styles.field}>
					<Text style={styles.label}>Nombre</Text>
					<BottomSheetInput
						value={name}
						onChangeText={setName}
						placeholder="Nombre"
						maxLength={maxName}
						autoFocus
						accessibilityLabel="Nombre de la playlist"
						style={styles.input}
					/>
				</View>

				<View style={styles.field}>
					<Text style={styles.label}>Descripción</Text>
					<BottomSheetInput
						value={description}
						onChangeText={setDescription}
						placeholder="Descripción"
						maxLength={MAX_DESCRIPTION}
						multiline
						accessibilityLabel="Descripción de la playlist"
						style={[styles.input, styles.textarea]}
					/>
					<Text
						style={[
							styles.counter,
							descriptionTooLong && styles.counterError,
						]}
					>
						{description.length} / {MAX_DESCRIPTION}
					</Text>
				</View>

				{error ? (
					<Text style={styles.error} accessibilityRole="alert">
						{error}
					</Text>
				) : null}

				<View style={styles.actions}>
					<Pressable
						onPress={onClose}
						disabled={saving}
						style={({ pressed }) => [
							styles.button,
							styles.cancelButton,
							pressed && !saving && styles.pressed,
							saving && styles.disabled,
						]}
						accessibilityRole="button"
					>
						<Text style={styles.buttonText}>Cancelar</Text>
					</Pressable>

					<Pressable
						onPress={handleSave}
						disabled={saving || descriptionTooLong || !trimmedName}
						style={({ pressed }) => [
							styles.button,
							styles.saveButton,
							pressed && !saving && styles.pressed,
							(saving || descriptionTooLong || !trimmedName) &&
								styles.disabled,
						]}
						accessibilityRole="button"
						accessibilityState={{ disabled: saving, busy: saving }}
					>
						{saving ? (
							<ActivityIndicator size="small" color={colors.lighter} />
						) : (
							<Text style={styles.buttonText}>{submitLabel}</Text>
						)}
					</Pressable>
				</View>
			</BottomSheetScrollContent>
		</BottomSheetModal>
	);
}
