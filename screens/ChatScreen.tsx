import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    Image,
    StatusBar,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// --- Types ---
type Message = {
    id: string;
    text: string;
    sender: 'user' | 'bot';
    timestamp: number;
};

// --- Components ---

const MessageBubble = ({ message, isLast }: { message: Message; isLast: boolean }) => {
    const isUser = message.sender === 'user';

    // User Bubble - Gradient
    if (isUser) {
        return (
            <View style={[styles.bubbleContainer, styles.bubbleContainerUser, isLast && { marginBottom: 20 }]}>
                <LinearGradient
                    colors={['#5BCBF0', '#A78BFA']}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={[styles.bubble, styles.bubbleUser]}
                >
                    <ThemedText style={[styles.messageText, { color: '#FFFFFF' }]}>
                        {message.text}
                    </ThemedText>
                </LinearGradient>
            </View>
        );
    }

    // Bot Bubble - light purple
    return (
        <View style={[styles.bubbleContainer, styles.bubbleContainerBot, isLast && { marginBottom: 20 }]}>
            <View style={[styles.bubble, styles.bubbleBot]}>
                <ThemedText style={[styles.messageText, styles.textBot]}>
                    {message.text}
                </ThemedText>
            </View>
        </View>
    );
};

const ChatInput = ({ onSend }: { onSend: (text: string) => void }) => {
    const [text, setText] = useState('');
    const insets = useSafeAreaInsets();

    // Forced Light Theme for this template as requested
    const themeTextColor = '#000000';
    const themeBgColor = '#FFFFFF';

    const handleSend = () => {
        if (text.trim().length === 0) return;
        onSend(text);
        setText('');
    };

    return (
        <View style={[styles.inputWrapper, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <View style={[styles.inputContainer, { backgroundColor: themeBgColor }]}>
                <TextInput
                    style={[styles.input, { color: themeTextColor }]}
                    value={text}
                    onChangeText={setText}
                    placeholder="Say Hi"
                    placeholderTextColor="#999999"
                    multiline
                    blurOnSubmit={false}
                    maxLength={500}
                />
                <TouchableOpacity
                    onPress={handleSend}
                    style={styles.sendButton}
                    disabled={!text.trim()}>
                    <View style={styles.sendButtonGradient}>
                        <IconSymbol name="arrow.right" size={22} color="#FFFFFF" />
                    </View>
                </TouchableOpacity>
            </View>
        </View>
    );
};


import { KeyboardStickyView } from 'react-native-keyboard-controller';

// ... (imports remain the same, remove KeyboardAvoidingView from react-native-keyboard-controller if unused, or keep if needed elsewhere, but here we replace it)

import MaskedView from '@react-native-masked-view/masked-view';
import Animated, { scrollTo, useAnimatedRef, useAnimatedScrollHandler } from 'react-native-reanimated';

// ... other imports

export default function ChatScreen() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [hasStartedChat, setHasStartedChat] = useState(false);

    const flatListRef = useAnimatedRef<Animated.FlatList<Message>>();
    const maskListRef = useAnimatedRef<Animated.FlatList<Message>>();

    const insets = useSafeAreaInsets();

    const handleSend = (text: string) => {
        setHasStartedChat(true);
        const userMsg: Message = {
            id: Date.now().toString(),
            text: text.trim(),
            sender: 'user',
            timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, userMsg]);

        setTimeout(() => {
            const botMsg: Message = {
                id: (Date.now() + 1).toString(),
                text: `I received: "${text}"`,
                sender: 'bot',
                timestamp: Date.now(),
            };
            setMessages((prev) => [...prev, botMsg]);
        }, 1000);
    };

    // Auto-scroll logic
    useEffect(() => {
        const timeout = setTimeout(() => {
            // Reanimated refs might need .current or direct access depending on version, 
            // generally .current.scrollToEnd works if the underlying component supports it.
            // But secure way implies checking current.
            if (flatListRef.current) {
                flatListRef.current.scrollToEnd({ animated: true });
            }
            if (maskListRef.current) {
                maskListRef.current.scrollToEnd({ animated: true });
            }
        }, 100);
        return () => clearTimeout(timeout);
    }, [messages]);

    // Synced Scroll Handler
    const scrollHandler = useAnimatedScrollHandler((event) => {
        scrollTo(maskListRef, 0, event.contentOffset.y, false);
    });

    const renderMaskItem = ({ item, index }: { item: Message, index: number }) => {
        const isUser = item.sender === 'user';
        const isLast = index === messages.length - 1;

        // In mask: Both User and Bot bubbles are Black (Opaque) to show gradient
        return (
            <View style={[
                styles.bubbleContainer,
                isUser ? styles.bubbleContainerUser : styles.bubbleContainerBot,
                isLast && { marginBottom: 20 }
            ]}>
                <View style={[
                    styles.bubble,
                    isUser ? styles.bubbleUser : styles.bubbleBot,
                    { backgroundColor: 'black' }
                ]}>
                    <ThemedText style={[styles.messageText, { color: 'black' }]}>
                        {item.text}
                    </ThemedText>
                </View>
            </View>
        );
    };

    const renderContentItem = ({ item, index }: { item: Message, index: number }) => {
        const isUser = item.sender === 'user';
        const isLast = index === messages.length - 1;

        // Content: Both User and Bot bubbles are Transparent (revealing gradient) with White text
        return (
            <View style={[
                styles.bubbleContainer,
                isUser ? styles.bubbleContainerUser : styles.bubbleContainerBot,
                isLast && { marginBottom: 20 }
            ]}>
                <View style={[
                    styles.bubble,
                    isUser ? styles.bubbleUser : styles.bubbleBot,
                    { backgroundColor: 'transparent' }
                ]}>
                    <ThemedText style={[styles.messageText, { color: '#FFFFFF' }]}>
                        {item.text}
                    </ThemedText>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Header with gradient - Compact */}
            <LinearGradient
                colors={['#5BCBF0', '#A78BFA']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={[styles.header, { paddingTop: insets.top + 10, paddingBottom: 10, zIndex: 10 }]}
            >
                <View style={styles.headerContent}>
                    <ThemedText type="subtitle" style={styles.headerTitle}>Dairy SHRIA</ThemedText>
                </View>
            </LinearGradient>

            <View style={styles.contentContainer}>
                {!hasStartedChat ? (
                    <View style={styles.welcomeContainer}>
                        <Image
                            source={require('@/assets/images/mascot.png.png')}
                            style={styles.mascotImage}
                            resizeMode="contain"
                        />
                    </View>
                ) : (
                    <View style={{ flex: 1 }}>
                        <MaskedView
                            style={StyleSheet.absoluteFill}
                            maskElement={
                                <Animated.FlatList
                                    ref={maskListRef}
                                    data={messages}
                                    keyExtractor={(item) => item.id}
                                    renderItem={renderMaskItem}
                                    contentContainerStyle={[styles.listContent, { paddingBottom: 80 }]}
                                    showsVerticalScrollIndicator={false}
                                    scrollEnabled={false} // Driven by main list
                                />
                            }
                        >
                            <LinearGradient
                                colors={['#5BCBF0', '#A78BFA']}
                                style={{ flex: 1 }}
                            />
                        </MaskedView>

                        <Animated.FlatList
                            ref={flatListRef}
                            data={messages}
                            keyExtractor={(item) => item.id}
                            renderItem={renderContentItem}
                            contentContainerStyle={[styles.listContent, { paddingBottom: 80 }]}
                            showsVerticalScrollIndicator={false}
                            onScroll={scrollHandler}
                        />
                    </View>
                )}

                <KeyboardStickyView offset={{ closed: 0, opened: 0 }}>
                    <ChatInput onSend={handleSend} />
                </KeyboardStickyView>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    contentContainer: {
        flex: 1,
    },
    keyboardAvoidingView: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerContent: {
        width: '100%',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    listContainer: {
        flex: 1,
    },
    listContent: {
        padding: 16,
        paddingBottom: 20,
    },
    welcomeContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mascotImage: {
        width: 300,
        height: 300,
    },
    bubbleContainer: {
        marginBottom: 16,
        flexDirection: 'row',
        width: '100%',
    },
    bubbleContainerUser: {
        justifyContent: 'flex-end',
    },
    bubbleContainerBot: {
        justifyContent: 'flex-start',
    },
    bubble: {
        maxWidth: '80%',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 24,
    },
    bubbleUser: {
        borderBottomRightRadius: 4,
    },
    bubbleBot: {
        backgroundColor: '#D8C9FF',
        borderBottomLeftRadius: 4,
    },
    messageText: {
        fontSize: 16,
    },
    textUser: {
        color: '#333333',
        fontWeight: '500',
    },
    textBot: {
        color: '#333333',
    },
    inputWrapper: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 4,
        paddingLeft: 20,
        paddingRight: 4,
        borderRadius: 25,
        borderWidth: 1.5,
        borderColor: '#D0D0D0',
    },
    input: {
        flex: 1,
        minHeight: 40,
        maxHeight: 100,
        paddingTop: 8,
        paddingBottom: 8,
        fontSize: 16,
        color: '#333',
    },
    sendButton: {
        marginLeft: 8,
    },
    sendButtonGradient: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#4A5568',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
