import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";

export default function Profile({
  profile = {},
  onSave = () => {},
  userPlaylists = [],
  onOpenPlaylist = () => {},
}) {
  const [username, setUsername] = useState(profile.username || "");
  const [name, setName] = useState(profile.name || "");
  const [phone, setPhone] = useState(profile.phone || "");

  useEffect(() => {
    setUsername(profile.username || "");
    setName(profile.name || "");
    setPhone(profile.phone || "");
  }, [profile]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      <View style={styles.field}>
        <Text style={styles.label}>Username</Text>
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          placeholder="username"
        />
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>Full name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Your name"
        />
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>Mobile</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder="Mobile number"
          keyboardType="phone-pad"
        />
      </View>
      <TouchableOpacity
        style={styles.saveBtn}
        onPress={() => onSave({ username, name, phone })}
      >
        <Text style={styles.saveText}>Save Profile</Text>
      </TouchableOpacity>

      <Text style={[styles.title, { marginTop: 20 }]}>Your Playlists</Text>
      <FlatList
        data={userPlaylists}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.playlistRow}
            onPress={() => onOpenPlaylist(item.id)}
          >
            <Text style={styles.playlistName}>{item.name}</Text>
            <Text style={styles.playlistMeta}>
              {item.trackIds.length} tracks
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", paddingHorizontal: 20 },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#4a314d",
    marginBottom: 12,
  },
  field: { marginBottom: 10 },
  label: { color: "#6b5463", marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#f0e6f6",
  },
  saveBtn: {
    marginTop: 8,
    backgroundColor: "#f3e8ff",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  saveText: { color: "#4a314d", fontWeight: "700" },
  playlistRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f0e6f6",
  },
  playlistName: { fontWeight: "700", color: "#4a314d" },
  playlistMeta: { color: "#6b5463", fontSize: 12 },
});
