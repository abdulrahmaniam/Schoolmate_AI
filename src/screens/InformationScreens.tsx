import React, {useMemo, useState} from 'react';
import {Image, Pressable, StyleSheet, Text, View} from 'react-native';

import {Card, EmptyState, Page, ScreenHeader} from '../components/ui';
import {useApp} from '../context/AppContext';
import {AppScreen} from '../types';
import {colors, radius, spacing} from '../theme';

export function InformationScreen({screen, onBack}: {screen: AppScreen; onBack: () => void}) {
  const {published} = useApp();
  const data = published.content;

  if (screen === 'about') {
    const info = data.schoolInfo;
    return (
      <Page>
        <ScreenHeader title="About our school" subtitle="Official school information" onBack={onBack} />
        <View style={styles.schoolHero}>
          {info.logoUrl ? <Image source={{uri: info.logoUrl}} style={styles.logo} /> : <View style={styles.logoFallback}><Text style={styles.logoLetter}>{info.schoolName[0]}</Text></View>}
          <Text style={styles.schoolName}>{info.schoolName}</Text>
          <Text style={styles.established}>Established {info.establishedYear}</Text>
        </View>
        <InfoCard label="Principal" value={info.principal} />
        <InfoCard label="School timing" value={info.schoolTiming} />
        <InfoCard label="Mission" value={info.mission} />
        <InfoCard label="Vision" value={info.vision} />
        <InfoCard label="About" value={info.description} />
      </Page>
    );
  }

  if (screen === 'academic') {
    return (
      <Page>
        <ScreenHeader title="Academic information" subtitle="Learning at our school" onBack={onBack} />
        <Card><Text style={styles.cardTitle}>{data.academicInfo.title}</Text><Text style={styles.body}>{data.academicInfo.description}</Text></Card>
        <Text style={styles.sectionTitle}>Subjects offered</Text>
        <View style={styles.chips}>{data.academicInfo.subjects.map(subject => <View key={subject} style={styles.chip}><Text style={styles.chipText}>{subject}</Text></View>)}</View>
        <InfoCard label="Admissions" value={data.academicInfo.admissions} />
      </Page>
    );
  }

  if (screen === 'rules') {
    const rules = [...data.rules].sort((a, b) => a.order - b.order);
    return (
      <Page>
        <ScreenHeader title="Rules & policies" subtitle="A safe and respectful school" onBack={onBack} />
        {rules.length ? rules.map((rule, index) => <Card key={rule.id} style={styles.ruleCard}><View style={styles.number}><Text style={styles.numberText}>{index + 1}</Text></View><View style={styles.flex}><Text style={styles.cardTitle}>{rule.title}</Text><Text style={styles.body}>{rule.description}</Text></View></Card>) : <EmptyState title="No rules published" detail="School rules will appear here once published." />}
      </Page>
    );
  }

  if (screen === 'teachers') {
    return (
      <Page>
        <ScreenHeader title="Teachers & departments" subtitle="Meet our educators" onBack={onBack} />
        {data.teachers.length ? data.teachers.map(teacher => <Card key={teacher.id} style={styles.teacherCard}>{teacher.photoUrl ? <Image source={{uri: teacher.photoUrl}} style={styles.avatar} /> : <View style={styles.avatarFallback}><Text style={styles.avatarText}>{teacher.name.split(' ').map(item => item[0]).join('').slice(0, 2)}</Text></View>}<View style={styles.flex}><Text style={styles.cardTitle}>{teacher.name}</Text><Text style={styles.teacherSubject}>{teacher.subject} · {teacher.department}</Text><Text style={styles.smallBody}>{teacher.qualification} · {teacher.experience}</Text>{teacher.achievements ? <Text style={styles.smallBody}>{teacher.achievements}</Text> : null}</View></Card>) : <EmptyState title="No teachers published" detail="Teacher profiles will appear here once published." />}
        <Text style={styles.sectionTitle}>Departments</Text>
        {data.departments.map(item => <InfoCard key={item.id} label={item.name} value={item.description} />)}
      </Page>
    );
  }

  if (screen === 'timetable') {
    return <TimetableScreen onBack={onBack} />;
  }

  if (screen === 'achievements') {
    return (
      <Page>
        <ScreenHeader title="Achievements" subtitle="Moments we are proud of" onBack={onBack} />
        {data.achievements.length ? data.achievements.map(item => <Card key={item.id} style={styles.achievementCard}>{item.imageUrl ? <Image source={{uri: item.imageUrl}} style={styles.achievementImage} /> : <View style={styles.trophy}><Text style={styles.trophyText}>★</Text></View>}<View style={styles.flex}><Text style={styles.date}>{item.date}</Text><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.body}>{item.description}</Text></View></Card>) : <EmptyState title="No achievements published" detail="School achievements will appear here once published." />}
      </Page>
    );
  }

  const contact = data.contact;
  return (
    <Page>
      <ScreenHeader title="Contact information" subtitle="We are here to help" onBack={onBack} />
      <InfoCard label="Phone" value={contact.phone} />
      <InfoCard label="Email" value={contact.email} />
      <InfoCard label="Address" value={contact.address} />
      <InfoCard label="School timing" value={data.schoolInfo.schoolTiming} />
    </Page>
  );
}

function TimetableScreen({onBack}: {onBack: () => void}) {
  const {published} = useApp();
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const available = days.filter(day => published.content.timetable.some(item => item.day === day));
  const [selected, setSelected] = useState(available[0] ?? 'Monday');
  const items = useMemo(() => published.content.timetable.filter(item => item.day === selected), [published.content.timetable, selected]);
  return (
    <Page>
      <ScreenHeader title="Weekly timetable" subtitle="Current published schedule" onBack={onBack} />
      <View style={styles.dayRow}>{days.map(day => <Pressable key={day} onPress={() => setSelected(day)} style={[styles.day, selected === day && styles.dayActive]}><Text style={[styles.dayText, selected === day && styles.dayTextActive]}>{day.slice(0, 3)}</Text></Pressable>)}</View>
      {items.length ? items.map(item => <Card key={item.id} style={styles.schedule}><Text style={styles.scheduleTime}>{item.time}</Text><View style={styles.scheduleLine} /><Text style={styles.scheduleSubject}>{item.subject}</Text></Card>) : <EmptyState title="No schedule published" detail={`There are no timetable entries for ${selected}.`} />}
    </Page>
  );
}

function InfoCard({label, value}: {label: string; value: string}) {
  return <Card><Text style={styles.label}>{label}</Text><Text style={styles.body}>{value}</Text></Card>;
}

const styles = StyleSheet.create({
  schoolHero: {alignItems: 'center', paddingVertical: 18},
  logo: {width: 92, height: 92, borderRadius: 28},
  logoFallback: {width: 92, height: 92, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center'},
  logoLetter: {fontSize: 40, fontWeight: '900', color: colors.surface},
  schoolName: {fontSize: 25, fontWeight: '900', color: colors.text, marginTop: 15, textAlign: 'center'},
  established: {fontSize: 13, color: colors.muted, marginTop: 5},
  label: {fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, fontWeight: '800', color: colors.primary, marginBottom: 7},
  body: {fontSize: 15, lineHeight: 22, color: colors.text, marginTop: 5},
  smallBody: {fontSize: 12, lineHeight: 18, color: colors.muted, marginTop: 4},
  cardTitle: {fontSize: 17, fontWeight: '800', color: colors.text},
  sectionTitle: {fontSize: 18, fontWeight: '900', color: colors.text, marginTop: 5},
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  chip: {backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 13, paddingVertical: 9},
  chipText: {fontSize: 13, fontWeight: '700', color: colors.primaryDark},
  ruleCard: {flexDirection: 'row', gap: 13},
  number: {width: 34, height: 34, borderRadius: 11, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  numberText: {fontSize: 14, fontWeight: '900', color: colors.primary},
  flex: {flex: 1},
  teacherCard: {flexDirection: 'row', gap: 13},
  avatar: {width: 60, height: 60, borderRadius: 19},
  avatarFallback: {width: 60, height: 60, borderRadius: 19, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  avatarText: {fontWeight: '900', color: colors.primary, fontSize: 17},
  teacherSubject: {fontSize: 13, fontWeight: '700', color: colors.primary, marginTop: 4},
  achievementCard: {flexDirection: 'row', gap: 13},
  achievementImage: {width: 76, height: 76, borderRadius: 16},
  trophy: {width: 58, height: 58, borderRadius: 18, backgroundColor: '#FFF1CE', alignItems: 'center', justifyContent: 'center'},
  trophyText: {fontSize: 25, color: colors.accent},
  date: {fontSize: 12, color: colors.primary, fontWeight: '800', marginBottom: 4},
  dayRow: {flexDirection: 'row', gap: 6},
  day: {flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: radius.sm, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border},
  dayActive: {backgroundColor: colors.primary, borderColor: colors.primary},
  dayText: {fontSize: 12, fontWeight: '800', color: colors.muted},
  dayTextActive: {color: colors.surface},
  schedule: {flexDirection: 'row', alignItems: 'center', gap: spacing.md},
  scheduleTime: {width: 76, fontSize: 13, fontWeight: '800', color: colors.primary},
  scheduleLine: {width: 3, height: 38, borderRadius: 2, backgroundColor: colors.accent},
  scheduleSubject: {flex: 1, fontSize: 16, fontWeight: '800', color: colors.text},
});
