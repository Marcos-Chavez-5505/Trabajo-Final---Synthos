import { useCallback, useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import HorizontalSection from "../../components/layout/HorizontalSection/HorizontalSection";
import { StatusBar } from "expo-status-bar";
import {
        useHomeSongs,
        useLatestAlbums,
        useNewArtists,
} from "@synthos/shared";
import MediaCard from "../../components/cards/MediaCard/MediaCard";
import ArtistCard from "../../components/cards/ArtistCard/ArtistCard";
import AlbumCard from "../../components/cards/AlbumCard/AlbumCard";
import TopBar from "../../components/layout/TopBar/TopBar";
import { showActionError } from "../../lib/toastMessages";
import { HOME_STYLES } from "./Home.styles";

export default function HomeScreen() {
        const [retryVersion, setRetryVersion] = useState(0);
        const handleRetry = useCallback(() => setRetryVersion((prev) => prev + 1), []);

        return <HomeScreenContent key={retryVersion} onRetry={handleRetry} />;
}

function HomeScreenContent({ onRetry }) {
        const { songs, error: songsError, playSongs, addToQueue } = useHomeSongs();
        const { artists, error: artistsError } = useNewArtists();
        const { albums, error: albumsError } = useLatestAlbums();

        useEffect(() => {
                if (songsError) showActionError(songsError, "home:songs:load", { retry: onRetry });
        }, [songsError, onRetry]);

        useEffect(() => {
                if (artistsError) showActionError(artistsError, "home:artists:load", { retry: onRetry });
        }, [artistsError, onRetry]);

        useEffect(() => {
                if (albumsError) showActionError(albumsError, "home:albums:load", { retry: onRetry });
        }, [albumsError, onRetry]);

        return (
                <View style={HOME_STYLES.container}>
                        <ScrollView showsVerticalScrollIndicator={false}>
                                <TopBar />

                                {songsError ? (
                                        <SectionRetry title="Novedades" onRetry={onRetry} />
                                ) : songs.length > 0 ? (
                                        <HorizontalSection title="Novedades">
                                                {songs.map((song, index) => (
                                                        <MediaCard
                                                                key={song.id}
                                                                title={song.title}
                                                                artist={song.artist}
                                                                label={song.genre}
                                                                coverUrl={song.coverUrl}
                                                                onPlay={() =>
                                                                        playSongs(songs, index, { type: "home", label: "Novedades" })
                                                                }
                                                                onAddToQueue={() => addToQueue(song)}
                                                        />
                                                ))}
                                        </HorizontalSection>
                                ) : null}

                                {artistsError ? (
                                        <SectionRetry title="Nuevos artistas" onRetry={onRetry} />
                                ) : artists.length > 0 ? (
                                        <HorizontalSection title="Nuevos artistas">
                                                {artists.map((artist) => (
                                                        <ArtistCard key={artist.id} artist={artist} />
                                                ))}
                                        </HorizontalSection>
                                ) : null}

                                {albumsError ? (
                                        <SectionRetry title="Nuevos álbumes" onRetry={onRetry} />
                                ) : albums.length > 0 ? (
                                        <HorizontalSection title="Nuevos álbumes">
                                                {albums.map((album) => (
                                                        <AlbumCard key={album.id} album={album} />
                                                ))}
                                        </HorizontalSection>
                                ) : null}
                        </ScrollView>

                        <StatusBar style="light" />
                </View>
        );
}

function SectionRetry({ title, onRetry }) {
        return (
                <View>
                        <Text style={HOME_STYLES.sectionTitle} accessibilityRole="header">
                                {title}
                        </Text>
                        <Text style={HOME_STYLES.errorText}>No hay contenido por ahora.</Text>
                        <Text
                                onPress={onRetry}
                                style={HOME_STYLES.retryText}
                                accessibilityRole="button"
                                accessibilityLabel={`Reintentar ${title}`}
                        >
                                Reintentar
                        </Text>
                </View>
        );
}