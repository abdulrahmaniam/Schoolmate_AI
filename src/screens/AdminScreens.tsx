import React, {useEffect, useMemo, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';

import {Button, Card, Field, Notice, Page, ScreenHeader} from '../components/ui';
import {useApp} from '../context/AppContext';
import {SchoolContent, SectionKey} from '../types';
import {colors, radius, spacing} from '../theme';

const adminSections: Array<{key: SectionKey; title: string; icon: string}> = [
  {key: 'schoolInfo', title: 'School Information', icon: '⌂'},
  {key: 'academicInfo', title: 'Academic Information', icon: '▤'},
  {key: 'teachers', title: 'Teachers', icon: '♙'},
  {key: 'departments', title: 'Departments', icon: '◫'},
  {key: 'timetable', title: 'Timetable', icon: '◷'},
  {key: 'rules', title: 'Rules & Policies', icon: '✓'},
  {key: 'achievements', title: 'Achievements', icon: '★'},
  {key: 'contact', title: 'Contact Information', icon: '✉'},
  {key: 'faqs', title: 'AI Knowledge Base', icon: 'AI'},
  {key: 'events', title: 'Events', icon: '◆'},
];

export function AdminLoginScreen({onBack, onSuccess}: {onBack: () => void; onSuccess: () => void}) {
  const {isAdmin, signInAdmin, supabaseReady} = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isAdmin) {
      onSuccess();
    }
  }, [isAdmin, onSuccess]);

  const login = async () => {
    setBusy(true);
    setMessage('');
    try {
      await signInAdmin(email.trim(), password);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Admin login was not completed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page>
      <ScreenHeader title="Administrator login" subtitle="Manage approved school information" onBack={onBack} />
      <View style={styles.loginHero}>
        <View style={styles.lock}><Text style={styles.lockText}>S</Text></View>
        <Text style={styles.loginTitle}>School administration</Text>
        <Text style={styles.loginCopy}>Only approved school accounts can edit or publish information.</Text>
      </View>
      {!supabaseReady ? <Notice tone="warning">Add your Supabase project URL and publishable key to the environment before signing in.</Notice> : null}
      {message ? <Notice tone="danger">{message}</Notice> : null}
      <Card style={styles.form}>
        <Field label="Email" value={email} onChangeText={setEmail} placeholder="admin@school.edu" keyboardType="email-address" />
        <Field label="Password" value={password} onChangeText={setPassword} placeholder="Your password" secureTextEntry />
        <Button label="Sign in securely" onPress={login} loading={busy} disabled={!supabaseReady || !email.trim() || !password} />
      </Card>
      <Text style={styles.securityText}>The app uses Supabase Auth. Administrator access is checked against the school’s approved admin list.</Text>
    </Page>
  );
}

export function AdminDashboardScreen({
  onBack,
  openEditor,
  openPreview,
  openSettings,
}: {
  onBack: () => void;
  openEditor: (section: SectionKey) => void;
  openPreview: () => void;
  openSettings: () => void;
}) {
  const {draft, published, signOutAdmin, publish} = useApp();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const doPublish = async () => {
    setBusy(true);
    setMessage('');
    try {
      await publish();
      setMessage('Published. SchoolMate AI is now using the approved changes.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Publishing was not completed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page>
      <ScreenHeader title="Admin dashboard" subtitle={draft.content.schoolInfo.schoolName} onBack={onBack} action={<Pressable onPress={signOutAdmin} style={styles.signOut}><Text style={styles.signOutText}>Sign out</Text></Pressable>} />
      {message ? <Notice tone={message.startsWith('Published') ? 'success' : 'danger'}>{message}</Notice> : null}
      <Card style={styles.publishCard}>
        <View style={styles.publishTop}><View><Text style={styles.publishTitle}>Draft workspace</Text><Text style={styles.publishMeta}>Published version {published.version} · Draft saved {new Date(draft.updatedAt).toLocaleDateString()}</Text></View><View style={styles.draftPill}><Text style={styles.draftPillText}>DRAFT</Text></View></View>
        <Text style={styles.publishCopy}>Save changes, preview the answer, then publish when the information is approved.</Text>
        <View style={styles.buttonRow}><View style={styles.flex}><Button label="Preview AI" variant="secondary" onPress={openPreview} /></View><View style={styles.flex}><Button label="Publish updates" onPress={doPublish} loading={busy} /></View></View>
      </Card>
      <Text style={styles.sectionTitle}>Manage school knowledge</Text>
      <View style={styles.adminGrid}>
        {adminSections.map(item => (
          <Pressable key={item.key} onPress={() => openEditor(item.key)} style={styles.adminCard}>
            <View style={styles.adminIcon}><Text style={styles.adminIconText}>{item.icon}</Text></View>
            <Text style={styles.adminLabel}>{item.title}</Text>
            <Text style={styles.adminArrow}>›</Text>
          </Pressable>
        ))}
        <Pressable onPress={openSettings} style={styles.adminCard}>
          <View style={styles.adminIcon}><Text style={styles.adminIconText}>⚙</Text></View>
          <Text style={styles.adminLabel}>Settings</Text>
          <Text style={styles.adminArrow}>›</Text>
        </Pressable>
      </View>
    </Page>
  );
}

const objectFields: Partial<Record<SectionKey, Array<{key: string; label: string; multiline?: boolean}>>> = {
  schoolInfo: [
    {key: 'schoolName', label: 'School name'},
    {key: 'logoUrl', label: 'Logo image URL'},
    {key: 'establishedYear', label: 'Established year'},
    {key: 'principal', label: 'Principal'},
    {key: 'mission', label: 'Mission', multiline: true},
    {key: 'vision', label: 'Vision', multiline: true},
    {key: 'description', label: 'School description', multiline: true},
    {key: 'schoolTiming', label: 'School timing'},
    {key: 'assemblyTime', label: 'Assembly time'},
    {key: 'uniform', label: 'Uniform'},
    {key: 'mobilePhonePolicy', label: 'Mobile phone policy', multiline: true},
  ],
  academicInfo: [
    {key: 'title', label: 'Title'},
    {key: 'description', label: 'Academic description', multiline: true},
    {key: 'subjects', label: 'Subjects, separated by commas'},
    {key: 'admissions', label: 'Admissions information', multiline: true},
  ],
  contact: [
    {key: 'phone', label: 'Phone'},
    {key: 'email', label: 'Email'},
    {key: 'address', label: 'Address', multiline: true},
  ],
};

const arrayFields: Partial<Record<SectionKey, Array<{key: string; label: string; multiline?: boolean; numeric?: boolean}>>> = {
  departments: [{key: 'name', label: 'Department name'}, {key: 'description', label: 'Description', multiline: true}],
  teachers: [{key: 'name', label: 'Teacher name'}, {key: 'photoUrl', label: 'Photo URL'}, {key: 'subject', label: 'Subject'}, {key: 'department', label: 'Department'}, {key: 'qualification', label: 'Qualification'}, {key: 'experience', label: 'Experience'}, {key: 'achievements', label: 'Achievements', multiline: true}],
  timetable: [{key: 'day', label: 'Day'}, {key: 'time', label: 'Time'}, {key: 'subject', label: 'Subject or activity'}],
  rules: [{key: 'title', label: 'Rule title'}, {key: 'description', label: 'Rule or policy', multiline: true}],
  achievements: [{key: 'title', label: 'Achievement title'}, {key: 'date', label: 'Date'}, {key: 'description', label: 'Description', multiline: true}, {key: 'imageUrl', label: 'Optional image URL'}],
  events: [{key: 'title', label: 'Event title'}, {key: 'date', label: 'Date'}, {key: 'description', label: 'Description', multiline: true}],
  faqs: [{key: 'category', label: 'Category'}, {key: 'question', label: 'Question or topic'}, {key: 'answer', label: 'Approved answer or information', multiline: true}],
};

const newItems: Partial<Record<SectionKey, Record<string, string | number>>> = {
  departments: {id: '', name: '', description: ''},
  teachers: {id: '', name: '', photoUrl: '', subject: '', department: '', qualification: '', experience: '', achievements: ''},
  timetable: {id: '', day: 'Monday', time: '', subject: ''},
  rules: {id: '', title: '', description: '', order: 1},
  achievements: {id: '', title: '', date: '', description: '', imageUrl: ''},
  events: {id: '', title: '', date: '', description: ''},
  faqs: {id: '', category: 'FAQs', question: '', answer: '', status: 'published', updatedAt: ''},
};

export function AdminEditorScreen({section, onBack}: {section: SectionKey; onBack: () => void}) {
  const {draft, saveSection} = useApp();
  const title = adminSections.find(item => item.key === section)?.title ?? 'School content';
  const [value, setValue] = useState<SchoolContent[SectionKey]>(() => JSON.parse(JSON.stringify(draft.content[section])));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const fields = objectFields[section];
  const itemFields = arrayFields[section];
  const knowledgeCategories = useMemo(() => [
    ['School Information', 1],
    ['Academic Information & Admissions', 1],
    ['Teachers', draft.content.teachers.length],
    ['Departments', draft.content.departments.length],
    ['Timetable', draft.content.timetable.length],
    ['Rules & Policies', draft.content.rules.length],
    ['Achievements', draft.content.achievements.length],
    ['Events', draft.content.events.length],
    ['Contact Information', 1],
    ['FAQs', draft.content.faqs.length],
  ] as Array<[string, number]>, [draft.content]);

  const save = async () => {
    setBusy(true);
    setMessage('');
    try {
      await saveSection(section, value as never);
      setMessage('Draft saved. Preview it before publishing.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The draft could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  const objectValue = value as unknown as Record<string, string | string[]>;
  const updateObject = (key: string, next: string) => {
    const formatted = key === 'subjects' ? next.split(',').map(item => item.trim()).filter(Boolean) : next;
    setValue({...objectValue, [key]: formatted} as never);
  };

  const items = Array.isArray(value) ? (value as unknown as Array<Record<string, string | number>>) : [];
  const updateItem = (index: number, key: string, next: string) => {
    const copied = items.map(item => ({...item}));
    copied[index][key] = key === 'order' ? Number(next) : next;
    if (section === 'faqs') {
      copied[index].updatedAt = new Date().toISOString();
    }
    setValue(copied as never);
  };
  const addItem = () => {
    const template = newItems[section];
    if (!template) return;
    const created: Record<string, string | number> = {...template, id: `${section}-${Date.now()}`};
    if (section === 'rules') created.order = items.length + 1;
    if (section === 'faqs') created.updatedAt = new Date().toISOString();
    setValue([...items, created] as never);
  };
  const removeItem = (index: number) => setValue(items.filter((_, itemIndex) => itemIndex !== index) as never);
  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const copied = items.map(item => ({...item}));
    [copied[index], copied[target]] = [copied[target], copied[index]];
    if (section === 'rules') copied.forEach((item, itemIndex) => {item.order = itemIndex + 1;});
    setValue(copied as never);
  };

  return (
    <Page>
      <ScreenHeader title={title} subtitle="Editing draft information" onBack={onBack} />
      {message ? <Notice tone={message.startsWith('Draft saved') ? 'success' : 'danger'}>{message}</Notice> : null}
      {section === 'faqs' ? (
        <Card style={styles.form}>
          <Text style={styles.itemTitle}>Knowledge categories</Text>
          <Text style={styles.knowledgeHelp}>All official categories below are part of SchoolMate AI’s knowledge. Edit each category from the admin dashboard.</Text>
          {knowledgeCategories.map(([category, count]) => (
            <View key={category} style={styles.knowledgeRow}>
              <Text style={styles.knowledgeName}>{category}</Text>
              <Text style={styles.knowledgeCount}>{count} item{count === 1 ? '' : 's'}</Text>
            </View>
          ))}
        </Card>
      ) : null}
      {fields ? (
        <Card style={styles.form}>
          {fields.map(field => <Field key={field.key} label={field.label} value={field.key === 'subjects' ? (objectValue[field.key] as string[]).join(', ') : String(objectValue[field.key] ?? '')} onChangeText={next => updateObject(field.key, next)} multiline={field.multiline} />)}
        </Card>
      ) : null}
      {itemFields ? (
        <View style={styles.form}>
          {items.map((item, index) => (
            <Card key={String(item.id)} style={styles.form}>
              <View style={styles.itemHeading}><Text style={styles.itemTitle}>{title.replace(/s$/, '')} {index + 1}</Text><View style={styles.itemActions}><Pressable onPress={() => moveItem(index, -1)} hitSlop={8}><Text style={styles.actionText}>↑</Text></Pressable><Pressable onPress={() => moveItem(index, 1)} hitSlop={8}><Text style={styles.actionText}>↓</Text></Pressable><Pressable onPress={() => removeItem(index)} hitSlop={8}><Text style={styles.deleteText}>Delete</Text></Pressable></View></View>
              {itemFields.map(field => <Field key={field.key} label={field.label} value={String(item[field.key] ?? '')} onChangeText={next => updateItem(index, field.key, next)} multiline={field.multiline} />)}
              {section === 'faqs' ? <><Pressable onPress={() => updateItem(index, 'status', item.status === 'published' ? 'draft' : 'published')} style={[styles.statusButton, item.status === 'published' && styles.statusPublished]}><Text style={[styles.statusButtonText, item.status === 'published' && styles.statusPublishedText]}>{item.status === 'published' ? 'Included when published' : 'Keep as draft only'}</Text></Pressable><Text style={styles.lastUpdated}>Last updated: {item.updatedAt ? new Date(String(item.updatedAt)).toLocaleString() : 'Not saved yet'}</Text></> : null}
            </Card>
          ))}
          <Button label={`Add ${title.replace(/s$/, '')}`} variant="secondary" onPress={addItem} />
        </View>
      ) : null}
      <Button label="Save draft" onPress={save} loading={busy} />
      <Notice>Saving does not change user answers. Use Preview AI, then Publish updates from the dashboard.</Notice>
    </Page>
  );
}

export function AdminPreviewScreen({onBack}: {onBack: () => void}) {
  const {preview, publish} = useApp();
  const [question, setQuestion] = useState('Who is the principal?');
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const askPreview = async () => {
    setBusy(true);
    setMessage('');
    const result = await preview(question);
    setAnswer(result.answer);
    setBusy(false);
  };
  const doPublish = async () => {
    setBusy(true);
    setMessage('');
    try {
      await publish();
      setMessage('Published. User chat now uses this approved information.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Publishing was not completed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page>
      <ScreenHeader title="Preview AI answers" subtitle="Test draft information before publishing" onBack={onBack} />
      {message ? <Notice tone={message.startsWith('Published') ? 'success' : 'danger'}>{message}</Notice> : null}
      <Card style={styles.form}>
        <Field label="Test question" value={question} onChangeText={setQuestion} placeholder="Ask about the draft…" multiline />
        <Button label="Preview answer" variant="secondary" onPress={askPreview} loading={busy} disabled={!question.trim()} />
      </Card>
      {answer ? <Card style={styles.previewAnswer}><Text style={styles.previewLabel}>DRAFT PREVIEW</Text><Text style={styles.previewText}>{answer}</Text></Card> : null}
      <Notice tone="warning">Check the answer carefully. Publishing makes all saved draft sections available to users and SchoolMate AI.</Notice>
      <Button label="Publish approved updates" onPress={doPublish} loading={busy} />
    </Page>
  );
}

const styles = StyleSheet.create({
  loginHero: {alignItems: 'center', paddingVertical: 20},
  lock: {width: 70, height: 70, borderRadius: 23, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center'},
  lockText: {fontSize: 25, fontWeight: '900', color: colors.surface},
  loginTitle: {fontSize: 23, fontWeight: '900', color: colors.text, marginTop: 16},
  loginCopy: {fontSize: 14, lineHeight: 20, color: colors.muted, textAlign: 'center', marginTop: 7, maxWidth: 310},
  form: {gap: 15},
  securityText: {fontSize: 12, lineHeight: 18, color: colors.muted, textAlign: 'center', paddingHorizontal: 16},
  signOut: {paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: '#FFF0F0'},
  signOutText: {fontSize: 12, fontWeight: '800', color: colors.danger},
  publishCard: {backgroundColor: colors.primaryDark, borderColor: colors.primaryDark},
  publishTop: {flexDirection: 'row', justifyContent: 'space-between', gap: 8},
  publishTitle: {fontSize: 19, fontWeight: '900', color: colors.surface},
  publishMeta: {fontSize: 11, color: '#C9DDE9', marginTop: 5},
  draftPill: {alignSelf: 'flex-start', backgroundColor: colors.accent, borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 5},
  draftPillText: {fontSize: 9, letterSpacing: 0.8, fontWeight: '900', color: '#513800'},
  publishCopy: {fontSize: 13, lineHeight: 19, color: '#DDEAF2', marginVertical: 17},
  buttonRow: {flexDirection: 'row', gap: 9},
  flex: {flex: 1},
  sectionTitle: {fontSize: 18, fontWeight: '900', color: colors.text, marginTop: 4},
  adminGrid: {gap: 9},
  adminCard: {minHeight: 66, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md},
  adminIcon: {width: 38, height: 38, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  adminIconText: {fontSize: 14, fontWeight: '900', color: colors.primary},
  adminLabel: {flex: 1, fontSize: 14, fontWeight: '800', color: colors.text},
  adminArrow: {fontSize: 25, color: colors.muted},
  itemHeading: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  itemTitle: {fontSize: 15, fontWeight: '900', color: colors.text},
  itemActions: {flexDirection: 'row', gap: spacing.md, alignItems: 'center'},
  actionText: {fontSize: 18, color: colors.primary, fontWeight: '900'},
  deleteText: {fontSize: 12, color: colors.danger, fontWeight: '800'},
  statusButton: {padding: 10, borderRadius: radius.sm, backgroundColor: colors.warningSoft, alignItems: 'center'},
  statusPublished: {backgroundColor: '#EAF7F0'},
  statusButtonText: {fontSize: 12, fontWeight: '800', color: '#73551C'},
  statusPublishedText: {color: colors.success},
  lastUpdated: {fontSize: 11, color: colors.muted, textAlign: 'right'},
  knowledgeHelp: {fontSize: 13, lineHeight: 19, color: colors.muted},
  knowledgeRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10},
  knowledgeName: {fontSize: 13, fontWeight: '700', color: colors.text, flex: 1},
  knowledgeCount: {fontSize: 11, color: colors.primary, fontWeight: '800'},
  previewAnswer: {borderColor: '#C9DDE9'},
  previewLabel: {fontSize: 10, fontWeight: '900', letterSpacing: 1, color: colors.primary},
  previewText: {fontSize: 16, lineHeight: 24, color: colors.text, marginTop: 10},
});
