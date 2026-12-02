
import { MOODS, MOOD_LABELS } from "@/features/mood/lib/moodDetection.js";

const MOOD_EMOJIS = {
	happy: "😀",
	sad: "😢",
	angry: "😡",
	neutral: "😐",
};

export default function MoodPicker({
	onPick,
	disabled = false,
	title = "Elegí a mano",
	selectedMood = null,
}) {
	return (
		<div className="SurfaceLight rounded p-4">
			<p className="TextMedium opacity-70">{title}</p>

			<div className="Volume mt-3 flex aspect-3/2 w-full items-center justify-center rounded p-3">
				<div className="grid w-full grid-cols-4 items-center gap-2 sm:gap-4">
					{MOODS.map((mood) => {
						const selected = selectedMood === mood;

						return (
							<button
								key={mood}
								type="button"
								disabled={disabled}
								onClick={() => onPick(mood)}
								aria-label={MOOD_LABELS[mood]}
								aria-pressed={selected}
								title={MOOD_LABELS[mood]}
								className={`
									flex aspect-square w-full items-center justify-center
									rounded-xl border transition-all duration-200
									disabled:cursor-not-allowed disabled:opacity-50
									${selected
										? "border-pink-400 bg-pink-500/10"
										: "border-transparent bg-black/10 hover:border-pink-400/40 hover:bg-pink-500/10"
									}
								`}
								style={
									selected
										? {
												boxShadow: "none"
											}
										: undefined
								}
							>
								<span
									className={`text-3xl transition-all duration-200 sm:text-5xl ${
										selected ? "scale-105" : ""
									}`}
								>
									{MOOD_EMOJIS[mood]}
								</span>
							</button>
						);
					})}
				</div>
			</div>
		</div>
	);
}
