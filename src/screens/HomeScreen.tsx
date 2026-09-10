import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';

import {Card, Page} from '../components/ui';
import {useApp} from '../context/AppContext';
import {AppScreen} from '../types';
import {colors, radius, spacing} from '../theme';

const quickActions: Array<{screen: AppScreen; icon: string; label: string}> = [
  {screen: 'about', icon: '⌂', label: 'About Our School'},
  {screen: 'academic', icon: '▤', label: 'Academic Information'},
  {screen: 'timetable', icon: '◷', label: 'Timetable'},
  {screen: 'teachers', icon: '♙', label: 'Teachers & Departments'},
  {screen: 'rules', icon: '✓', label: 'School Rules'},
  {screen: 'achievements', icon: '★', label: 'Achievements'},
  {screen: 'contact', icon: '✉', label: 'Contact Information'},
];

export function HomeScreen({navigate}: {navigate: (screen: AppScreen) => void}) {
  const {published} = useApp();
  const school = published.content.schoolInfo;

  return (
    <Page>
      <View style={styles.brandRow}>
        <View style={styles.mark}><Text style={styles.markText}>S</Text></View>
        <View style={styles.brandText}>
          <Text style={styles.brand}>SchoolMate AI</Text>
          <Text style={styles.school}>{school.schoolName}</Text>
        </View>
        <Pressable onPress={() => navigate('settings')} style={styles.smallButton}>
          <Text style={styles.smallButtonText}>⚙</Text>
        </Pressable>
      </View>

      <View style={styles.hero}>
        <View style={styles.statusPill}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>Your smart school assistant</Text>
        </View>
        <Text style={styles.heroTitle}>Hello! I’m{`\n`}SchoolMate AI</Text>
        <Text style={styles.heroText}>Ask me anything about your school.</Text>
      </View>

      <Pressable onPress={() => navigate('chat')} style={styles.primaryCard}>
        <View style={styles.aiOrb}><Text style={styles.aiOrbText}>AI</Text></View>
        <View style={styles.primaryCopy}>
          <Text style={styles.primaryTitle}>Ask SchoolMate AI</Text>
          <Text style={styles.primarySubtitle}>Ask a question about your school.</Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </Pressable>

      <View style={styles.actionRow}>
        <Pressable onPress={() => navigate('voice')} style={styles.actionPrimary}>
          <Text style={styles.actionIcon}>●</Text>
          <Text style={styles.actionPrimaryText}>Ask by Voice</Text>
        </Pressable>
        <Pressable onPress={() => navigate('chat')} style={styles.actionSecondary}>
          <Text style={styles.actionSecondaryText}>Type a Question</Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>School information</Text>
        <Text style={styles.sectionCaption}>Quick access</Text>
      </View>
      <View style={styles.grid}>
        {quickActions.map(item => (
          <Pressable
            key={item.screen}
            onPress={() => navigate(item.screen)}
            style={styles.quickCard}>
            <View style={styles.quickIcon}><Text style={styles.quickIconText}>{item.icon}</Text></View>
            <Text style={styles.quickLabel}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      <Card style={styles.utilityCard}>
        <Pressable onPress={() => navigate('history')} style={styles.utilityLink}>
          <Text style={styles.utilityText}>Recent conversations</Text>
          <Text style={styles.utilityArrow}>›</Text>
        </Pressable>
        <View style={styles.divider} />
        <Pressable onPress={() => navigate('adminLogin')} style={styles.utilityLink}>
          <Text style={styles.utilityText}>School administrator</Text>
          <Text style={styles.utilityArrow}>›</Text>
        </Pressable>
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  brandRow: {flexDirection: 'row', alignItems: 'center', gap: 12},
  mark: {width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary},
  markText: {color: colors.surface, fontSize: 21, fontWeight: '900'},
  brandText: {flex: 1},
  brand: {fontSize: 18, fontWeight: '900', color: colors.text},
  school: {fontSize: 12, color: colors.muted, marginTop: 1},
  smallButton: {width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border},
  smallButtonText: {fontSize: 18, color: colors.primaryDark},
  hero: {paddingTop: 17, paddingBottom: 8},
  statusPill: {alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 11, paddingVertical: 7},
  statusDot: {width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success},
  statusText: {fontSize: 12, color: colors.primaryDark, fontWeight: '700'},
  heroTitle: {fontSize: 36, lineHeight: 41, letterSpacing: -1.2, color: colors.text, fontWeight: '900', marginTop: 15},
  heroText: {fontSize: 16, lineHeight: 23, color: colors.muted, marginTop: 8},
  primaryCard: {backgroundColor: colors.primaryDark, borderRadius: radius.lg, padding: 19, flexDirection: 'row', alignItems: 'center', gap: 14},
  aiOrb: {width: 54, height: 54, borderRadius: 27, backgroundColor: '#347AA7', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#5E96B9'},
  aiOrbText: {color: colors.surface, fontSize: 15, fontWeight: '900'},
  primaryCopy: {flex: 1},
  primaryTitle: {fontSize: 18, fontWeight: '800', color: colors.surface},
  primarySubtitle: {fontSize: 13, lineHeight: 18, color: '#D5E5EF', marginTop: 4},
  arrow: {fontSize: 32, color: colors.surface},
  actionRow: {flexDirection: 'row', gap: 10},
  actionPrimary: {flex: 1, minHeight: 50, borderRadius: radius.sm, backgroundColor: colors.accent, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center'},
  actionIcon: {fontSize: 12, color: '#6E4700'},
  actionPrimaryText: {fontSize: 14, fontWeight: '800', color: '#513800'},
  actionSecondary: {flex: 1, minHeight: 50, borderRadius: radius.sm, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center'},
  actionSecondaryText: {fontSize: 14, fontWeight: '800', color: colors.primaryDark},
  sectionHeading: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 8},
  sectionTitle: {fontSize: 19, fontWeight: '900', color: colors.text},
  sectionCaption: {fontSize: 12, color: colors.muted},
  grid: {flexDirection: 'row', flexWrap: 'wrap', gap: 10},
  quickCard: {width: '48.4%', minHeight: 116, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, padding: 14, justifyContent: 'space-between'},
  quickIcon: {width: 34, height: 34, borderRadius: 11, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  quickIconText: {fontSize: 17, fontWeight: '800', color: colors.primary},
  quickLabel: {fontSize: 14, lineHeight: 18, fontWeight: '800', color: colors.text, marginTop: spacing.md},
  utilityCard: {paddingVertical: 5},
  utilityLink: {minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  utilityText: {fontSize: 14, fontWeight: '700', color: colors.text},
  utilityArrow: {fontSize: 24, color: colors.muted},
  divider: {height: 1, backgroundColor: colors.border},
});
