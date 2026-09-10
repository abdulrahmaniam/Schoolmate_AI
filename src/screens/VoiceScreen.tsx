import React, {useEffect, useRef, useState} from 'react';
import {Animated, Pressable, StyleSheet, Text, View} from 'react-native';

import {Button, Card, Page, ScreenHeader} from '../components/ui';
import {useApp} from '../context/AppContext';
import {beginListening, endListening, speakAnswer, subscribeToSpeech} from '../services/speech';
import {colors, radius} from '../theme';

export function VoiceScreen({onBack}: {onBack: () => void}) {
  const {ask, settings} = useApp();
  const [listening, setListening] = useState(false);
  const [working, setWorking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [answer, setAnswer] = useState('');
  const [notice, setNotice] = useState('');
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {toValue: 1, duration: 850, useNativeDriver: true}),
        Animated.timing(pulse, {toValue: 0, duration: 850, useNativeDriver: true}),
      ]),
    );
    if (listening) {
      animation.start();
    } else {
      animation.stop();
      pulse.setValue(0);
    }
    return () => animation.stop();
  }, [listening, pulse]);

  useEffect(
    () =>
      subscribeToSpeech({
        onResult: (value, isFinal) => {
          setTranscript(value);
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

  const toggle = async () => {
    setNotice('');
    setAnswer('');
    try {
      if (listening) {
        await endListening();
        setListening(false);
      } else {
        setTranscript('');
        await beginListening();
        setListening(true);
      }
    } catch (error) {
      setListening(false);
      setNotice(error instanceof Error ? error.message : 'Voice input is unavailable.');
    }
  };

  const send = async () => {
    if (!transcript.trim() || working) {
      return;
    }
    setWorking(true);
    const result = await ask(transcript);
    setAnswer(result.answer);
    setWorking(false);
    if (settings.voiceResponses) {
      speakAnswer(result.answer, settings.speechSpeed).catch(error => setNotice(error.message));
    }
  };

  const scale = pulse.interpolate({inputRange: [0, 1], outputRange: [1, 1.28]});
  const opacity = pulse.interpolate({inputRange: [0, 1], outputRange: [0.35, 0]});

  return (
    <Page>
      <ScreenHeader title="Voice assistant" subtitle="Ask naturally, just like at reception" onBack={onBack} />
      <View style={styles.voiceArea}>
        <View style={styles.micWrap}>
          <Animated.View style={[styles.pulse, {opacity, transform: [{scale}]}]} />
          <Pressable onPress={toggle} style={[styles.mic, listening && styles.micActive]}>
            <Text style={styles.micIcon}>{listening ? '■' : '●'}</Text>
          </Pressable>
        </View>
        <Text style={styles.state}>{listening ? 'Listening…' : working ? 'Finding the answer…' : 'Tap to speak'}</Text>
        <Text style={styles.hint}>{listening ? 'Speak clearly, then pause.' : 'Try “What time does school start?”'}</Text>
      </View>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      {transcript ? <Card><Text style={styles.label}>I heard</Text><Text style={styles.question}>{transcript}</Text>{!answer ? <Button label="Ask SchoolMate" onPress={send} loading={working} /> : null}</Card> : null}
      {answer ? <Card style={styles.answerCard}><Text style={styles.label}>SchoolMate AI</Text><Text style={styles.answer}>{answer}</Text><Button label="Play answer" variant="secondary" onPress={() => speakAnswer(answer, settings.speechSpeed).catch(error => setNotice(error.message))} /></Card> : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  voiceArea: {alignItems: 'center', paddingVertical: 36},
  micWrap: {width: 154, height: 154, alignItems: 'center', justifyContent: 'center'},
  pulse: {position: 'absolute', width: 124, height: 124, borderRadius: 62, backgroundColor: colors.primary},
  mic: {width: 112, height: 112, borderRadius: 56, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 8, borderColor: '#DDECF5'},
  micActive: {backgroundColor: colors.danger, borderColor: '#F8DEDE'},
  micIcon: {fontSize: 26, color: colors.surface},
  state: {fontSize: 23, fontWeight: '900', color: colors.text, marginTop: 20},
  hint: {fontSize: 14, color: colors.muted, marginTop: 8, textAlign: 'center'},
  notice: {backgroundColor: '#FFF0F0', color: colors.danger, borderRadius: radius.sm, padding: 11, fontSize: 13},
  label: {fontSize: 11, color: colors.primary, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8},
  question: {fontSize: 18, lineHeight: 25, color: colors.text, fontWeight: '700', marginBottom: 16},
  answerCard: {borderColor: '#C9DDE9'},
  answer: {fontSize: 16, lineHeight: 24, color: colors.text, marginBottom: 16},
});
