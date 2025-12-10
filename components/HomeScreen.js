import React from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from "react-native";

export default function HomeScreen({
  library = [],
  userPlaylists = [],
  filteredLibrary = [],
  searchQuery = "",
  user = null,
  onOpenPlaylist = () => {},
  onTapTrack = () => {},
  onOpenAddToPlaylist = () => {},
  onOpenAuth = () => {},
  onSearchChange = () => {},
}) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.greeting}>Good Afternoon</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={onOpenAuth}>
            <Text style={{ fontWeight: "700" }}>
              {user && user.email ? user.email.split("@")[0] : "Sign In"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Search songs or artists"
        value={searchQuery}
        onChangeText={onSearchChange}
        returnKeyType="search"
      />

      {searchQuery ? (
        <View>
          <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Results</Text>
          <FlatList
            data={filteredLibrary}
            keyExtractor={(t) => t.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.resultRow}
                onPress={() => onTapTrack(item.id)}
              >
                <Image source={{ uri: item.image }} style={styles.resultArt} />
                <View style={{ marginLeft: 10, flex: 1 }}>
                  <Text numberOfLines={1} style={{ fontWeight: "700" }}>
                    {item.title}
                  </Text>
                  <Text numberOfLines={1} style={{ color: "#6b5463" }}>
                    {item.artist}
                  </Text>
                </View>
                <TouchableOpacity
                  style={{ padding: 8 }}
                  onPress={() => onOpenAddToPlaylist(item.id)}
                >
                  <Text style={{ fontSize: 18, color: "#6b5463" }}>⋯</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            )}
          />
        </View>
      ) : (
        <>
          <Text style={styles.sectionTitle}>Your Playlists</Text>
          <FlatList
            data={userPlaylists}
            horizontal
            contentContainerStyle={{ paddingLeft: 12, paddingRight: 12 }}
            keyExtractor={(p) => p.id}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={
                  item.image ? styles.playlistCard : styles.playlistCardCompact
                }
                onPress={() => onOpenPlaylist(item.id)}
              >
                {item.image ? (
                  <>
                    <View style={styles.cardArt} />
                    <Text
                      style={styles.cardTitle}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {item.name}
                    </Text>
                    <Text style={styles.cardMeta}>
                      {item.trackIds.length} tracks
                    </Text>
                  </>
                ) : (
                  <View style={styles.cardTitleWrap}>
                    <Text style={styles.cardTitleCompact} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <Text style={styles.cardMeta}>
                      {item.trackIds.length} tracks
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            )}
            style={{ marginBottom: 12 }}
          />

          <Text style={styles.sectionTitle}>Top Choices for You</Text>
          <FlatList
            data={library}
            numColumns={2}
            keyExtractor={(t) => t.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.albumCard}
                onPress={() => onTapTrack(item.id)}
              >
                <Image source={{ uri: item.image }} style={styles.albumArt} />
                <Text numberOfLines={1} style={styles.albumTitle}>
                  {item.title}
                </Text>
                <Text numberOfLines={1} style={styles.albumArtist}>
                  {item.artist}
                </Text>
                <TouchableOpacity
                  style={{ position: "absolute", right: 8, top: 8, padding: 6 }}
                  onPress={() => onOpenAddToPlaylist(item.id)}
                >
                  <Text style={{ fontSize: 16, color: "#6b5463" }}>⋯</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            )}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", paddingHorizontal: 12, paddingBottom: 140 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  greeting: { fontSize: 22, fontWeight: "800", color: "#4a314d" },
  headerActions: { flexDirection: "row" },
  search: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#f0e6f6",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
    color: "#4a314d",
  },
  playlistCard: {
    width: 150,
    height: 150,
    backgroundColor: "#f3e8ff",
    borderRadius: 8,
    padding: 12,
    marginRight: 12,
    justifyContent: "flex-end",
    overflow: "hidden",
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  playlistCardCompact: {
    width: 120,
    minHeight: 80,
    backgroundColor: "#f3e8ff",
    borderRadius: 8,
    padding: 10,
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  cardArt: {
    position: "absolute",
    right: 8,
    top: 8,
    width: 56,
    height: 56,
    borderRadius: 6,
    backgroundColor: "#fff",
  },
  cardTitle: {
    fontWeight: "700",
    color: "#4a314d",
    fontSize: 14,
    marginBottom: 4,
  },
  cardTitleWrap: { alignItems: "center", justifyContent: "center" },
  cardTitleCompact: {
    fontWeight: "700",
    color: "#4a314d",
    fontSize: 14,
    textAlign: "center",
  },
  cardMeta: { color: "#6b5463", fontSize: 11 },
  albumCard: {
    flex: 1,
    margin: 6,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 8,
    alignItems: "center",
    overflow: "hidden",
  },
  albumArt: { width: "100%", height: 100, borderRadius: 6, marginBottom: 6 },
  albumTitle: { fontWeight: "700", color: "#4a314d" },
  albumArtist: { color: "#6b5463", fontSize: 12 },
  iconBtn: { backgroundColor: "#fff", padding: 8, borderRadius: 8 },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0e6f6",
  },
  resultArt: { width: 56, height: 56, borderRadius: 6 },
});
