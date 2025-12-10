import React, { useEffect, useRef, useState } from "react";
import { StatusBar } from "expo-status-bar";
import {
  Animated,
  Easing,
  FlatList,
  Image,
  PanResponder,
  Alert,
  Modal,
  TextInput,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { Audio } from "expo-av";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import PlaylistView from "./components/PlaylistView";
import AddToPlaylistModal from "./components/AddToPlaylistModal";
import { ASSET_AUDIOS, ASSET_IMAGES, ASSET_MAP } from "./assetsMap";
import {
  onAuthStateChanged as firebaseOnAuthStateChanged,
  signIn as firebaseSignIn,
  register as firebaseRegister,
  signOut as firebaseSignOut,
} from "./firebaseConfig";
import ForgotPassword from "./components/ForgotPassword";
import HomeScreen from "./components/HomeScreen";
import NowPlaying from "./components/NowPlaying";
import Profile from "./components/Profile";

// Default pastel playlist with remote resources (so no assets needed)
const DEFAULT_PLAYLIST = [
  {
    id: "1",
    title: "Warm Cup of Stars",
    artist: "Luna Tea",
    image:
      "https://images.unsplash.com/photo-1505685296765-3a2736de412f?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=4a2c9f8d6b8b7b2f9c3f6c6c7f5d9e40",
    uri: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    id: "2",
    title: "Minty Morning",
    artist: "Poppy Fields",
    image:
      "https://images.unsplash.com/photo-1512427691650-2f3c0a0390f3?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=11a2f65f2b8d5b64d6f9b3b6b1d5a111",
    uri: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: "3",
    title: "Sugar Cloud",
    artist: "Nimbus",
    image:
      "https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=2b2f8b2b5b0b2c6d9f6e4f3a6b5c2d1",
    uri: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  },
  {
    id: "4",
    title: "City Neon",
    artist: "Synth Harbor",
    image:
      "https://images.unsplash.com/photo-1499346030926-9a72daac6c63?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=2f3b4a5c6d7e8f9a0b1c2d3e4f5a6b7",
    uri: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
  },
  {
    id: "5",
    title: "Desert Bloom",
    artist: "Sahara Strings",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2",
    uri: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
  },
  {
    id: "6",
    title: "Lakefront Jazz",
    artist: "Blue Matinee",
    image:
      "https://images.unsplash.com/photo-1485579149621-3123dd979885?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6",
    uri: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
  },
  {
    id: "7",
    title: "Indie Drive",
    artist: "Paper Planes",
    image:
      "https://images.unsplash.com/photo-1507537297725-24a1c029d3ca?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8",
    uri: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
  },
  {
    id: "8",
    title: "Folk Lantern",
    artist: "Meadowfolk",
    image:
      "https://images.unsplash.com/photo-1470770903676-69b98201ea1c?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=9f8e7d6c5b4a3c2d1e0f1234567890ab",
    uri: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
  },
  {
    id: "9",
    title: "Electronic Tide",
    artist: "Neon Shore",
    image:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=abcdef1234567890abcdef1234567890",
    uri: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
  },
  {
    id: "10",
    title: "Acoustic Dawn",
    artist: "Willow & Co.",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=123456abcdef7890abcdef1234567890",
    uri: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
  },
  {
    id: "11",
    title: "Late Night Blues",
    artist: "Harper Lane",
    image:
      "https://images.unsplash.com/photo-1506152983158-8f2bd5f9cd3d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=0f1e2d3c4b5a69788796a5b4c3d2e1f0",
    uri: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3",
  },
];

// Static assets are loaded from `assetsMap.js` so components can reuse them.

export default function App() {
  // dimensions for responsive layout
  const { width } = useWindowDimensions();

  // playback and UI state
  const [sound, setSound] = useState(null); // expo-av Sound object
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [positionMillis, setPositionMillis] = useState(0);
  const [durationMillis, setDurationMillis] = useState(1);
  const [isSeeking, setIsSeeking] = useState(false);

  // layout of progress track (for scrubbing)
  const [trackLayout, setTrackLayout] = useState({ width: 1 });

  // animated track width for knob positioning
  const trackWidthAnim = useRef(new Animated.Value(1)).current;

  // persistence keys
  const STORAGE_KEY = "MAGIC_MUSIC_PLAYER_STATE_v1";
  const PLAYLIST_KEY = "MAGIC_MUSIC_PLAYER_LIST_v1";
  const LIKES_KEY = "MAGIC_MUSIC_PLAYER_LIKES_v1";
  const PLAYLISTS_KEY = "MAGIC_MUSIC_PLAYER_PLAYLISTS_v1";
  const PROFILE_KEY = "MAGIC_MUSIC_PLAYER_PROFILE_v1";
  const LIKED_PLAYLIST_ID = "LIKED_SONGS_v1";
  // dynamic playlist state (persisted). Start with default list.
  const [playlist, setPlaylist] = useState(DEFAULT_PLAYLIST);

  // likes: stored as a Set of track ids (persisted as array)
  const [likes, setLikes] = useState(new Set());

  // user-created playlists: { id, name, trackIds: [] }
  const [userPlaylists, setUserPlaylists] = useState([]);
  const [profile, setProfile] = useState({});
  const [activeTab, setActiveTab] = useState("home");

  // library modal state
  const [libraryVisible, setLibraryVisible] = useState(false);
  const [createPlaylistVisible, setCreatePlaylistVisible] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [addToPlaylistVisible, setAddToPlaylistVisible] = useState(false);
  const [trackToAddId, setTrackToAddId] = useState(null);
  const [playlistViewVisible, setPlaylistViewVisible] = useState(false);
  const [currentPlaylistViewId, setCurrentPlaylistViewId] = useState(null);
  const [nowPlayingVisible, setNowPlayingVisible] = useState(false);

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newArtist, setNewArtist] = useState("");
  const [newImage, setNewImage] = useState("");
  const [newUri, setNewUri] = useState("");
  const [testStatus, setTestStatus] = useState(null); // null | 'testing' | 'success' | 'error'
  const [testMessage, setTestMessage] = useState("");
  const tempSoundRef = useRef(null);
  const tempPreviewPausedMainRef = useRef(false);
  const [useAsset, setUseAsset] = useState(false); // choose between URL input or bundled asset
  const [selectedAudioAsset, setSelectedAudioAsset] = useState(ASSET_AUDIOS[0]);
  const [selectedImageAsset, setSelectedImageAsset] = useState(ASSET_IMAGES[0]);
  const savedPositionRef = useRef(0);
  const saveTimeoutRef = useRef(null);
  const wasPlayingRef = useRef(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerIndex, setPickerIndex] = useState(0);
  const [previewTime, setPreviewTime] = useState(null);
  // auth state
  const [user, setUser] = useState(null);
  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [forgotModalVisible, setForgotModalVisible] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customOffsetText, setCustomOffsetText] = useState("");
  const [customError, setCustomError] = useState("");

  // PanResponder for scrubbing/seeking on the progress bar
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: async (evt, gestureState) => {
        // read event properties synchronously because the synthetic event
        // is released after async/await; store locationX before awaiting
        const locX = evt?.nativeEvent?.locationX;
        setIsSeeking(true);
        setPreviewTime(null);
        // remember whether we were playing so we can resume
        if (soundRef.current) {
          try {
            const st = await soundRef.current.getStatusAsync();
            wasPlayingRef.current = !!st.isPlaying;
            if (st.isPlaying) await soundRef.current.pauseAsync();
          } catch (e) {}
        }
        // use the captured location
        handleSeekFromLocation(locX, true);
        try {
          await Haptics.selectionAsync();
        } catch (e) {}
      },
      onPanResponderMove: (evt, gestureState) => {
        handleSeekFromLocation(evt.nativeEvent.locationX, true);
      },
      onPanResponderRelease: async (evt, gestureState) => {
        // capture locationX synchronously to avoid using a released event
        const locX = evt?.nativeEvent?.locationX;
        handleSeekFromLocation(locX, false);
        setIsSeeking(false);
        setPreviewTime(null);
        // resume playback if it was playing before seek
        if (wasPlayingRef.current && soundRef.current) {
          try {
            const st = await soundRef.current.getStatusAsync();
            if (st.isLoaded) await soundRef.current.playAsync();
          } catch (e) {
            console.warn("Failed resuming after pan seek", e);
          }
        }
        try {
          await Haptics.selectionAsync();
        } catch (e) {}
      },
    })
  ).current;

  // Seek helper: locationX is relative to progress track
  async function handleSeekFromLocation(locationX, liveUpdate = false) {
    const w = trackLayout.width || 1;
    const clamped = Math.max(0, Math.min(locationX / w, 1));
    const target = Math.floor(clamped * (durationMillis || 1));
    // update UI immediately
    progressAnim.setValue(clamped);
    setPositionMillis(target);
    if (liveUpdate) setPreviewTime(target);
    // update actual player position
    if (soundRef.current) {
      try {
        await soundRef.current.setPositionAsync(target);
      } catch (e) {
        console.warn("setPositionAsync failed", e);
      }
    }
    // schedule a save
    scheduleSaveState();
  }

  // seek by relative milliseconds (positive or negative)
  async function seekBy(msOffset) {
    if (!soundRef.current) return;
    try {
      const status = await soundRef.current.getStatusAsync();
      if (!status.isLoaded) return;
      const target = Math.max(
        0,
        Math.min(
          (status.positionMillis || 0) + msOffset,
          status.durationMillis || 0
        )
      );
      await soundRef.current.setPositionAsync(target);
      setPositionMillis(target);
      try {
        await Haptics.selectionAsync();
      } catch (e) {}
      scheduleSaveState();
    } catch (e) {
      console.warn("Seek error", e);
    }
  }

  // Slider handlers (extracted so NowPlaying overlay can reuse them)
  function onSliderValueChange(val) {
    // show live preview while sliding
    setIsSeeking(true);
    setPreviewTime(Math.floor(val));
    try {
      progressAnim.setValue((val || 0) / (durationMillis || 1));
    } catch (e) {}
    setPositionMillis(Math.floor(val));
  }

  async function onSliderStart() {
    setIsSeeking(true);
    try {
      if (soundRef.current) {
        const st = await soundRef.current.getStatusAsync();
        wasPlayingRef.current = !!st.isPlaying;
        if (st.isPlaying) await soundRef.current.pauseAsync();
      }
    } catch (e) {}
  }

  async function onSliderComplete(val) {
    setIsSeeking(false);
    setPreviewTime(null);
    const target = Math.floor(val || 0);
    if (soundRef.current) {
      try {
        await soundRef.current.setPositionAsync(target);
      } catch (e) {
        console.warn("setPositionAsync failed on slider complete", e);
      }
      try {
        const st = await soundRef.current.getStatusAsync();
        if (wasPlayingRef.current && st.isLoaded) {
          await soundRef.current.playAsync();
        }
      } catch (e) {
        console.warn("Failed resuming after slider complete", e);
      }
    }
    scheduleSaveState();
  }

  // Open the start position picker for a playlist item
  function openPickerForIndex(index) {
    setPickerIndex(index);
    setPickerVisible(true);
  }

  // Validate audio URL (basic)
  function validateUrl(u) {
    if (!u || typeof u !== "string") return false;
    const trimmed = u.trim();
    // basic http(s) and common audio extensions
    return /^https?:\/\/.+\.(mp3|m4a|wav|aac|ogg)(\?.*)?$/i.test(trimmed);
  }

  // Test an audio URL by loading and playing briefly (uses a temporary Sound)
  async function testUrl(u) {
    const uri = (u || "").trim();
    if (!validateUrl(uri)) {
      setTestStatus("error");
      setTestMessage("Invalid or unsupported audio URL");
      return;
    }
    setTestStatus("testing");
    setTestMessage("Testing...");
    try {
      // unload previous temp sound if any
      if (tempSoundRef.current) {
        try {
          await tempSoundRef.current.unloadAsync();
        } catch (e) {}
        tempSoundRef.current = null;
      }
      // if the main player is currently playing, pause it so preview doesn't overlap
      try {
        if (soundRef.current) {
          const st = await soundRef.current.getStatusAsync();
          if (st?.isLoaded && st.isPlaying) {
            await soundRef.current.pauseAsync();
            tempPreviewPausedMainRef.current = true;
          }
        }
      } catch (e) {}

      const { sound: s } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true }
      );
      tempSoundRef.current = s;
      setTestStatus("success");
      setTestMessage("Playing — will stop shortly");
      // stop and unload after 2s
      setTimeout(async () => {
        try {
          if (tempSoundRef.current) {
            await tempSoundRef.current.stopAsync();
            await tempSoundRef.current.unloadAsync();
            tempSoundRef.current = null;
          }
          // if we paused the main player for the preview, try to resume it
          if (tempPreviewPausedMainRef.current && soundRef.current) {
            try {
              const st2 = await soundRef.current.getStatusAsync();
              if (st2?.isLoaded && !st2.isPlaying)
                await soundRef.current.playAsync();
            } catch (e) {}
            tempPreviewPausedMainRef.current = false;
          }
        } catch (e) {}
      }, 2000);
    } catch (err) {
      setTestStatus("error");
      setTestMessage("Failed to load/play URL");
      try {
        if (tempSoundRef.current) {
          await tempSoundRef.current.unloadAsync();
          tempSoundRef.current = null;
        }
      } catch (e) {}
    }
  }

  // resolve audio/source for a playlist item: either a remote uri string or a local require
  function resolveSourceForItem(item) {
    if (!item) return null;
    if (item.uri && typeof item.uri === "string") return { uri: item.uri };
    if (item.asset && ASSET_MAP[item.asset]) return ASSET_MAP[item.asset];
    return null;
  }

  // Handle picking a start offset (in seconds) and play that track from that offset
  async function pickAndPlay(offsetSeconds) {
    const pos = (offsetSeconds || 0) * 1000;
    setPickerVisible(false);
    try {
      setCurrentIndex(pickerIndex);
      await loadTrack(pickerIndex, pos);
      if (soundRef.current) {
        await soundRef.current.playAsync();
        try {
          await Haptics.selectionAsync();
        } catch (e) {}
      }
    } catch (e) {
      console.warn("Error playing from offset", e);
    }
  }

  // Animated values
  const rotation = useRef(new Animated.Value(0)).current; // for rotating album art
  const progressAnim = useRef(new Animated.Value(0)).current; // 0..1 for progress bar

  // Keep a stable ref to playback object so we can unload later
  const soundRef = useRef(null);
  // counter to avoid race conditions when loading multiple tracks quickly
  const loadCounterRef = useRef(0);

  // Load the initial track
  useEffect(() => {
    // On mount, try to restore last state (index + position)
    (async () => {
      // load persisted playlist first (if any)
      try {
        const rawList = await AsyncStorage.getItem(keyFor(PLAYLIST_KEY));
        if (rawList) {
          const parsedList = JSON.parse(rawList);
          if (Array.isArray(parsedList)) {
            // Merge persisted user list with any new default tracks that may have been added
            const existingIds = new Set(parsedList.map((p) => p.id));
            const merged = [...parsedList];
            for (const d of DEFAULT_PLAYLIST) {
              if (!existingIds.has(d.id)) merged.push(d);
            }
            // If parsedList was empty, fall back to full default
            const finalList = merged.length > 0 ? merged : DEFAULT_PLAYLIST;
            setPlaylist(finalList);
          }
        }
      } catch (e) {
        console.warn("Error restoring playlist", e);
      }

      // load likes and user playlists
      let _restoredLikes = null;
      let _restoredUserPlaylists = null;
      try {
        const rawLikes = await AsyncStorage.getItem(keyFor(LIKES_KEY));
        if (rawLikes) {
          const parsed = JSON.parse(rawLikes);
          if (Array.isArray(parsed)) {
            setLikes(new Set(parsed));
            _restoredLikes = parsed;
          }
        }
      } catch (e) {
        console.warn("Error restoring likes", e);
      }

      try {
        const rawUser = await AsyncStorage.getItem(keyFor(PLAYLISTS_KEY));
        if (rawUser) {
          const parsed = JSON.parse(rawUser);
          if (Array.isArray(parsed)) {
            setUserPlaylists(parsed);
            _restoredUserPlaylists = parsed;
          }
        }
      } catch (e) {
        console.warn("Error restoring user playlists", e);
      }

      // ensure the liked-songs playlist exists and is synced with restored likes
      try {
        ensureLikedPlaylist(_restoredLikes, _restoredUserPlaylists);
      } catch (e) {
        console.warn("Error ensuring liked playlist", e);
      }

      try {
        const raw = await AsyncStorage.getItem(keyFor(STORAGE_KEY));
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.index === "number") {
            setCurrentIndex(parsed.index);
            savedPositionRef.current = parsed.position || 0;
            // load the saved index track
            await loadTrack(parsed.index, parsed.position || 0);
            return;
          }
        }
      } catch (e) {
        console.warn("Error restoring playback state", e);
      }

      // default load if nothing to restore
      await loadTrack(currentIndex);
    })();

    // cleanup on unmount: persist immediately
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      // save final state
      (async () => {
        try {
          await AsyncStorage.setItem(
            keyFor(STORAGE_KEY),
            JSON.stringify({ index: currentIndex, position: positionMillis })
          );
        } catch (e) {}
        if (soundRef.current) {
          try {
            soundRef.current.unloadAsync();
          } catch {}
        }
      })();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Subscribe to Firebase auth state changes and load user-specific data when signed in
  useEffect(() => {
    const unsub = firebaseOnAuthStateChanged((u) => {
      setUser(u);
      // show auth modal when there's no signed-in user
      setAuthModalVisible(!u);
    });
    return () => unsub && unsub();
  }, []);

  // When the authenticated user changes, try to load their persisted data
  useEffect(() => {
    (async () => {
      try {
        const rawList = await AsyncStorage.getItem(keyFor(PLAYLIST_KEY));
        if (rawList) {
          const parsedList = JSON.parse(rawList);
          if (Array.isArray(parsedList)) {
            const existingIds = new Set(parsedList.map((p) => p.id));
            const merged = [...parsedList];
            for (const d of DEFAULT_PLAYLIST)
              if (!existingIds.has(d.id)) merged.push(d);
            setPlaylist(merged.length > 0 ? merged : DEFAULT_PLAYLIST);
          }
        }
      } catch (e) {
        console.warn("Error loading user playlist", e);
      }
      let _restoredLikes2 = null;
      let _restoredUserPlaylists2 = null;
      try {
        const rawLikes = await AsyncStorage.getItem(keyFor(LIKES_KEY));
        if (rawLikes) {
          const parsed = JSON.parse(rawLikes);
          if (Array.isArray(parsed)) {
            setLikes(new Set(parsed));
            _restoredLikes2 = parsed;
          }
        }
      } catch (e) {
        console.warn("Error loading user likes", e);
      }
      try {
        const rawUser = await AsyncStorage.getItem(keyFor(PLAYLISTS_KEY));
        if (rawUser) {
          const parsed = JSON.parse(rawUser);
          if (Array.isArray(parsed)) {
            setUserPlaylists(parsed);
            _restoredUserPlaylists2 = parsed;
          }
        }
      } catch (e) {
        console.warn("Error loading user playlists", e);
      }
      try {
        ensureLikedPlaylist(_restoredLikes2, _restoredUserPlaylists2);
      } catch (e) {
        console.warn("Error ensuring liked playlist for user", e);
      }
      try {
        const rawProfile = await AsyncStorage.getItem(keyFor(PROFILE_KEY));
        if (rawProfile) {
          const parsed = JSON.parse(rawProfile);
          setProfile(parsed || {});
        } else {
          setProfile({});
        }
      } catch (e) {
        console.warn("Error loading user profile", e);
      }
      try {
        const raw = await AsyncStorage.getItem(keyFor(STORAGE_KEY));
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.index === "number") {
            setCurrentIndex(parsed.index);
            savedPositionRef.current = parsed.position || 0;
            await loadTrack(parsed.index, parsed.position || 0);
            return;
          }
        }
      } catch (e) {
        console.warn("Error restoring playback state for user", e);
      }
    })();
  }, [user]);

  // save profile per-user
  async function saveProfile(next) {
    try {
      setProfile(next);
      await AsyncStorage.setItem(keyFor(PROFILE_KEY), JSON.stringify(next));
      // also persist to Firestore if user is signed in
      try {
        if (user && user.uid) {
          // lazy import to avoid bundler/runtime issues when firebase isn't configured
          const { setUserProfile } = await import("./firebaseConfig");
          try {
            await setUserProfile(user.uid, next);
          } catch (e) {
            console.warn("Failed saving profile to Firestore", e);
          }
        }
      } catch (e) {
        // ignore dynamic import errors
      }
    } catch (e) {
      console.warn("Failed saving profile", e);
    }
  }

  // When currentIndex changes (user selected next/prev), load the new track and animate transition
  useEffect(() => {
    // load the track at currentIndex (this will run after we call setCurrentIndex)
    loadTrack(currentIndex);
    // persist index change right away
    scheduleSaveState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  // Sync Animated progress when playback position updates
  useEffect(() => {
    const frac = durationMillis > 0 ? positionMillis / durationMillis : 0;
    Animated.timing(progressAnim, {
      toValue: frac,
      duration: 200,
      useNativeDriver: false,
      easing: Easing.out(Easing.quad),
    }).start();

    // persist periodically (debounced) so we don't spam storage
    scheduleSaveState();
  }, [positionMillis, durationMillis]);

  // Keyboard shortcuts (web): Space toggles play/pause, ArrowLeft/Right seek
  useEffect(() => {
    if (Platform.OS !== "web") return;
    function onKey(e) {
      // ignore when typing in inputs
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlayPause();
        try {
          Haptics.selectionAsync();
        } catch (err) {}
      } else if (e.code === "ArrowLeft") {
        seekBy(-15000);
        try {
          Haptics.selectionAsync();
        } catch (err) {}
      } else if (e.code === "ArrowRight") {
        seekBy(15000);
        try {
          Haptics.selectionAsync();
        } catch (err) {}
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // schedule a debounced save of current index + position
  function keyFor(base) {
    return `${base}_${user?.uid || "guest"}`;
  }

  function scheduleSaveState() {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await AsyncStorage.setItem(
          keyFor(STORAGE_KEY),
          JSON.stringify({ index: currentIndex, position: positionMillis })
        );
      } catch (e) {
        // ignore save errors
      }
    }, 1000);
  }

  // persist likes and playlists
  async function saveLikes(nextSet) {
    try {
      const arr = Array.from(nextSet || likes);
      await AsyncStorage.setItem(keyFor(LIKES_KEY), JSON.stringify(arr));
    } catch (e) {
      console.warn("Failed saving likes", e);
    }
  }

  async function saveUserPlaylists(next) {
    try {
      await AsyncStorage.setItem(keyFor(PLAYLISTS_KEY), JSON.stringify(next));
    } catch (e) {
      console.warn("Failed saving user playlists", e);
    }
  }

  // Ensure there is a dedicated 'Liked Songs' playlist and keep it synced with likes
  function arraysEqualUnordered(a = [], b = []) {
    if (a.length !== b.length) return false;
    const sa = [...a].sort();
    const sb = [...b].sort();
    for (let i = 0; i < sa.length; i++) if (sa[i] !== sb[i]) return false;
    return true;
  }

  function ensureLikedPlaylist(nextLikes = null, nextUserPls = null) {
    const likedIds = Array.from(nextLikes || likes);
    const pls = nextUserPls || userPlaylists;
    const idx = pls.findIndex((p) => p.id === LIKED_PLAYLIST_ID);
    if (idx === -1) {
      // create and prepend so it's visible in the UI
      const next = [
        { id: LIKED_PLAYLIST_ID, name: "Liked Songs", trackIds: likedIds },
        ...pls,
      ];
      setUserPlaylists(next);
      saveUserPlaylists(next);
    } else {
      const existing = pls[idx];
      if (!arraysEqualUnordered(existing.trackIds || [], likedIds)) {
        const next = pls.map((p) =>
          p.id === LIKED_PLAYLIST_ID ? { ...p, trackIds: likedIds } : p
        );
        setUserPlaylists(next);
        saveUserPlaylists(next);
      }
    }
  }

  function toggleLike(id) {
    const next = new Set(likes);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setLikes(next);
    saveLikes(next);
    // also reflect like/unlike in the special 'Liked Songs' playlist
    try {
      // make sure playlist exists and is synced
      ensureLikedPlaylist(next, userPlaylists);
    } catch (e) {
      console.warn("Failed syncing liked playlist", e);
    }
  }

  function isLiked(id) {
    return likes.has(id);
  }

  function addPlaylist(name) {
    const id = Date.now().toString();
    const next = [
      ...userPlaylists,
      {
        id,
        name: name || `Playlist ${userPlaylists.length + 1}`,
        trackIds: [],
      },
    ];
    setUserPlaylists(next);
    saveUserPlaylists(next);
    return id;
  }

  // Firebase auth helpers
  async function signInUser() {
    try {
      setAuthError("");
      await firebaseSignIn(authEmail, authPassword);
      // onAuthStateChanged will set user; clear and close modal
      setAuthModalVisible(false);
      setAuthEmail("");
      setAuthPassword("");
    } catch (e) {
      // show both code and message to help debug config issues
      setAuthError((e.code ? `${e.code}: ` : "") + (e.message || String(e)));
      console.warn("SignIn error", e);
    }
  }

  async function registerUser() {
    try {
      setAuthError("");
      await firebaseRegister(authEmail, authPassword);
      setAuthModalVisible(false);
      setAuthEmail("");
      setAuthPassword("");
    } catch (e) {
      setAuthError((e.code ? `${e.code}: ` : "") + (e.message || String(e)));
      console.warn("Register error", e);
    }
  }

  async function signOutUser() {
    try {
      await firebaseSignOut();
      setUser(null);
    } catch (e) {
      console.warn("Sign out failed", e);
    }
  }

  function addTrackToUserPlaylist(playlistId, trackId) {
    const next = userPlaylists.map((p) => {
      if (p.id !== playlistId) return p;
      if (p.trackIds.includes(trackId)) return p; // no duplicates
      return { ...p, trackIds: [...p.trackIds, trackId] };
    });
    setUserPlaylists(next);
    saveUserPlaylists(next);
    // If user added to the special 'Liked Songs' playlist, also mark it liked
    if (playlistId === LIKED_PLAYLIST_ID) {
      try {
        const nextLikes = new Set(likes);
        if (!nextLikes.has(trackId)) {
          nextLikes.add(trackId);
          setLikes(nextLikes);
          saveLikes(nextLikes);
        }
      } catch (e) {
        console.warn("Failed updating likes when adding to liked playlist", e);
      }
    }
  }

  function removeTrackFromUserPlaylist(playlistId, trackId) {
    const next = userPlaylists.map((p) => {
      if (p.id !== playlistId) return p;
      return { ...p, trackIds: p.trackIds.filter((t) => t !== trackId) };
    });
    setUserPlaylists(next);
    saveUserPlaylists(next);
    // If user removed a track from the special 'Liked Songs' playlist, also clear its like
    if (playlistId === LIKED_PLAYLIST_ID) {
      try {
        const nextLikes = new Set(likes);
        if (nextLikes.has(trackId)) {
          nextLikes.delete(trackId);
          setLikes(nextLikes);
          saveLikes(nextLikes);
        }
      } catch (e) {
        console.warn(
          "Failed updating likes when removing from liked playlist",
          e
        );
      }
    }
  }

  function deleteUserPlaylist(playlistId) {
    const next = userPlaylists.filter((p) => p.id !== playlistId);
    setUserPlaylists(next);
    saveUserPlaylists(next);
  }

  // Open a user playlist in the playlist view modal
  function openUserPlaylist(playlistId) {
    setCurrentPlaylistViewId(playlistId);
    setPlaylistViewVisible(true);
  }

  // Move a track up or down within a user playlist
  function moveTrackInUserPlaylist(playlistId, trackId, direction) {
    const next = userPlaylists.map((p) => {
      if (p.id !== playlistId) return p;
      const idx = p.trackIds.indexOf(trackId);
      if (idx === -1) return p;
      const copy = [...p.trackIds];
      if (direction === "up" && idx > 0) {
        [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
      } else if (direction === "down" && idx < copy.length - 1) {
        [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
      }
      return { ...p, trackIds: copy };
    });
    setUserPlaylists(next);
    saveUserPlaylists(next);
  }

  // Start or stop rotation depending on playing state
  useEffect(() => {
    if (isPlaying) {
      startRotation();
    } else {
      stopRotation();
    }
  }, [isPlaying]);

  // Function: load a track by index
  // loadTrack can accept an optional startPosition (ms) to seek immediately after load
  async function loadTrack(index, startPosition = 0) {
    try {
      // increment load counter to mark this load as current
      const myLoadId = ++loadCounterRef.current;
      // unload previous
      if (soundRef.current) {
        try {
          await soundRef.current.unloadAsync();
        } catch (e) {
          // ignore unload errors
        }
        soundRef.current = null;
        setSound(null);
        setIsPlaying(false);
      }

      // if a temp preview is playing, stop/unload it and clear any paused-main flag
      if (tempSoundRef.current) {
        try {
          await tempSoundRef.current.stopAsync();
          await tempSoundRef.current.unloadAsync();
        } catch (e) {}
        tempSoundRef.current = null;
        tempPreviewPausedMainRef.current = false;
      }

      const track = playlist[index];
      if (!track) {
        // nothing to load
        setDurationMillis(1);
        setPositionMillis(0);
        return;
      }
      // support asset-backed tracks stored as { asset: 'filename' }
      let sourceParam = null;
      if (track.asset && ASSET_MAP[track.asset]) {
        sourceParam = ASSET_MAP[track.asset];
      } else if (track.uri && typeof track.uri === "string") {
        sourceParam = { uri: track.uri };
      } else if (track.uri && typeof track.uri === "object") {
        // sometimes stored as require(...) already
        sourceParam = track.uri;
      }

      if (!sourceParam) {
        console.warn("No valid source for track", track);
        return;
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        sourceParam,
        { shouldPlay: false },
        onPlaybackStatusUpdate
      );

      // if another load started since we began, discard this created sound
      if (loadCounterRef.current !== myLoadId) {
        try {
          await newSound.unloadAsync();
        } catch (e) {}
        return;
      }

      soundRef.current = newSound;
      setSound(newSound);

      // set duration if available
      const status = await newSound.getStatusAsync();
      if (status?.durationMillis) {
        setDurationMillis(status.durationMillis);
      }

      // if we have a saved start position, seek to it (clamped)
      if (startPosition && startPosition > 0) {
        const pos = Math.max(
          0,
          Math.min(startPosition, status.durationMillis || startPosition)
        );
        try {
          await newSound.setPositionAsync(pos);
          setPositionMillis(pos);
        } catch (e) {}
      }

      // small animated transition: pulse the cover when track changes
      Animated.sequence([
        Animated.timing(rotation, {
          toValue: 0,
          duration: 50,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (err) {
      console.warn("Error loading track", err);
      try {
        Alert.alert("Load failed", (err && err.message) || String(err));
      } catch (a) {}
    }
  }

  // playback status callback
  function onPlaybackStatusUpdate(status) {
    if (!status) return;
    try {
      // temporary debug logging to diagnose playback issues
      // eslint-disable-next-line no-console
      console.log(
        "Playback status:",
        "isLoaded=",
        !!status.isLoaded,
        "pos=",
        status.positionMillis,
        "dur=",
        status.durationMillis,
        "isPlaying=",
        !!status.isPlaying,
        status.error ? `error=${status.error}` : ""
      );
    } catch (e) {}

    if (status.isLoaded) {
      setPositionMillis(status.positionMillis ?? 0);
      setDurationMillis(status.durationMillis ?? 1);
      setIsPlaying(status.isPlaying ?? false);
    } else {
      // handle unload or error
      if (status.error) console.error("Playback error:", status.error);
    }
  }

  // Play helpers: play by index or by track id
  async function playIndex(index) {
    if (index < 0 || index >= playlist.length) return;
    setCurrentIndex(index);
    try {
      await loadTrack(index);
      if (soundRef.current) await soundRef.current.playAsync();
    } catch (e) {
      console.warn("Error playing index", e);
      try {
        Alert.alert("Playback failed", (e && e.message) || String(e));
      } catch (a) {}
    }
  }

  async function playTrackById(trackId) {
    const idx = playlist.findIndex((x) => x.id === trackId);
    if (idx === -1) {
      Alert.alert("Not in library", "Track not found in library.");
      return;
    }
    await playIndex(idx);
  }

  // Play or pause the current sound
  async function togglePlayPause() {
    if (!soundRef.current) return;
    const status = await soundRef.current.getStatusAsync();
    if (!status.isLoaded) return;
    if (status.isPlaying) {
      await soundRef.current.pauseAsync();
    } else {
      await soundRef.current.playAsync();
    }
    try {
      await Haptics.selectionAsync();
    } catch (e) {}
  }

  // Go to next track (circular)
  function nextTrack() {
    // play a random track (not the current one when possible)
    if (!playlist || playlist.length === 0) return;
    if (playlist.length === 1) return playIndex(0);
    const cur = currentIndex;
    let idx = cur;
    // try up to 8 times to find a different index
    for (let attempts = 0; attempts < 8 && idx === cur; attempts++) {
      idx = Math.floor(Math.random() * playlist.length);
    }
    // fallback: if still same, pick next
    if (idx === cur) idx = (cur + 1) % playlist.length;
    playIndex(idx);
  }

  // Go to previous track
  function prevTrack() {
    // play a random track (not the current one when possible)
    if (!playlist || playlist.length === 0) return;
    if (playlist.length === 1) return playIndex(0);
    const cur = currentIndex;
    let idx = cur;
    for (let attempts = 0; attempts < 8 && idx === cur; attempts++) {
      idx = Math.floor(Math.random() * playlist.length);
    }
    if (idx === cur) idx = (cur - 1 + playlist.length) % playlist.length;
    playIndex(idx);
  }

  // Remove a track from the playlist by index
  async function removeTrack(idx) {
    if (idx < 0 || idx >= playlist.length) return;
    // confirm
    Alert.alert("Remove track", "Are you sure you want to remove this track?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          const next = playlist.slice(0, idx).concat(playlist.slice(idx + 1));
          setPlaylist(next);
          try {
            await AsyncStorage.setItem(
              keyFor(PLAYLIST_KEY),
              JSON.stringify(next)
            );
          } catch (e) {
            console.warn("Failed saving playlist", e);
          }
          // adjust currentIndex and playback
          if (next.length === 0) {
            // unload player
            try {
              if (soundRef.current) {
                await soundRef.current.unloadAsync();
                soundRef.current = null;
              }
            } catch (e) {}
            setCurrentIndex(0);
            setPositionMillis(0);
            setDurationMillis(1);
            setIsPlaying(false);
            return;
          }
          if (idx === currentIndex) {
            const newIndex = Math.min(idx, next.length - 1);
            setCurrentIndex(newIndex);
            try {
              await loadTrack(newIndex);
              // attempt to resume if it was playing
              if (isPlaying && soundRef.current)
                await soundRef.current.playAsync();
            } catch (e) {}
          } else if (idx < currentIndex) {
            setCurrentIndex((i) => i - 1);
          }
        },
      },
    ]);
  }

  // Animated rotation helpers
  let rotateLoopRef = useRef(null);

  function startRotation() {
    // continuous rotation loop
    rotation.setValue(0);
    rotateLoopRef.current = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 16000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    rotateLoopRef.current.start();
  }

  function stopRotation() {
    if (rotateLoopRef.current) rotateLoopRef.current.stop();
  }

  // derive rotation interpolation
  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  // progress bar width interpolation
  // progress bar width interpolation — use the measured track width so
  // the animated fill, knob and slider all line up exactly across platforms
  const progressWidth = Animated.multiply(progressAnim, trackWidthAnim);

  // knob sizing and translate calculation
  const KNOB_SIZE = 18;
  const knobTranslateX = Animated.multiply(
    progressAnim,
    Animated.subtract(trackWidthAnim, KNOB_SIZE)
  );

  // Simple minutes:seconds display
  function formatMillis(ms) {
    if (!ms || ms <= 0) return "0:00";
    const total = Math.floor(ms / 1000);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  // current track derived from playlist and currentIndex
  const current = playlist[currentIndex] || {
    title: "Unknown",
    artist: "",
    image: "",
  };
  // resolve display image (asset or remote)
  let displayImage = null;
  if (
    current.image &&
    typeof current.image === "string" &&
    current.image.startsWith("asset:")
  ) {
    const name = current.image.replace("asset:", "");
    displayImage = ASSET_MAP[name] || null;
  } else if (current.image && typeof current.image === "string") {
    displayImage = { uri: current.image };
  } else if (current.image && typeof current.image === "object") {
    displayImage = current.image;
  } else {
    displayImage = null;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      {/* Background gradient */}
      <LinearGradient
        colors={["#fce4ec", "#f3e8ff", "#e8fff6"]}
        style={styles.background}
      />

      <View style={styles.container}>
        {/* Main area: Home or Profile depending on activeTab */}
        {activeTab === "home" ? (
          <HomeScreen
            library={playlist}
            filteredLibrary={playlist.filter((p) => {
              const q = searchQuery.trim().toLowerCase();
              if (!q) return true;
              return (
                p.title.toLowerCase().includes(q) ||
                p.artist.toLowerCase().includes(q)
              );
            })}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            userPlaylists={userPlaylists}
            onOpenPlaylist={(id) => openUserPlaylist(id)}
            onTapTrack={(trackId) => {
              // clear search results then play the tapped track
              setSearchQuery("");
              playTrackById(trackId);
            }}
            onOpenAddToPlaylist={(trackId) => {
              setTrackToAddId(trackId);
              setAddToPlaylistVisible(true);
            }}
            user={user}
            onOpenAuth={() => setAuthModalVisible(true)}
          />
        ) : (
          <Profile
            profile={profile}
            onSave={saveProfile}
            userPlaylists={userPlaylists}
            onOpenPlaylist={(id) => openUserPlaylist(id)}
          />
        )}

        {/* NowPlaying overlay (absolute, sits above Home) */}
        {nowPlayingVisible && (
          <NowPlaying
            track={current}
            onClose={() => setNowPlayingVisible(false)}
            onTogglePlay={() => togglePlayPause()}
            onNext={() => nextTrack()}
            onPrev={() => prevTrack()}
            isPlaying={isPlaying}
            onToggleLike={(id) => toggleLike(id)}
            isLiked={isLiked(current.id)}
            positionMillis={positionMillis}
            durationMillis={durationMillis}
            onSeekStart={onSliderStart}
            onOpenAddToPlaylist={(trackId) => {
              setTrackToAddId(trackId);
              setAddToPlaylistVisible(true);
            }}
            onSeekChange={onSliderValueChange}
            onSeekComplete={onSliderComplete}
            onSeekBy={seekBy}
            previewTime={previewTime}
            isSeeking={isSeeking}
          />
        )}

        {/* Bottom navigation */}
        <View style={styles.bottomNav}>
          <TouchableOpacity
            style={styles.bottomNavItem}
            onPress={() => setActiveTab("home")}
          >
            <Ionicons
              name={activeTab === "home" ? "home" : "home-outline"}
              size={22}
              color={activeTab === "home" ? "#4a314d" : "#9a8a97"}
            />
            <Text
              style={
                activeTab === "home"
                  ? styles.bottomNavLabelActive
                  : styles.bottomNavLabel
              }
            >
              Home
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.bottomNavItem}
            onPress={() => setActiveTab("profile")}
          >
            <Ionicons
              name={activeTab === "profile" ? "person" : "person-outline"}
              size={22}
              color={activeTab === "profile" ? "#4a314d" : "#9a8a97"}
            />
            <Text
              style={
                activeTab === "profile"
                  ? styles.bottomNavLabelActive
                  : styles.bottomNavLabel
              }
            >
              Profile
            </Text>
          </TouchableOpacity>
        </View>

        {/* Mini player box (compact controls above bottom nav) */}
        {!nowPlayingVisible && (
          <View style={styles.miniPlayerWrap} pointerEvents="box-none">
            <TouchableOpacity
              activeOpacity={0.95}
              onPress={() => setNowPlayingVisible(true)}
              style={styles.miniPlayer}
            >
              <View style={styles.miniProgressRow}>
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={styles.miniTitle}>
                    {current.title}
                  </Text>
                  <Text numberOfLines={1} style={styles.miniArtist}>
                    {current.artist}
                  </Text>
                </View>
              </View>

              <View style={styles.miniButtonsRow}>
                <TouchableOpacity
                  style={[styles.miniIcon, styles.miniSmallBtn]}
                  onPress={() => seekBy(-15000)}
                >
                  <Text style={{ color: "#6b5463", fontWeight: "700" }}>
                    -15s
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.miniIcon} onPress={prevTrack}>
                  <Ionicons name="play-skip-back" size={20} color="#4a314d" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.miniPlayBtn,
                    isPlaying ? styles.playBtnPlaying : {},
                  ]}
                  onPress={togglePlayPause}
                >
                  <Ionicons
                    name={isPlaying ? "pause" : "play"}
                    size={20}
                    color="#fff"
                  />
                </TouchableOpacity>

                <TouchableOpacity style={styles.miniIcon} onPress={nextTrack}>
                  <Ionicons
                    name="play-skip-forward"
                    size={20}
                    color="#4a314d"
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.miniIcon, styles.miniSmallBtn]}
                  onPress={() => seekBy(15000)}
                >
                  <Text style={{ color: "#6b5463", fontWeight: "700" }}>
                    +15s
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </View>
        )}
        {/* Picker modal for starting a track at a specific offset */}
        <Modal visible={pickerVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Start where?</Text>
              <TouchableOpacity
                style={styles.modalBtn}
                onPress={() => pickAndPlay(0)}
              >
                <Text style={styles.modalBtnText}>From Start</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalBtn}
                onPress={() => pickAndPlay(30)}
              >
                <Text style={styles.modalBtnText}>From 0:30</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalBtn}
                onPress={() => pickAndPlay(60)}
              >
                <Text style={styles.modalBtnText}>From 1:00</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancel]}
                onPress={() => setPickerVisible(false)}
              >
                <Text style={[styles.modalBtnText, styles.modalCancelText]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  {
                    backgroundColor: "#fff",
                    borderWidth: 1,
                    borderColor: "#f3e8ff",
                  },
                ]}
                onPress={() => setShowCustomInput((s) => !s)}
              >
                <Text style={[styles.modalBtnText, { color: "#6b5463" }]}>
                  Custom...
                </Text>
              </TouchableOpacity>

              {showCustomInput && (
                <View style={{ width: "100%", marginTop: 8 }}>
                  <TextInput
                    style={styles.customInput}
                    placeholder="mm:ss or seconds (e.g. 90)"
                    value={customOffsetText}
                    onChangeText={(t) => {
                      setCustomOffsetText(t);
                      setCustomError("");
                    }}
                    keyboardType="default"
                  />
                  {customError ? (
                    <Text style={styles.customError}>{customError}</Text>
                  ) : null}
                  <View
                    style={{
                      flexDirection: "row",
                      width: "100%",
                      marginTop: 8,
                      justifyContent: "space-between",
                    }}
                  >
                    <TouchableOpacity
                      style={[styles.modalBtn, { flex: 1, marginRight: 6 }]}
                      onPress={() => {
                        // parse value and apply
                        const txt = customOffsetText.trim();
                        let secs = null;
                        if (txt.includes(":")) {
                          const parts = txt
                            .split(":")
                            .map((p) => parseInt(p, 10));
                          if (
                            parts.length === 2 &&
                            !isNaN(parts[0]) &&
                            !isNaN(parts[1])
                          )
                            secs = parts[0] * 60 + parts[1];
                        } else if (
                          txt.length > 0 &&
                          !isNaN(parseInt(txt, 10))
                        ) {
                          secs = parseInt(txt, 10);
                        }
                        if (secs === null) {
                          setCustomError("Invalid time format");
                          return;
                        }
                        pickAndPlay(secs);
                      }}
                    >
                      <Text style={styles.modalBtnText}>Apply</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.modalBtn,
                        styles.modalCancel,
                        { flex: 1, marginLeft: 6 },
                      ]}
                      onPress={() => {
                        setShowCustomInput(false);
                        setCustomOffsetText("");
                      }}
                    >
                      <Text
                        style={[styles.modalBtnText, styles.modalCancelText]}
                      >
                        Close
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          </View>
        </Modal>
        <AddToPlaylistModal
          visible={addToPlaylistVisible}
          onClose={() => {
            setAddToPlaylistVisible(false);
            setTrackToAddId(null);
          }}
          userPlaylists={userPlaylists}
          trackId={trackToAddId}
          onAdd={(playlistId, trackId) => {
            addTrackToUserPlaylist(playlistId, trackId);
            Alert.alert(
              "Added",
              `Added to ${
                userPlaylists.find((p) => p.id === playlistId)?.name || ""
              }`
            );
          }}
          onCreatePlaylist={() => {
            setCreatePlaylistVisible(true);
            setAddToPlaylistVisible(false);
          }}
        />
        {/* Auth modal for sign in / register */}
        <Modal
          visible={authModalVisible}
          transparent={false}
          animationType="slide"
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "#f3e8ff",
            }}
          >
            <View style={[styles.modalCard, { width: 340 }]}>
              <Text style={styles.modalTitle}>Sign In or Register</Text>
              <TextInput
                style={[styles.customInput, { width: "100%", marginTop: 8 }]}
                placeholder="Email"
                value={authEmail}
                onChangeText={setAuthEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <TextInput
                style={[styles.customInput, { width: "100%", marginTop: 8 }]}
                placeholder="Password"
                value={authPassword}
                onChangeText={setAuthPassword}
                secureTextEntry
              />
              <TouchableOpacity
                onPress={() => setForgotModalVisible(true)}
                style={{ marginTop: 8, alignSelf: "flex-end" }}
              >
                <Text style={{ color: "#6b5463", fontWeight: "700" }}>
                  Forgot password?
                </Text>
              </TouchableOpacity>
              {authError ? (
                <Text style={{ color: "#b00020", marginTop: 8 }}>
                  {authError}
                </Text>
              ) : null}
              {user ? (
                <View style={{ flexDirection: "row", marginTop: 12 }}>
                  <TouchableOpacity
                    style={[styles.modalBtn, { flex: 1 }]}
                    onPress={() => {
                      signOutUser();
                      setAuthModalVisible(false);
                    }}
                  >
                    <Text style={styles.modalBtnText}>Sign Out</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={{ flexDirection: "row", marginTop: 12 }}>
                  <TouchableOpacity
                    style={[styles.modalBtn, { flex: 1, marginRight: 6 }]}
                    onPress={() => signInUser()}
                    disabled={!authEmail || !authPassword}
                  >
                    <Text style={styles.modalBtnText}>Sign In</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalBtn, { flex: 1, marginLeft: 6 }]}
                    onPress={() => registerUser()}
                    disabled={!authEmail || !authPassword}
                  >
                    <Text style={styles.modalBtnText}>Register</Text>
                  </TouchableOpacity>
                </View>
              )}
              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  styles.modalCancel,
                  { width: "100%", marginTop: 12 },
                ]}
                onPress={() => setAuthModalVisible(false)}
              >
                <Text style={[styles.modalBtnText, styles.modalCancelText]}>
                  Close
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        <ForgotPassword
          visible={forgotModalVisible}
          onClose={() => setForgotModalVisible(false)}
          defaultEmail={authEmail}
        />
        {/* Create Playlist modal: ask for name, create, and optionally add the selected track */}
        <Modal visible={createPlaylistVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, { width: 320 }]}>
              <Text style={styles.modalTitle}>Create Playlist</Text>
              <TextInput
                style={[styles.customInput, { width: "100%", marginTop: 8 }]}
                placeholder="Playlist name"
                value={newPlaylistName}
                onChangeText={setNewPlaylistName}
              />
              <View style={{ flexDirection: "row", marginTop: 12 }}>
                <TouchableOpacity
                  style={[styles.modalBtn, { flex: 1, marginRight: 6 }]}
                  onPress={() => {
                    const name = (newPlaylistName || "").trim();
                    if (!name) {
                      Alert.alert(
                        "Name required",
                        "Please enter a playlist name."
                      );
                      return;
                    }
                    const id = addPlaylist(name);
                    // if a track was selected to add, add it now
                    if (trackToAddId) addTrackToUserPlaylist(id, trackToAddId);
                    setCreatePlaylistVisible(false);
                    setNewPlaylistName("");
                    setTrackToAddId(null);
                    Alert.alert("Created", `Playlist "${name}" created.`);
                  }}
                >
                  <Text style={styles.modalBtnText}>Create</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modalBtn,
                    styles.modalCancel,
                    { flex: 1, marginLeft: 6 },
                  ]}
                  onPress={() => {
                    setCreatePlaylistVisible(false);
                    setNewPlaylistName("");
                  }}
                >
                  <Text style={[styles.modalBtnText, styles.modalCancelText]}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        <PlaylistView
          visible={playlistViewVisible}
          onClose={() => {
            setPlaylistViewVisible(false);
            setCurrentPlaylistViewId(null);
          }}
          playlistId={currentPlaylistViewId}
          userPlaylists={userPlaylists}
          library={playlist}
          onPlayTrack={(trackId) => playTrackById(trackId)}
          onMove={moveTrackInUserPlaylist}
          onRemove={removeTrackFromUserPlaylist}
        />

        {/* Library modal: search, liked, playlists */}
        <Modal visible={libraryVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, { width: 340 }]}>
              <Text style={styles.modalTitle}>Library</Text>
              <TextInput
                style={[styles.customInput, { width: "100%" }]}
                placeholder="Search songs or artists"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <View
                style={{ flexDirection: "row", marginTop: 8, width: "100%" }}
              >
                <TouchableOpacity
                  style={[styles.modalBtn, { flex: 1, marginRight: 6 }]}
                  onPress={() => setSearchQuery("")}
                >
                  <Text style={styles.modalBtnText}>Clear</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalBtn, { flex: 1, marginLeft: 6 }]}
                  onPress={() => setCreatePlaylistVisible(true)}
                >
                  <Text style={styles.modalBtnText}>New Playlist</Text>
                </TouchableOpacity>
              </View>

              <Text
                style={[styles.modalTitle, { fontSize: 14, marginTop: 12 }]}
              >
                All Tracks
              </Text>
              <FlatList
                data={playlist.filter((p) => {
                  const q = searchQuery.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    p.title.toLowerCase().includes(q) ||
                    p.artist.toLowerCase().includes(q)
                  );
                })}
                keyExtractor={(t) => t.id}
                style={{ maxHeight: 220, width: "100%" }}
                renderItem={({ item }) => (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      paddingVertical: 6,
                    }}
                  >
                    <Image
                      source={{ uri: item.image }}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 6,
                        marginRight: 8,
                      }}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: "700" }}>{item.title}</Text>
                      <Text style={{ color: "#6b5463" }}>{item.artist}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.modalBtn}
                      onPress={() => {
                        // open add-to-playlist chooser instead of auto-adding
                        setTrackToAddId(item.id);
                        setAddToPlaylistVisible(true);
                      }}
                    >
                      <Text style={styles.modalBtnText}>Add</Text>
                    </TouchableOpacity>
                  </View>
                )}
              />

              <Text
                style={[styles.modalTitle, { fontSize: 14, marginTop: 12 }]}
              >
                Playlists
              </Text>
              <FlatList
                data={userPlaylists}
                keyExtractor={(p) => p.id}
                style={{ maxHeight: 160, width: "100%" }}
                renderItem={({ item }) => (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      paddingVertical: 6,
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: "700" }}>{item.name}</Text>
                      <Text style={{ color: "#6b5463" }}>
                        {item.trackIds.length} tracks
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.modalBtn, { marginRight: 6 }]}
                      onPress={() => openUserPlaylist(item.id)}
                    >
                      <Text style={styles.modalBtnText}>Open</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modalBtn, styles.modalCancel]}
                      onPress={() => deleteUserPlaylist(item.id)}
                    >
                      <Text
                        style={[styles.modalBtnText, styles.modalCancelText]}
                      >
                        Delete
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              />

              <TouchableOpacity
                style={[styles.modalBtn, { width: "100%", marginTop: 12 }]}
                onPress={() => setLibraryVisible(false)}
              >
                <Text style={styles.modalBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        {/* Add-song modal */}
        <Modal visible={addModalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Add a song</Text>
              <TextInput
                style={[styles.customInput, { marginTop: 8 }]}
                placeholder="Title"
                value={newTitle}
                onChangeText={setNewTitle}
              />
              <TextInput
                style={[styles.customInput, { marginTop: 8 }]}
                placeholder="Artist"
                value={newArtist}
                onChangeText={setNewArtist}
              />
              <TextInput
                style={[styles.customInput, { marginTop: 8 }]}
                placeholder="Image URL"
                value={newImage}
                onChangeText={setNewImage}
              />
              {!useAsset ? (
                <>
                  <TextInput
                    style={[styles.customInput, { marginTop: 8 }]}
                    placeholder="Audio URL (mp3)"
                    value={newUri}
                    onChangeText={setNewUri}
                  />
                  <View style={{ flexDirection: "row", marginTop: 8 }}>
                    <TouchableOpacity
                      style={[styles.modalBtn, { flex: 1, marginRight: 6 }]}
                      onPress={() => testUrl(newUri)}
                    >
                      <Text style={styles.modalBtnText}>
                        {testStatus === "testing" ? "Testing..." : "Test URL"}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modalBtn, { flex: 1, marginLeft: 6 }]}
                      onPress={() => setUseAsset(true)}
                    >
                      <Text style={styles.modalBtnText}>Use Asset</Text>
                    </TouchableOpacity>
                  </View>
                  {testMessage ? (
                    <Text style={{ marginTop: 8 }}>{testMessage}</Text>
                  ) : null}
                </>
              ) : (
                <>
                  <Text style={{ marginTop: 8, marginBottom: 6 }}>
                    Choose audio asset
                  </Text>
                  <View style={{ flexDirection: "row" }}>
                    {ASSET_AUDIOS.map((a) => (
                      <TouchableOpacity
                        key={a}
                        style={[
                          styles.addThumbInner,
                          { marginRight: 8 },
                          selectedAudioAsset === a
                            ? { borderWidth: 2, borderColor: "#7ee6c7" }
                            : {},
                        ]}
                        onPress={() => setSelectedAudioAsset(a)}
                      >
                        <Text style={{ color: "#6b5463" }}>{a}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Text style={{ marginTop: 8, marginBottom: 6 }}>
                    Choose cover image asset
                  </Text>
                  <View style={{ flexDirection: "row" }}>
                    {ASSET_IMAGES.map((img) => (
                      <TouchableOpacity
                        key={img}
                        onPress={() => setSelectedImageAsset(img)}
                        style={{ marginRight: 8, alignItems: "center" }}
                      >
                        <Image
                          source={ASSET_MAP[img]}
                          style={{
                            width: 56,
                            height: 56,
                            borderRadius: 8,
                            borderWidth: selectedImageAsset === img ? 2 : 0,
                            borderColor: "#7ee6c7",
                          }}
                        />
                        <Text style={{ fontSize: 10, color: "#6b5463" }}>
                          {img.replace(/\.(png|jpg|jpeg)$/i, "")}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <View style={{ flexDirection: "row", marginTop: 8 }}>
                    <TouchableOpacity
                      style={[styles.modalBtn, { flex: 1, marginRight: 6 }]}
                      onPress={() => setUseAsset(false)}
                    >
                      <Text style={styles.modalBtnText}>Use URL Instead</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modalBtn, { flex: 1, marginLeft: 6 }]}
                      onPress={() => {
                        // quick test play the selected asset
                        testUrl(
                          ASSET_MAP[selectedAudioAsset] &&
                            ASSET_MAP[selectedAudioAsset].uri
                            ? ASSET_MAP[selectedAudioAsset].uri
                            : ""
                        );
                      }}
                    >
                      <Text style={styles.modalBtnText}>Test Asset</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
              <View style={{ flexDirection: "row", marginTop: 12 }}>
                <TouchableOpacity
                  style={[styles.modalBtn, { flex: 1, marginRight: 6 }]}
                  onPress={async () => {
                    if (!newTitle.trim() || !newUri.trim()) return;
                    const item = {
                      id: Date.now().toString(),
                      title: newTitle.trim(),
                      artist: newArtist.trim(),
                      image: useAsset
                        ? `asset:${selectedImageAsset}`
                        : newImage.trim() || current.image,
                      uri: useAsset ? undefined : newUri.trim(),
                      asset: useAsset ? selectedAudioAsset : undefined,
                    };
                    const next = [...playlist, item];
                    setPlaylist(next);
                    try {
                      await AsyncStorage.setItem(
                        keyFor(PLAYLIST_KEY),
                        JSON.stringify(next)
                      );
                    } catch (e) {
                      console.warn("Failed saving playlist", e);
                    }
                    setAddModalVisible(false);
                    setNewTitle("");
                    setNewArtist("");
                    setNewImage("");
                    setNewUri("");
                    setCurrentIndex(next.length - 1);
                    try {
                      await loadTrack(next.length - 1);
                      // Do not auto-play the newly added track. User must tap to play.
                    } catch (e) {
                      console.warn("Error loading new track", e);
                    }
                  }}
                >
                  <Text style={styles.modalBtnText}>Add</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modalBtn,
                    styles.modalCancel,
                    { flex: 1, marginLeft: 6 },
                  ]}
                  onPress={() => setAddModalVisible(false)}
                >
                  <Text style={[styles.modalBtnText, styles.modalCancelText]}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

// Styles: pastel, rounded, glowing
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 12 },
  background: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1,
  },
  container: {
    flex: 1,
    alignItems: "center",
    paddingTop: Platform.OS === "android" ? 20 : 44,
    paddingBottom: 28,
  },
  nowPlaying: {
    alignItems: "center",
    marginBottom: 8,
  },
  small: {
    color: "#7f7a86",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#4a314d",
    marginTop: 6,
  },
  artist: {
    fontSize: 13,
    color: "#6d596a",
    marginTop: 2,
  },
  coverWrapper: {
    borderRadius: 999,
    padding: 8,
    backgroundColor: "rgba(255,255,255,0.6)",
    shadowColor: "#ffb6c1",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 18,
  },
  cover: {
    width: "100%",
    height: "100%",
    borderRadius: 999,
  },
  controls: {
    width: "100%",
    paddingHorizontal: 32,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },
  time: {
    width: 40,
    color: "#7b6a77",
    fontSize: 12,
  },
  progressTrack: {
    flex: 1,
    height: 10,
    backgroundColor: "rgba(255,255,255,0.5)",
    borderRadius: 6,
    overflow: "hidden",
    marginHorizontal: 10,
  },
  progressFill: {
    height: "100%",
    borderRadius: 6,
    overflow: "hidden",
  },
  fillGradient: {
    flex: 1,
  },
  buttonsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginBottom: 12,
  },
  iconBtn: {
    backgroundColor: "#f6c1d4",
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#ffb6c1",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 6,
  },
  playBtn: {
    backgroundColor: "#a7e9d7",
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#9ee5d0",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 10,
  },
  playBtnPlaying: {
    backgroundColor: "#ffb6c1",
  },
  playlist: {
    marginTop: 18,
    height: 110,
  },
  trackItem: {
    width: 86,
    marginHorizontal: 8,
    alignItems: "center",
  },
  trackThumb: {
    width: 72,
    height: 72,
    borderRadius: 12,
    marginBottom: 6,
  },
  trackTitle: {
    fontSize: 11,
    color: "#6b5463",
  },
  trackActive: {
    transform: [{ scale: 1.03 }],
  },
  smallBtn: {
    backgroundColor: "#f7e6f0",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#f0c6dc",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  smallBtnText: {
    color: "#6b5463",
    fontWeight: "700",
  },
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
  modalBtnText: {
    color: "#4a314d",
    fontWeight: "700",
  },
  modalCancel: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#f0e6f6",
  },
  modalCancelText: {
    color: "#9a7f96",
  },
  knob: {
    backgroundColor: "#fff",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.9)",
    shadowColor: "#aaa",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 6,
  },
  previewBubble: {
    position: "absolute",
    bottom: 26,
    width: 72,
    paddingVertical: 6,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
    transform: [{ translateX: -36 }],
  },
  previewText: {
    color: "#4a314d",
    fontWeight: "700",
    fontSize: 12,
  },
  slider: {
    position: "absolute",
    left: 0,
    right: 0,
    // bring the thumb closer to the progress bar so it visually centers
    top: -12,
    height: 40,
  },
  addThumb: {
    width: 86,
    marginHorizontal: 8,
    alignItems: "center",
  },
  addThumbInner: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#f0e6f6",
  },
  deleteBtn: {
    position: "absolute",
    right: -6,
    top: -6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#c44",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
  },
  addButton: {
    position: "absolute",
    right: 18,
    top: 60,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#7ee6c7",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7ee6c7",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 8,
  },
  miniPlayerWrap: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 68,
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "box-none",
  },
  miniPlayer: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  miniProgressRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  miniTitle: {
    fontWeight: "700",
    color: "#4a314d",
    fontSize: 14,
  },
  miniArtist: {
    color: "#6b5463",
    fontSize: 12,
    marginTop: 2,
  },
  miniTime: {
    width: 40,
    color: "#7b6a77",
    fontSize: 11,
  },
  miniTrack: {
    flex: 1,
    height: 8,
    backgroundColor: "rgba(0,0,0,0.06)",
    borderRadius: 6,
    overflow: "hidden",
    marginHorizontal: 8,
  },
  miniProgressFill: {
    height: "100%",
    backgroundColor: "#a1c4fd",
  },
  miniButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  miniIcon: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  miniPlayBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#4a314d",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 12,
  },
  miniSmallBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#f0e6f6",
  },
  bottomNav: {
    position: "absolute",
    bottom: 12,
    left: 20,
    right: 20,
    height: 56,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 6,
  },
  bottomNavItem: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  bottomNavLabel: {
    fontSize: 11,
    color: "#9a8a97",
    marginTop: 2,
  },
  bottomNavLabelActive: {
    fontSize: 11,
    color: "#4a314d",
    marginTop: 2,
    fontWeight: "700",
  },
  customInput: {
    width: "100%",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#f0e6f6",
    backgroundColor: "#fff",
  },
  customError: {
    color: "#c44",
    marginTop: 6,
    fontSize: 12,
  },
});
