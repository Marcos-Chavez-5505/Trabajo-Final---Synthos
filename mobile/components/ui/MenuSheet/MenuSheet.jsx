import { useEffect, useRef } from "react";
import { BackHandler, Platform, Pressable, Text, View } from "react-native";
import { BottomSheetContent, BottomSheetModal, BottomSheetScrollContent } from "../BottomSheet/BottomSheet";
import { CloseIcon } from "../../icons";
import { colors, spacing } from "../../../theme";
import { MENU_SHEET_STYLES as styles } from "./MenuSheet.styles";

/**
 * Sheet de acciones o contenido, construido sobre BottomSheetModal.
 *
 * Sirve para los dos casos del rediseño de perfil:
 * - Menú de acciones (`actions`): filas con ícono + texto, cierre por backdrop,
 *   gesto y botón atrás de Android.
 * - Texto completo de la bio (`children` + `scrollable`): el contenido queda a
 *   cargo de quien lo usa; `snapPoints` define el alto.
 *
 * Las acciones cierran el sheet antes de ejecutarse. Si una acción abre otro
 * sheet, conviene guardar la intención y abrirlo en `onDismissed`, cuando este
 * ya terminó de cerrarse, para no presentar dos modales a la vez.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {() => void} props.onClose Se llama también cuando el sheet se cierra
 *   por backdrop, gesto o botón atrás.
 * @param {() => void} [props.onDismissed] Se llama después de la animación de
 *   cierre. Útil para abrir otro sheet sin superponerlos.
 * @param {boolean} [props.closeOnAction] Cierra el sheet al pulsar una acción.
 *   Por defecto `true`; `false` deja el sheet abierto para acciones que lo
 *   necesiten.
 * @param {string} [props.title]
 * @param {string} [props.description]
 * @param {Array<{
 *   key?: string,
 *   label: string,
 *   Icon?: React.ComponentType<{size?: number, color?: string}>,
 *   onPress?: () => void,
 *   destructive?: boolean,
 *   disabled?: boolean,
 *   selected?: boolean,
 *   accessibilityLabel?: string,
 *   accessibilityHint?: string,
 * }>} [props.actions]
 * @param {React.ReactNode} [props.children] Contenido libre (por ejemplo, la bio).
 * @param {boolean} [props.scrollable] Usa BottomSheetScrollContent. Pensado para
 *   contenido largo; en ese caso pasá `snapPoints`.
 * @param {Array<string|number>} [props.snapPoints]
 * @param {string} [props.accessibilityLabel]
 */
export default function MenuSheet({
	open,
	onClose,
	onDismissed,
	closeOnAction = true,
	title,
	description,
	actions = [],
	children,
	scrollable = false,
	snapPoints,
	accessibilityLabel,
}) {
	const sheetRef = useRef(null);
	const presentedRef = useRef(false);
	const closeNotifiedRef = useRef(false);
	const dismissedRef = useRef(true);

	useEffect(() => {
		if (open) {
			presentedRef.current = true;
			closeNotifiedRef.current = false;
			dismissedRef.current = false;
			sheetRef.current?.present();
		} else if (presentedRef.current) {
			sheetRef.current?.dismiss();
		}
	}, [open]);

	// BottomSheetModal ya cierra con el botón atrás en Android, pero el listener
	// explícito garantiza que la pantalla no navegue hacia atrás mientras el
	// sheet está abierto.
	useEffect(() => {
		if (!open || Platform.OS !== "android") return undefined;

		const subscription = BackHandler.addEventListener(
			"hardwareBackPress",
			() => {
				sheetRef.current?.dismiss();
				return true;
			},
		);

		return () => subscription.remove();
	}, [open]);

	function notifyClose() {
		if (closeNotifiedRef.current) return;

		closeNotifiedRef.current = true;
		onClose?.();
	}

	function handleDismiss() {
		presentedRef.current = false;
		notifyClose();

		if (dismissedRef.current) return;

		dismissedRef.current = true;
		onDismissed?.();
	}

	function handleAction(action) {
		if (action.disabled) return;

		if (closeOnAction) {
			// Cierra por su cuenta y evita que el efecto de `open=false` repita
			// el dismiss (y con él, un segundo onDismiss).
			presentedRef.current = false;
			sheetRef.current?.dismiss();
			notifyClose();
		}

		action.onPress?.();
	}

	const Content = scrollable
		? BottomSheetScrollContent
		: BottomSheetContent;

	return (
		<BottomSheetModal
			ref={sheetRef}
			snapPoints={snapPoints}
			enableDynamicSizing={snapPoints === undefined}
			onDismiss={handleDismiss}
			accessibilityLabel={accessibilityLabel ?? title}
		>
			<Content
				{...(scrollable ? { keyboardShouldPersistTaps: "handled" } : {})}
			>
				{title ? (
					<View style={styles.header}>
						<Text style={styles.title}>{title}</Text>
						<Pressable
							onPress={() => sheetRef.current?.dismiss()}
							style={({ pressed }) => [
								styles.close,
								pressed && styles.closePressed,
							]}
							accessibilityRole="button"
							accessibilityLabel="Cerrar"
							hitSlop={spacing.sm}
						>
							<CloseIcon size={20} color={colors.textPrimary} />
						</Pressable>
					</View>
				) : null}

				{description ? (
					<Text style={styles.description}>{description}</Text>
				) : null}

				{children}

				{actions.length > 0 ? (
					<View style={styles.actions}>
						{actions.map((action) => {
							const Icon = action.Icon;
							const isDisabled = Boolean(action.disabled);

							return (
								<Pressable
									key={action.key ?? action.label}
									onPress={() => handleAction(action)}
									disabled={isDisabled}
									style={({ pressed }) => [
										styles.action,
										action.selected && styles.actionSelected,
										pressed &&
											!isDisabled &&
											(action.destructive
												? styles.actionPressedDestructive
												: styles.actionPressed),
										isDisabled && styles.actionDisabled,
									]}
									accessibilityRole="button"
									accessibilityLabel={
										action.accessibilityLabel ?? action.label
									}
									accessibilityHint={action.accessibilityHint}
									accessibilityState={{
										disabled: isDisabled,
										selected: Boolean(action.selected),
									}}
								>
									{Icon ? (
										<View style={styles.icon}>
											<Icon
												size={20}
												color={
													action.destructive
														? colors.red
														: colors.textPrimary
												}
											/>
										</View>
									) : null}

									<Text
										style={[
											styles.label,
											action.destructive && styles.labelDestructive,
										]}
										numberOfLines={1}
									>
										{action.label}
									</Text>
								</Pressable>
							);
						})}
					</View>
				) : null}
			</Content>
		</BottomSheetModal>
	);
}
