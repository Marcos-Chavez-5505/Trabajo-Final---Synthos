import { motion, useReducedMotion } from "motion/react";
import MaskIcon from "@/components/ui/MaskIcon.jsx";
import { MOODS, MOOD_LABELS } from "@/features/mood/lib/moodDetection.js";
import faceGrinning from "@synthos/shared/assets/icons/face-grinning.svg";
import faceNeutral from "@synthos/shared/assets/icons/face-neutral.svg";
import faceFrowning from "@synthos/shared/assets/icons/face-slightly-frowning.svg";
import faceAngry from "@synthos/shared/assets/icons/face-angry.svg";

const MOOD_ICONS = {
	happy: faceGrinning,
	neutral: faceNeutral,
	sad: faceFrowning,
	angry: faceAngry,
};

/**
 * Fila de estados de ánimo: muestra el elegido resaltado y deja corregirlo
 * con un toque.
 */
export default function MoodPicker({
	onPick,
	disabled = false,
	title = null,
	selectedMood = null,
}) {
	const reduce = useReducedMotion() ?? false;

	return (
		<motion.div
			initial={reduce ? false : { opacity: 0, y: 8 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.3 }}
			className="mx-auto mt-6 w-full max-w-md text-center"
		>
			{title && <p className="TextMedium text-(--ds-light-muted)">{title}</p>}

			<ul className="mt-3 flex items-end justify-center gap-3 sm:gap-4">
				{MOODS.map((mood) => {
					const selected = mood === selectedMood;

					return (
						<li key={mood}>
							<button
								type="button"
								disabled={disabled}
								onClick={() => {
									if (!selected) onPick(mood);
								}}
								aria-pressed={selected}
								title={MOOD_LABELS[mood]}
								className={`flex flex-col items-center gap-2 rounded-xl border px-2 py-3 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 ${
									selected
										? "w-24 cursor-default border-accent bg-(--ds-volume) text-accent sm:w-28"
										: "w-20 border-transparent bg-(--ds-volume)/60 text-(--ds-light) hover:border-accent hover:text-accent sm:w-24"
								}`}
							>
								<MaskIcon
									src={MOOD_ICONS[mood]}
									className={`${
										selected
											? "size-12 sm:size-14"
											: "size-9 sm:size-11"
									}`}
								/>
								<span className="TextMedium">{MOOD_LABELS[mood]}</span>
							</button>
						</li>
					);
				})}
			</ul>
		</motion.div>
	);
}
