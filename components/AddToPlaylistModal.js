import React from "react";
import {
  Modal,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";

export default function AddToPlaylistModal({
  visible,
  onClose,
  userPlaylists,
  trackId,
  onAdd,
  onCreatePlaylist,
}) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalCard, { width: 340 }]}>
          <Text style={styles.modalTitle}>Add to Playlist</Text>
          {userPlaylists.length === 0 ? (
            <View style={{ width: "100%" }}>
              <Text style={{ color: "#6b5463", marginBottom: 8 }}>
                No playlists yet. Create one to add tracks.
              </Text>
              <View style={{ flexDirection: "row" }}>
                <TouchableOpacity
                  style={[styles.modalBtn, { flex: 1, marginRight: 6 }]}
                  onPress={() => {
                    onCreatePlaylist && onCreatePlaylist();
                    onClose && onClose();
                  }}
                >
                  <Text style={styles.modalBtnText}>Create Playlist</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalBtn, { flex: 1, marginLeft: 6 }]}
                  onPress={() => onClose && onClose()}
                >
                  <Text style={[styles.modalBtnText, styles.modalCancelText]}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <FlatList
              data={userPlaylists}
              keyExtractor={(p) => p.id}
              style={{ maxHeight: 260, width: "100%" }}
              renderItem={({ item }) => (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 8,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: "700" }}>{item.name}</Text>
                    <Text style={{ color: "#6b5463" }}>
                      {item.trackIds.length} tracks
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.modalBtn, { width: 120 }]}
                    onPress={() => {
                      if (!trackId)
                        return Alert.alert(
                          "Select track",
                          "No track selected."
                        );
                      if (item.trackIds.includes(trackId)) {
                        Alert.alert(
                          "Already added",
                          `Track is already in ${item.name}`
                        );
                        onClose && onClose();
                        return;
                      }
                      onAdd && onAdd(item.id, trackId);
                      onClose && onClose();
                    }}
                  >
                    <Text style={styles.modalBtnText}>Add Here</Text>
                  </TouchableOpacity>
                </View>
              )}
            />
          )}

          {/* Always allow creating a new playlist */}
          <TouchableOpacity
            style={[styles.modalBtn, { width: "100%", marginTop: 12 }]}
            onPress={() => {
              onCreatePlaylist && onCreatePlaylist();
              onClose && onClose();
            }}
          >
            <Text style={styles.modalBtnText}>New Playlist</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modalBtn, { width: "100%", marginTop: 12 }]}
            onPress={() => onClose && onClose()}
          >
            <Text style={styles.modalBtnText}>Close</Text>
          </TouchableOpacity>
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
});
