import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';

import {Button, Card, EmptyState, Page, ScreenHeader} from '../components/ui';
import {useApp} from '../context/AppContext';
import {colors} from '../theme';

export function HistoryScreen({onBack, openChat}: {onBack: () => void; openChat: () => void}) {
  const {conversations, openConversation, clearAllHistory, startConversation} = useApp();
  const available = conversations.filter(item => item.messages.length > 0);

  const select = (id: string) => {
    openConversation(id);
    openChat();
  };
  const create = () => {
    startConversation();
    openChat();
  };

  return (
    <Page>
      <ScreenHeader title="Chat history" subtitle="Stored only on this device" onBack={onBack} />
      <Button label="New conversation" onPress={create} />
      {available.length ? (
        available.map(item => (
          <Pressable key={item.id} onPress={() => select(item.id)}>
            <Card style={styles.row}>
              <View style={styles.icon}><Text style={styles.iconText}>S</Text></View>
              <View style={styles.copy}>
                <Text numberOfLines={1} style={styles.title}>{item.title}</Text>
                <Text numberOfLines={1} style={styles.preview}>{item.messages[item.messages.length - 1]?.text}</Text>
                <Text style={styles.date}>{new Date(item.updatedAt).toLocaleDateString()}</Text>
              </View>
              <Text style={styles.arrow}>›</Text>
            </Card>
          </Pressable>
        ))
      ) : (
        <EmptyState title="No conversations yet" detail="Your recent SchoolMate chats will appear here." />
      )}
      {available.length ? <Button label="Clear all history" variant="danger" onPress={clearAllHistory} /> : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', gap: 12},
  icon: {width: 42, height: 42, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  iconText: {fontSize: 15, fontWeight: '900', color: colors.primary},
  copy: {flex: 1},
  title: {fontSize: 15, fontWeight: '800', color: colors.text},
  preview: {fontSize: 12, color: colors.muted, marginTop: 3},
  date: {fontSize: 10, color: colors.muted, marginTop: 5},
  arrow: {fontSize: 25, color: colors.muted},
});
