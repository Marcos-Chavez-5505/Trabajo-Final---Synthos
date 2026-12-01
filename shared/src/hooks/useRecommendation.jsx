import { useCallback, useEffect, useMemo, useState } from "react";
import useAuth from "./useAuth.js";
import { getUserRecommendations } from "../services/recommendationService.js";
import { post } from "../services/api.js";
import { mapApiError } from "../utils/mapError.js";
import buildPageRange from "../utils/pageRange.js";

/**
 * Recomendaciones de un usuario: lectura paginada y envío.
 *
 * Lectura: `items, page, totalPages, total, pageRange, setPage, loading,
 * error, retry` — para la sección del perfil.
 * Envío: `send, submitting, sendError, reset` — para el modal.
 *
 * Un solo archivo porque las dos operaciones son sobre el mismo recurso y el
 * estado de cada lado es independiente (`error` de lectura vs `sendError` de
 * envío), así que no se pisan.
 */
export default function useRecommendation(userId) {
	// `GET /users/:id/recommendations` exige sesión (router.use(authenticate) en
	// `user.routes.js`). Se espera a tener usuario para no pedirlo sin token: en
	// `/profile/:id` la página monta antes de que `AuthProvider` hidrate la
	// sesión y el request salía sin `Authorization` (401).
	const { user, loading: authLoading } = useAuth();
	const viewerId = user?.id ?? null;

	const [state, setState] = useState({
		userId: null,
		items: [],
		totalPages: 1,
		total: 0,
		loading: false,
		error: null,
	});
	// La página pedida se guarda junto al perfil: al cambiar de `userId` se
	// deriva 1 sin esperar a un efecto, así el fetch del perfil nuevo no sale
	// con la página que estaba mirando el anterior.
	const [pageState, setPageState] = useState({ userId: null, page: 1 });
	const page = pageState.userId === userId ? pageState.page : 1;
	const [version, setVersion] = useState(0);

	const [submitting, setSubmitting] = useState(false);
	const [sendError, setSendError] = useState(null);

	useEffect(() => {
		if (!userId || !viewerId) return undefined;

		const controller = new AbortController();
		let active = true;
		const requestUserId = userId;
		const requestPage = page;

		// Al cambiar de página se conservan las tarjetas de la anterior mientras
		// llega la nueva; al cambiar de perfil se arranca vacío.
		setState((prev) => ({
			...prev,
			items: prev.userId === requestUserId ? prev.items : [],
			loading: true,
			error: null,
		}));

		getUserRecommendations(requestUserId, {
			page: requestPage,
			signal: controller.signal,
		})
			.then((result) => {
				if (!active) return;
				setState({
					userId: requestUserId,
					items: result.items,
					totalPages: result.totalPages,
					total: result.total,
					loading: false,
					error: null,
				});
			})
			.catch((cause) => {
				if (!active || cause.name === "AbortError") return;
				setState({
					userId: requestUserId,
					items: [],
					totalPages: 1,
					total: 0,
					loading: false,
					error: mapApiError(cause),
				});
			});

		return () => {
			active = false;
			controller.abort();
		};
	}, [userId, viewerId, page, version]);

	const sameProfile = state.userId === userId;
	const canFetch = Boolean(userId && viewerId);
	const retry = useCallback(() => setVersion((v) => v + 1), []);

	const setPage = useCallback(
		(next) => {
			const target = Math.max(1, Math.floor(Number(next)) || 1);
			setPageState({ userId, page: target });
		},
		[userId],
	);

	const send = useCallback(
		async ({ songId, text }) => {
			setSubmitting(true);
			setSendError(null);

			try {
				const data = await post(`/users/${userId}/recommendations`, {
					songId,
					text,
				});
				// La recién enviada es la más nueva: volver a la página 1 y
				// refrescar para que aparezca sin recargar.
				setPageState({ userId, page: 1 });
				setVersion((v) => v + 1);
				return { ok: true, data };
			} catch (cause) {
				setSendError(mapApiError(cause));
				return { ok: false, cause };
			} finally {
				setSubmitting(false);
			}
		},
		[userId],
	);

	const reset = useCallback(() => setSendError(null), []);

	const pageRange = useMemo(
		() => buildPageRange(page, sameProfile ? state.totalPages : 1),
		[page, sameProfile, state.totalPages],
	);

	return {
		items: sameProfile ? state.items : [],
		page,
		totalPages: sameProfile ? state.totalPages : 1,
		total: sameProfile ? state.total : 0,
		pageRange,
		setPage,
		// Mientras auth hidrata no se muestra el estado vacío; sin sesión (anónimo)
		// no hay nada que cargar y se cae al mensaje de la sección.
		loading: canFetch ? state.loading || !sameProfile : Boolean(userId) && authLoading,
		error: sameProfile ? state.error : null,
		retry,
		send,
		submitting,
		sendError,
		reset,
	};
}
