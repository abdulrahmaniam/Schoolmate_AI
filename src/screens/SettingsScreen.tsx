import React, {useState} from 'react';
import {Pressable, StyleSheet, Switch, Text, View} from 'react-native';

import {Button, Card, Page, ScreenHeader} from '../components/ui';
import {useApp} from '../context/AppContext';
import {SpeechSpeed} from '../types';
import {colors, radius} from '../theme';

export function SettingsScreen({onBack, openSchool}: {onBack: () => void; openSchool: () => void}) {
  const {settings, updateSettings, clearAllHistory} = useApp();
  const [saved, setSaved] = useState(false);

  const updateVoice = async (voiceResponses: boolean) => {
    await updateSettings({...settings, voiceResponses});
    setSaved(true);
  };
  const updateSpeed = async (speechSpeed: SpeechSpeed) => {
    await updateSettings({...settings, speechSpeed});
    setSaved(true);
  };

  return (
    <Page>
      <ScreenHeader title="Settings" subtitle="Personalise SchoolMate AI" onBack={onBack} />
      {saved ? <Text style={styles.saved}>Settings saved on this device.</Text> : null}
      <Pressable onPress={openSchool}>
        <Card style={styles.link}><View><Text style={styles.title}>School information</Text><Text style={styles.description}>View official school details</Text></View><Text style={styles.arrow}>›</Text></Card>
      </Pressable>
      <Card>
        <View style={styles.switchRow}>
          <View style={styles.flex}><Text style={styles.title}>Voice responses</Text><Text style={styles.description}>Read assistant answers aloud</Text></View>
          <Switch value={settings.voiceResponses} onValueChange={updateVoice} trackColor={{false: '#CAD3DA', true: '#9BC4DA'}} thumbColor={settings.voiceResponses ? colors.primary : '#FFFFFF'} />
        </View>
        <View style={styles.divider} />
        <Text style={styles.title}>Speech speed</Text>
        <View style={styles.segmented}>
          {(['slow', 'normal', 'fast'] as SpeechSpeed[]).map(speed => <Pressable key={speed} onPress={() => updateSpeed(speed)} style={[styles.segment, settings.speechSpeed === speed && styles.segmentActive]}><Text style={[styles.segmentText, settings.speechSpeed === speed && styles.segmentTextActive]}>{speed[0].toUpperCase() + speed.slice(1)}</Text></Pressable>)}
        </View>
      </Card>
      <Button label="Clear chat history" variant="danger" onPress={clearAllHistory} />
      <Card style={styles.about}>
        <View style={styles.aboutMark}><Text style={styles.aboutMarkText}>S</Text></View>
        <Text style={styles.aboutTitle}>SchoolMate AI</Text>
        <Text style={styles.aboutText}>AI-powered digital school assistant</Text>
        <Text style={styles.version}>Version 1.0.0</Text>
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  saved: {fontSize: 12, color: colors.success, backgroundColor: '#EAF7F0', padding: 10, borderRadius: radius.sm},
  link: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  switchRow: {flexDirection: 'row', alignItems: 'center'},
  flex: {flex: 1},
  title: {fontSize: 15, fontWeight: '800', color: colors.text},
  description: {fontSize: 12, color: colors.muted, marginTop: 4},
  arrow: {fontSize: 27, color: colors.muted},
  divider: {height: 1, backgroundColor: colors.border, marginVertical: 17},
  segmented: {flexDirection: 'row', padding: 4, backgroundColor: colors.background, borderRadius: radius.sm, marginTop: 12},
  segment: {flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8},
  segmentActive: {backgroundColor: colors.surface},
  segmentText: {fontSize: 12, color: colors.muted, fontWeight: '700'},
  segmentTextActive: {color: colors.primaryDark, fontWeight: '900'},
  about: {alignItems: 'center', paddingVertical: 28},
  aboutMark: {width: 56, height: 56, borderRadius: 18, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center'},
  aboutMarkText: {fontSize: 22, color: colors.surface, fontWeight: '900'},
  aboutTitle: {fontSize: 19, fontWeight: '900', color: colors.text, marginTop: 13},
  aboutText: {fontSize: 13, color: colors.muted, marginTop: 5},
  version: {fontSize: 11, color: colors.muted, marginTop: 10},
});
