import React, {useCallback, useEffect, useState} from 'react';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';

import {useApp} from './context/AppContext';
import {AdminDashboardScreen, AdminEditorScreen, AdminLoginScreen, AdminPreviewScreen} from './screens/AdminScreens';
import {ChatScreen} from './screens/ChatScreen';
import {HistoryScreen} from './screens/HistoryScreen';
import {HomeScreen} from './screens/HomeScreen';
import {InformationScreen} from './screens/InformationScreens';
import {SettingsScreen} from './screens/SettingsScreen';
import {VoiceScreen} from './screens/VoiceScreen';
import {AppScreen, SectionKey} from './types';
import {colors} from './theme';

const informationScreens: AppScreen[] = [
  'about',
  'academic',
  'timetable',
  'teachers',
  'rules',
  'achievements',
  'contact',
];

export function SchoolMateApp() {
  const {loading, isAdmin} = useApp();
  const [stack, setStack] = useState<AppScreen[]>(['home']);
  const [editorSection, setEditorSection] = useState<SectionKey>('schoolInfo');
  const current = stack[stack.length - 1];

  const navigate = useCallback((screen: AppScreen) => {
    setStack(items => [...items, screen]);
  }, []);
  const replace = useCallback((screen: AppScreen) => {
    setStack(items => [...items.slice(0, -1), screen]);
  }, []);
  const goBack = useCallback(() => {
    setStack(items => (items.length > 1 ? items.slice(0, -1) : items));
  }, []);
  const openEditor = useCallback((section: SectionKey) => {
    setEditorSection(section);
    navigate('adminEditor');
  }, [navigate]);
  const openChatFromHistory = useCallback(() => replace('chat'), [replace]);
  const openAdmin = useCallback(() => replace('adminDashboard'), [replace]);

  useEffect(() => {
    if (!loading && !isAdmin && ['adminDashboard', 'adminEditor', 'adminPreview'].includes(current)) {
      setStack(['home']);
    }
  }, [current, isAdmin, loading]);

  if (loading) {
    return (
      <View style={styles.loading}>
        <View style={styles.mark}><Text style={styles.markText}>S</Text></View>
        <Text style={styles.loadingTitle}>SchoolMate AI</Text>
        <ActivityIndicator color={colors.primary} style={styles.spinner} />
      </View>
    );
  }

  if (current === 'home') return <HomeScreen navigate={navigate} />;
  if (current === 'chat') return <ChatScreen onBack={goBack} />;
  if (current === 'voice') return <VoiceScreen onBack={goBack} />;
  if (current === 'history') return <HistoryScreen onBack={goBack} openChat={openChatFromHistory} />;
  if (current === 'settings') return <SettingsScreen onBack={goBack} openSchool={() => navigate('about')} />;
  if (current === 'adminLogin') return <AdminLoginScreen onBack={goBack} onSuccess={openAdmin} />;
  if (current === 'adminDashboard') return <AdminDashboardScreen onBack={goBack} openEditor={openEditor} openPreview={() => navigate('adminPreview')} openSettings={() => navigate('settings')} />;
  if (current === 'adminEditor') return <AdminEditorScreen section={editorSection} onBack={goBack} />;
  if (current === 'adminPreview') return <AdminPreviewScreen onBack={goBack} />;
  if (informationScreens.includes(current)) return <InformationScreen screen={current} onBack={goBack} />;
  return <HomeScreen navigate={navigate} />;
}

const styles = StyleSheet.create({
  loading: {flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background},
  mark: {width: 72, height: 72, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary},
  markText: {fontSize: 28, fontWeight: '900', color: colors.surface},
  loadingTitle: {fontSize: 22, fontWeight: '900', color: colors.text, marginTop: 15},
  spinner: {marginTop: 18},
});
