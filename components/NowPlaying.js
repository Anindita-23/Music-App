import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ASSET_MAP } from "../assetsMap";
import Slider from "@react-native-community/slider";

export default function NowPlaying({
  track = {},
  onClose = () => {},
  onTogglePlay = () => {},
  onNext = () => {},
  onPrev = () => {},
  isPlaying = false,
  onToggleLike = () => {},
  isLiked = false,
  positionMillis = 0,
  durationMillis = 1,
  onSeekStart = () => {},
  onSeekChange = () => {},
  onSeekComplete = () => {},
  onSeekBy = () => {},
  previewTime = null,
  isSeeking = false,
  onOpenAddToPlaylist = () => {},
}) {
  const imageSource = (() => {
    if (!track) return null;
    if (
      track.image &&
      typeof track.image === "string" &&
      track.image.startsWith("asset:")
    ) {
      const name = track.image.replace("asset:", "");
      return ASSET_MAP[name] || null;
    }
    if (track.image && typeof track.image === "string")
      return { uri: track.image };
    if (track.image && typeof track.image === "object") return track.image;
    return null;
  })();

  function fmt(ms) {
    const total = Math.floor((ms || 0) / 1000);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  return (
    <View style={styles.overlay} pointerEvents={"box-none"}>
      <View style={styles.backdrop} pointerEvents={"none"} />
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
            <Ionicons name="chevron-down" size={28} color="#4a314d" />
          </TouchableOpacity>
          <View style={{ flexDirection: "row" }}>
            <TouchableOpacity
              onPress={() => onToggleLike(track.id)}
              style={styles.headerBtn}
            >
              <Ionicons
                name={isLiked ? "heart" : "heart-outline"}
                size={24}
                color={isLiked ? "#ff6b6b" : "#4a314d"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onOpenAddToPlaylist(track.id)}
              style={styles.headerBtn}
            >
              <Ionicons name="ellipsis-vertical" size={22} color="#4a314d" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.artWrap}>
          {imageSource ? (
            <Image source={imageSource} style={styles.art} />
          ) : (
            <View style={styles.artPlaceholder} />
          )}
        </View>

        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>
            {track.title}
          </Text>
          <Text style={styles.artist} numberOfLines={1}>
            {track.artist}
          </Text>
        </View>

        <View style={styles.progressRow}>
          <Text style={styles.time}>{fmt(positionMillis)}</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={1}
            value={durationMillis > 0 ? positionMillis / durationMillis : 0}
            minimumTrackTintColor="#f7e6f0"
            maximumTrackTintColor="#ffffff66"
            thumbTintColor="#fff"
            step={0.005}
            onValueChange={(frac) => {
              const ms = Math.floor((frac || 0) * (durationMillis || 1));
              onSeekChange(ms);
            }}
            onSlidingStart={() => onSeekStart()}
            onSlidingComplete={(frac) => {
              const ms = Math.floor((frac || 0) * (durationMillis || 1));
              onSeekComplete(ms);
            }}
          />
          <Text style={styles.time}>{fmt(durationMillis)}</Text>
        </View>

        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={styles.smallBtn}
            onPress={() => onSeekBy(-15000)}
          >
            <Text style={styles.smallBtnText}>-15s</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.ctrlBtn} onPress={onPrev}>
            <Ionicons name="play-skip-back" size={22} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.playBtn, isPlaying ? styles.playBtnPlaying : {}]}
            onPress={onTogglePlay}
          >
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={28}
              color="#fff"
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.ctrlBtn} onPress={onNext}>
            <Ionicons name="play-skip-forward" size={22} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.smallBtn}
            onPress={() => onSeekBy(15000)}
          >
            <Text style={styles.smallBtnText}>+15s</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  card: {
    width: "94%",
    maxWidth: 740,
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
  headerRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    marginBottom: 6,
  },
  headerBtn: { padding: 8 },
  artWrap: {
    width: "86%",
    aspectRatio: 1,
    marginTop: 8,
    borderRadius: 12,
    overflow: "hidden",
  },
  art: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  artPlaceholder: {
    flex: 1,
    backgroundColor: "#f7f3f7",
    alignItems: "center",
    justifyContent: "center",
  },
  artist: { color: "#6b5463", fontSize: 13, marginTop: 6 },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "92%",
    marginTop: 18,
  },
  time: { width: 44, color: "#d1c9de", fontSize: 12, textAlign: "center" },
  slider: { flex: 1, height: 40 },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    width: "92%",
    alignSelf: "center",
    justifyContent: "space-evenly",
  },
  ctrlBtn: { padding: 8, marginHorizontal: 4 },
  playBtn: {
    backgroundColor: "#f3e8ff",
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 6,
  },
  playBtnPlaying: { backgroundColor: "#ffdfe6" },
  smallBtn: {
    backgroundColor: "#f3e8ff",
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 2,
  },
  smallBtnText: { color: "#4a314d", fontWeight: "700", fontSize: 12 },
});
