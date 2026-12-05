import { useState } from "react";
import { Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { File } from "expo-file-system";
import { MAX_BIO } from "@synthos/shared";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "../../components/ui/Avatar/Avatar";
import { BottomSheetTextInput } from "../../components/ui/BottomSheet/BottomSheet";
import Button from "../../components/ui/Button";
import MenuSheet from "../../components/ui/MenuSheet";
import { colors } from "../../theme";
import { showActionError, showSuccess } from "../../lib/toastMessages";
import { PROFILE_EDIT_STYLES as styles } from "./ProfileEdit.styles";

/**
 * Edición del perfil en un sheet flotante.
 *
 * `session` cambia cada vez que se abre desde el menú: así el formulario se
 * remonta con los datos actuales y no conserva un borrador anterior. Se
 * mantiene montado mientras el sheet se cierra para que la animación no quede
 * vacía.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {() => void} props.onClose
 * @param {number} [props.session]
 * @param {object} props.user
 * @param {(data: object) => Promise<object>} props.updateProfile
 * @param {(file: object) => Promise<object>} props.uploadProfilePicture
 */
export default function ProfileEdit({
	open,
	onClose,
	session = 0,
	user,
	updateProfile,
	uploadProfilePicture,
}) {
	return (
		<MenuSheet
			open={open}
			onClose={onClose}
			title="Editar perfil"
			scrollable
			snapPoints={["92%"]}
		>
			<ProfileEditForm
				key={session}
				onClose={onClose}
				user={user}
				updateProfile={updateProfile}
				uploadProfilePicture={uploadProfilePicture}
			/>
		</MenuSheet>
	);
}

function ProfileEditForm({
	onClose,
	user,
	updateProfile,
	uploadProfilePicture,
}) {
	const [username, setUsername] = useState(user?.username ?? "");
	const [bio, setBio] = useState(user?.bio ?? "");
	const [pendingUri, setPendingUri] = useState(null);
	const [removing, setRemoving] = useState(false);
	const [saving, setSaving] = useState(false);

	// Una bio guardada antes del límite puede superarlo: hay que acortarla para guardar.
	const bioTooLong = bio.length > MAX_BIO;
	const canRemove = Boolean(user?.avatarUrl) && !pendingUri;
	const avatarSrc = removing ? null : pendingUri ?? user?.avatarUrl;
	const avatarHint = removing
		? "La foto se quita cuando guardes."
		: pendingUri
			? "Foto lista para subir. Se sube al guardar."
			: "";

	async function pickImage() {
		const { status } =
			await ImagePicker.requestMediaLibraryPermissionsAsync();
		if (status !== "granted") {
			showActionError(
				{ message: "Necesitamos permiso para acceder a tus fotos." },
				"profile:picture",
			);
			return;
		}

		const result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ["images"],
			allowsEditing: true,
			aspect: [1, 1],
			quality: 0.8,
		});

		if (!result.canceled) {
			setPendingUri(result.assets[0].uri);
			setRemoving(false);
		}
	}

	async function handleSave() {
		if (saving || bioTooLong) return;

		setSaving(true);
		let stage = "profile:save";

		try {
			if (removing) {
				await updateProfile({ username, bio, avatarUrl: null });
			} else {
				await updateProfile({ username, bio });

				if (pendingUri) {
					stage = "profile:picture";

					// El fetch de Expo SDK 58 no acepta `{ uri, name, type }` en
					// FormData; `File` implementa `bytes()` y sí lo convierte.
					await uploadProfilePicture(new File(pendingUri));
				}
			}

			showSuccess("profile:save");
			onClose();
		} catch (cause) {
			showActionError(cause, stage);
		} finally {
			setSaving(false);
		}
	}

	return (
		<View style={styles.content}>
			<View style={styles.photoRow}>
				<Avatar size={96}>
					<AvatarImage uri={avatarSrc} name={username} />
					<AvatarFallback name={username} />
				</Avatar>

				<View style={styles.photoActions}>
					<Button
						variant="secondary"
						onPress={pickImage}
						disabled={saving}
						accessibilityLabel="Elegir foto de perfil"
					>
						Elegir foto
					</Button>

					{removing ? (
						<Button
							variant="secondary"
							onPress={() => setRemoving(false)}
							disabled={saving}
						>
							Mantener foto
						</Button>
					) : canRemove ? (
						<Button
							variant="secondary"
							onPress={() => {
								setPendingUri(null);
								setRemoving(true);
							}}
							disabled={saving}
						>
							Eliminar foto
						</Button>
					) : null}
				</View>
			</View>

			<Text style={styles.hint}>{avatarHint}</Text>

			<View style={styles.field}>
				<Text style={styles.label}>Nombre de usuario</Text>
				<BottomSheetTextInput
					style={styles.input}
					value={username}
					onChangeText={setUsername}
					placeholder="Nombre de usuario"
					placeholderTextColor={colors.placeholder}
					accessibilityLabel="Nombre de usuario"
				/>
				{user?.email ? (
					<Text style={styles.email} numberOfLines={1}>
						{user.email}
					</Text>
				) : null}
			</View>

			<View style={styles.field}>
				<Text style={styles.label}>Bio</Text>
				<BottomSheetTextInput
					style={[styles.input, styles.textarea]}
					value={bio}
					onChangeText={setBio}
					placeholder="Contá algo sobre vos"
					placeholderTextColor={colors.placeholder}
					accessibilityLabel="Biografía"
					maxLength={MAX_BIO}
					multiline
				/>
				<Text
					style={[styles.counter, bioTooLong && styles.counterError]}
					accessibilityLiveRegion="polite"
				>
					{bio.length}
					<Text style={styles.counterAccent}> / </Text>
					{MAX_BIO}
				</Text>
			</View>

			<View style={styles.buttonsRow}>
				<Button
					variant="secondary"
					onPress={onClose}
					disabled={saving}
				>
					Cancelar
				</Button>
				<Button
					variant="primary"
					onPress={handleSave}
					loading={saving}
					disabled={bioTooLong}
				>
					Guardar
				</Button>
			</View>
		</View>
	);
}
