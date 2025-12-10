Cute Cozy Music Player (Expo)

This is a small Expo React Native app that demonstrates a pastel, cute music player with:

- Rotating circular album art while music plays
- Play / Pause / Next / Previous controls with glowing buttons
- Animated gradient progress bar
- "Now Playing" area with song title and artist
- Mini horizontal playlist to select tracks
- Smooth animations using the Animated API
- Playback handled by expo-av (Audio)

Run (Windows cmd.exe)

1. If you don't have Expo CLI installed (optional):

   npm install -g expo-cli

2. Install dependencies required by this project (run in the project folder):

   cd "c:\Users\ravin\OneDrive\Desktop\MusicPlayer"
   expo install expo-av expo-linear-gradient @expo/vector-icons @react-native-async-storage/async-storage
   expo install expo-haptics

3. Start the project:

   expo start

Notes and assumptions

- This project uses remote image and audio URLs (SoundHelix example MP3s and Unsplash images). You can replace the URIs in `App.js` with your local assets in `assets/` if you prefer.
- The app uses the built-in Animated API for smooth rotation and progress animations to avoid extra native configuration.
- If you want to use react-native-reanimated instead, I can refactor it.

Next steps and enhancements

- Scrubbing (seek) by tapping/dragging on the progress bar is implemented in `App.js` (PanResponder).
- Playback persistence (last track + position) is implemented using `@react-native-async-storage/async-storage`.
- Quick skip controls: ±15s skip buttons are available next to the main play control.
- Long-press a playlist item to choose to play from Start / 0:30 / 1:00.
- Draggable scrubber knob: a visible draggable knob lets you scrub to any position and shows a preview timestamp while dragging.
- Keyboard shortcuts (web): Space = play/pause, ArrowLeft/ArrowRight = -/+15s.
- Haptic feedback: light haptics trigger on scrubbing and skip actions (requires a device that supports haptics).
- Add nicer custom fonts and typography.
- Persist playback state across multiple devices or add cloud sync.

Enjoy the tiny magical music companion! 🐻💫
