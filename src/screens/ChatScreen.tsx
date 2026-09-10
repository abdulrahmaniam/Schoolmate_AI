import React, {useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {Page, ScreenHeader} from '../components/ui';
import {useApp} from '../context/AppContext';
import {beginListening, endListening, speakAnswer, subscribeToSpeech} from '../services/speech';
import {ChatMessage} from '../types';
import {colors, radius, spacing} from '../theme';

const suggestions = [
  'What time does school start?',
  'Who is the principal?',
  'What is the school uniform?',
  'What are the school rules?',
  'Tell me about our achievements.',
  'What subjects are offered?',
  'When does assembly start?',
];

export function ChatScreen({onBack}: {onBack: () => void}) {
  const {currentConversation, ask, settings, startConversation, clearCurrentConversation} = useApp();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState('');
  const listRef = useRef<FlatList<ChatMessage>>(null);

  useEffect(
    () =>
      subscribeToSpeech({
        onResult: (transcript, isFinal) => {
          setInput(transcript);
          if (isFinal) {
            setListening(false);
          }
        },
        onEnd: () => setListening(false),
        onError: message => {
          setListening(false);
          setNotice(message);
        },
      }),
    [],
  );

  const submit = async (suggested?: string) => {
    const question = (suggested ?? input).trim();
    if (!question || sending) {
      return;
    }
    setInput('');
    setNotice('');
    setSending(true);
    const result = await ask(question);
    setSending(false);
    if (settings.voiceResponses && result.answer) {
      speakAnswer(result.answer, settings.speechSpeed).catch(error =>
        setNotice(error.message),
      );
    }
  };

  const toggleMicrophone = async () => {
    setNotice('');
    try {
      if (listening) {
        await endListening();
        setListening(false);
      } else {
        await beginListening();
        setListening(true);
      }
    } catch (error) {
      setListening(false);
      setNotice(error instanceof Error ? error.message : 'Voice input is unavailable.');
    }
  };

  const isEmpty = currentConversation.messages.length === 0;
  return (
    <Page scroll={false} contentStyle={styles.page}>
      <ScreenHeader
        title="SchoolMate AI"
        subtitle="Official school assistant"
        onBack={onBack}
        action={
          <Pressable onPress={startConversation} style={styles.newButton}>
            <Text style={styles.newButtonText}>New</Text>
          </Pressable>
        }
      />
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
        keyboardVerticalOffset={12}>
        <FlatList
          ref={listRef}
          data={currentConversation.messages}
          keyExtractor={item => item.id}
          renderItem={({item}) => (
            <MessageBubble
              message={item}
              onSpeak={() =>
                speakAnswer(item.text, settings.speechSpeed).catch(error =>
                  setNotice(error.message),
                )
              }
            />
          )}
          contentContainerStyle={[styles.messages, isEmpty && styles.messagesEmpty]}
          ListEmptyComponent={<Welcome />}
          ListFooterComponent={sending ? <TypingBubble /> : undefined}
          onContentSizeChange={() => listRef.current?.scrollToEnd({animated: true})}
          showsVerticalScrollIndicator={false}
        />
        <View>
          <FlatList
            horizontal
            data={suggestions}
            keyExtractor={item => item}
            renderItem={({item}) => (
              <Pressable onPress={() => submit(item)} style={styles.suggestion}>
                <Text style={styles.suggestionText}>{item}</Text>
              </Pressable>
            )}
            contentContainerStyle={styles.suggestions}
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          />
          <View style={styles.composer}>
            <Pressable
              accessibilityLabel={listening ? 'Stop listening' : 'Ask by voice'}
              onPress={toggleMicrophone}
              style={[styles.micButton, listening && styles.micButtonActive]}>
              <Text style={[styles.micText, listening && styles.micTextActive]}>{listening ? '■' : '●'}</Text>
            </Pressable>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={listening ? 'Listening…' : 'Ask about your school…'}
              placeholderTextColor="#83909D"
              multiline
              maxLength={500}
              style={styles.input}
            />
            <Pressable
              accessibilityLabel="Send question"
              disabled={!input.trim() || sending}
              onPress={() => submit()}
              style={[styles.sendButton, (!input.trim() || sending) && styles.sendDisabled]}>
              <Text style={styles.sendText}>↑</Text>
            </Pressable>
          </View>
          {currentConversation.messages.length ? (
            <Pressable onPress={clearCurrentConversation} style={styles.clearButton}>
              <Text style={styles.clearText}>Clear conversation</Text>
            </Pressable>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Page>
  );
}

function Welcome() {
  return (
    <View style={styles.welcome}>
      <View style={styles.aiMark}><Text style={styles.aiMarkText}>AI</Text></View>
      <Text style={styles.welcomeTitle}>How can I help?</Text>
      <Text style={styles.welcomeBody}>Ask about school timings, teachers, rules, admissions or other published school information.</Text>
    </View>
  );
}

function MessageBubble({message, onSpeak}: {message: ChatMessage; onSpeak: () => void}) {
  const assistant = message.role === 'assistant';
  return (
    <View style={[styles.messageRow, !assistant && styles.messageRowUser]}>
      {assistant ? <View style={styles.messageAvatar}><Text style={styles.messageAvatarText}>S</Text></View> : null}
      <View style={[styles.bubble, assistant ? styles.bubbleAssistant : styles.bubbleUser]}>
        <Text style={[styles.bubbleText, !assistant && styles.bubbleTextUser]}>{message.text}</Text>
        {assistant ? (
          <View style={styles.messageMeta}>
            <Text style={styles.source}>{message.source === 'local' ? 'School knowledge' : message.source === 'ai' ? 'AI-assisted' : 'Assistant notice'}</Text>
            <Pressable onPress={onSpeak} hitSlop={8}><Text style={styles.speak}>▶ Listen</Text></Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function TypingBubble() {
  return <View style={styles.messageRow}><View style={styles.messageAvatar}><Text style={styles.messageAvatarText}>S</Text></View><View style={[styles.bubble, styles.bubbleAssistant, styles.typing]}><ActivityIndicator size="small" color={colors.primary} /><Text style={styles.typingText}>SchoolMate is thinking…</Text></View></View>;
}

const styles = StyleSheet.create({
  page: {paddingBottom: 8, gap: 8},
  flex: {flex: 1},
  newButton: {paddingHorizontal: 13, paddingVertical: 9, borderRadius: radius.pill, backgroundColor: colors.primarySoft},
  newButtonText: {color: colors.primaryDark, fontSize: 13, fontWeight: '800'},
  notice: {fontSize: 12, lineHeight: 17, color: colors.danger, backgroundColor: '#FFF0F0', borderRadius: 9, padding: 9},
  messages: {paddingVertical: spacing.md, gap: 14},
  messagesEmpty: {flexGrow: 1, justifyContent: 'center'},
  welcome: {alignItems: 'center', paddingHorizontal: 30, paddingBottom: 22},
  aiMark: {width: 68, height: 68, borderRadius: 24, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center'},
  aiMarkText: {fontSize: 19, fontWeight: '900', color: colors.surface},
  welcomeTitle: {fontSize: 23, fontWeight: '900', color: colors.text, marginTop: 17},
  welcomeBody: {fontSize: 14, lineHeight: 21, color: colors.muted, textAlign: 'center', marginTop: 7},
  messageRow: {flexDirection: 'row', alignItems: 'flex-start', gap: 8, maxWidth: '92%'},
  messageRowUser: {alignSelf: 'flex-end'},
  messageAvatar: {width: 30, height: 30, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center'},
  messageAvatarText: {fontSize: 12, fontWeight: '900', color: colors.surface},
  bubble: {borderRadius: 17, paddingHorizontal: 14, paddingVertical: 11, maxWidth: '89%'},
  bubbleAssistant: {backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderTopLeftRadius: 5},
  bubbleUser: {backgroundColor: colors.primary, borderTopRightRadius: 5},
  bubbleText: {fontSize: 15, lineHeight: 21, color: colors.text},
  bubbleTextUser: {color: colors.surface},
  messageMeta: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 18, marginTop: 9},
  source: {fontSize: 10, color: colors.muted, textTransform: 'uppercase', fontWeight: '700', letterSpacing: 0.5},
  speak: {fontSize: 11, color: colors.primary, fontWeight: '800'},
  typing: {flexDirection: 'row', alignItems: 'center', gap: 8},
  typingText: {fontSize: 13, color: colors.muted},
  suggestions: {gap: 8, paddingVertical: 9},
  suggestion: {backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 9, borderRadius: radius.pill},
  suggestionText: {fontSize: 12, color: colors.primaryDark, fontWeight: '700'},
  composer: {flexDirection: 'row', alignItems: 'flex-end', gap: 8, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 7},
  input: {flex: 1, minHeight: 42, maxHeight: 104, color: colors.text, fontSize: 15, lineHeight: 20, paddingHorizontal: 5, paddingVertical: 10},
  micButton: {width: 42, height: 42, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  micButtonActive: {backgroundColor: '#FDE7E7'},
  micText: {fontSize: 15, color: colors.primary},
  micTextActive: {fontSize: 12, color: colors.danger},
  sendButton: {width: 42, height: 42, borderRadius: 14, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center'},
  sendDisabled: {opacity: 0.35},
  sendText: {fontSize: 22, lineHeight: 24, color: colors.surface, fontWeight: '900'},
  clearButton: {alignSelf: 'center', padding: 9},
  clearText: {fontSize: 11, color: colors.muted, fontWeight: '700'},
});
