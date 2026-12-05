import { useMemo } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { colors, sizes } from "../../../theme";
import { MEDIA_CARD_STYLES } from "./MediaCard.styles";
import QueueActionButton from "../../ui/QueueActionButton/QueueActionButton";
import { MusicNoteIcon } from "../../icons";
import GenresTicker from "../GenresTicker/GenresTicker";

export default function MediaCard({
        title,
        artist,
        label,
        coverUrl = null,
        onPlay,
        onAddToQueue,
}) {
        const genres = useMemo(() => (label ? label.split(" · ") : []), [label]);

        return (
                <Pressable
                        onPress={onPlay}
                        style={MEDIA_CARD_STYLES.container}
                        accessibilityRole="button"
                        accessibilityLabel={`Reproducir ${title}, de ${artist}`}
                        accessibilityActions={
                                onAddToQueue ? [{ name: "addToQueue", label: "Añadir a la cola" }] : undefined
                        }
                        onAccessibilityAction={(event) => {
                                if (event.nativeEvent.actionName === "addToQueue") onAddToQueue?.();
                        }}
                >
                        <View style={MEDIA_CARD_STYLES.coverContainer}>
                                {coverUrl ? (
                                        <Image
                                                source={{ uri: coverUrl }}
                                                style={MEDIA_CARD_STYLES.coverImage}
                                                resizeMode="cover"
                                        />
                                ) : (
                                        <View style={MEDIA_CARD_STYLES.coverFallback}>
                                                <MusicNoteIcon size={32} color={colors.textPrimary} />
                                        </View>
                                )}
                        </View>

                        <View style={MEDIA_CARD_STYLES.overlay}>
                                <GenresTicker genres={genres} textStyle={MEDIA_CARD_STYLES.label} />
                                <Text style={MEDIA_CARD_STYLES.title} numberOfLines={1}>
                                        {title}
                                </Text>
                                <Text style={MEDIA_CARD_STYLES.artist} numberOfLines={1}>
                                        {artist}
                                </Text>
                        </View>

                        {onAddToQueue && (
                                <View style={MEDIA_CARD_STYLES.buttonsContainer}>
                                        <QueueActionButton
                                                onAdd={onAddToQueue}
                                                label={`Añadir ${title} a la cola`}
                                                size={16}
                                                buttonSize={sizes.mediaCardPlay}
                                                style={MEDIA_CARD_STYLES.queueButton}
                                        />
                                </View>
                        )}
                </Pressable>
        );
}