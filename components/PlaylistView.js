import React from "react";
import {
  Modal,
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function PlaylistView({
  visible,
  onClose,
  playlistId,
  userPlaylists,
  library = [],
  onPlayTrack,
  onMove,
  onRemove,
}) {
  const p = userPlaylists.find((u) => u.id === playlistId);
  const trackIds = p?.trackIds || [];

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalCard, { width: 360 }]}>
          <Text style={styles.modalTitle}>{p ? p.name : "Playlist"}</Text>
          <FlatList
            data={trackIds}
            keyExtractor={(id) => id}
            style={{ maxHeight: 300, width: "100%" }}
            renderItem={({ item: trackId }) => {
              const t = library.find((x) => x.id === trackId) || {
                title: "Unknown",
                artist: "",
              };
              return (
                <View style={styles.row}>
                  <Image
                    source={t.image ? { uri: t.image } : null}
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 6,
                      marginRight: 8,
                    }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: "700" }}>{t.title}</Text>
                    <Text style={{ color: "#6b5463" }}>{t.artist}</Text>
                  </View>

                  <TouchableOpacity
                    style={[styles.modalBtn, { marginRight: 6, width: 36 }]}
                    onPress={() => onPlayTrack && onPlayTrack(trackId)}
                  >
                    <Ionicons name="play" size={18} color="#4a314d" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalBtn, { marginRight: 6, width: 36 }]}
                    onPress={() => onMove && onMove(playlistId, trackId, "up")}
                  >
                    <Text style={styles.modalBtnText}>↑</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalBtn, { marginRight: 6, width: 36 }]}
                    onPress={() =>
                      onMove && onMove(playlistId, trackId, "down")
                    }
                  >
                    <Text style={styles.modalBtnText}>↓</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalBtn, { width: 64 }]}
                    onPress={() => onRemove && onRemove(playlistId, trackId)}
                  >
                    <Text style={[styles.modalBtnText, { color: "#c44" }]}>
                      Remove
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            }}
          />

          <View style={{ flexDirection: "row", width: "100%", marginTop: 8 }}>
            <TouchableOpacity
              style={[styles.modalBtn, { flex: 1, marginRight: 6 }]}
              onPress={() => {
                if (!p || p.trackIds.length === 0)
                  return Alert.alert("Empty", "This playlist is empty.");
                const firstId = p.trackIds[0];
                if (onPlayTrack) onPlayTrack(firstId);
              }}
            >
              <Text style={styles.modalBtnText}>Play First</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalBtn, { flex: 1, marginLeft: 6 }]}
              onPress={() => onClose && onClose()}
            >
              <Text style={[styles.modalBtnText, styles.modalCancelText]}>
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCard: {
    width: 260,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
    color: "#4a314d",
  },
  modalBtn: {
    width: "100%",
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#f3e8ff",
    marginTop: 8,
    alignItems: "center",
  },
  modalBtnText: { color: "#4a314d", fontWeight: "700" },
  modalCancelText: { color: "#9a7f96" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    width: "100%",
  },
});
