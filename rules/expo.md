# Platform: Expo and React Native

## Fonts in Expo

- Load the chosen set's files with `expo-font` under the names in `fonts.geist.native` or `fonts.katagami.native` from `bedrock/tokens`.

## B5. Expo / React Native UI

- Use Bedrock's resolved colours from `bedrock/tokens`: `themes[colorScheme]` with `useColorScheme()`. Spacing comes from `space`, radius from `radius`, and type styles from `type`. Don't write raw values.
- ui-sdk and the CSS files don't apply in React Native. Motion and gestures follow `animate-expo` and `gestures` (A7).
