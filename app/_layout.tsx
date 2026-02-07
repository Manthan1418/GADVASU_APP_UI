import { Stack } from 'expo-router';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import '../styles/global.css';

export default function RootLayout() {
    return (
        <KeyboardProvider>
            <Stack>
                <Stack.Screen name="index" options={{ headerShown: false }} />
            </Stack>
        </KeyboardProvider>
    );
}
