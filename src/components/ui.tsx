import React, {PropsWithChildren} from 'react';
import {
  ActivityIndicator,
  KeyboardTypeOptions,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import {colors, radius, shadows, spacing} from '../theme';

export function Page({
  children,
  scroll = true,
  contentStyle,
}: PropsWithChildren<{
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}>) {
  const content = <View style={[styles.pageContent, contentStyle]}>{children}</View>;
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  action,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  action?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
          onPress={onBack}
          style={styles.backButton}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
      ) : null}
      <View style={styles.headerText}>
        <Text style={styles.headerTitle}>{title}</Text>
        {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
      </View>
      {action}
    </View>
  );
}

export function Card({
  children,
  style,
}: PropsWithChildren<{style?: StyleProp<ViewStyle>}>) {
  return <View style={[styles.card, shadows.card, style]}>{children}</View>;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  compact = false,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({pressed}) => [
        styles.button,
        styles[`button_${variant}`],
        compact && styles.buttonCompact,
        (disabled || loading) && styles.buttonDisabled,
        pressed && styles.pressed,
      ]}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? colors.surface : colors.primary}
        />
      ) : (
        <Text style={[styles.buttonLabel, styles[`buttonLabel_${variant}`]]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  secureTextEntry = false,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8A96A3"
        multiline={multiline}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === 'email-address' ? 'none' : 'sentences'}
        style={[styles.input, multiline && styles.multiline]}
      />
    </View>
  );
}

export function Notice({
  children,
  tone = 'info',
}: PropsWithChildren<{tone?: 'info' | 'warning' | 'success' | 'danger'}>) {
  return (
    <View style={[styles.notice, styles[`notice_${tone}`]]}>
      <Text style={[styles.noticeText, styles[`noticeText_${tone}`]]}>
        {children}
      </Text>
    </View>
  );
}

export function EmptyState({title, detail}: {title: string; detail: string}) {
  return (
    <Card style={styles.empty}>
      <Text style={styles.emptyIcon}>◇</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDetail}>{detail}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: colors.background},
  scrollContent: {flexGrow: 1},
  pageContent: {flex: 1, padding: spacing.md, paddingBottom: 40, gap: spacing.md},
  header: {flexDirection: 'row', alignItems: 'center', minHeight: 54, gap: spacing.sm},
  backButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backText: {fontSize: 31, lineHeight: 32, color: colors.primaryDark, marginTop: -3},
  headerText: {flex: 1},
  headerTitle: {fontSize: 24, fontWeight: '800', color: colors.text, letterSpacing: -0.4},
  headerSubtitle: {fontSize: 13, color: colors.muted, marginTop: 2},
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  button: {
    minHeight: 50,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  buttonCompact: {minHeight: 40, paddingHorizontal: 13},
  button_primary: {backgroundColor: colors.primary, borderColor: colors.primary},
  button_secondary: {backgroundColor: colors.primarySoft, borderColor: '#C8DCE8'},
  button_ghost: {backgroundColor: colors.surface, borderColor: colors.border},
  button_danger: {backgroundColor: '#FFF0F0', borderColor: '#F1CCCC'},
  buttonDisabled: {opacity: 0.5},
  buttonLabel: {fontSize: 15, fontWeight: '700'},
  buttonLabel_primary: {color: colors.surface},
  buttonLabel_secondary: {color: colors.primaryDark},
  buttonLabel_ghost: {color: colors.text},
  buttonLabel_danger: {color: colors.danger},
  pressed: {opacity: 0.76},
  field: {gap: 7},
  fieldLabel: {fontSize: 13, color: colors.text, fontWeight: '700'},
  input: {
    backgroundColor: '#FAFCFE',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 13,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 15,
  },
  multiline: {minHeight: 92, textAlignVertical: 'top'},
  notice: {padding: 13, borderRadius: radius.sm, borderWidth: 1},
  notice_info: {backgroundColor: colors.primarySoft, borderColor: '#C9DDE9'},
  notice_warning: {backgroundColor: colors.warningSoft, borderColor: '#EDD8A7'},
  notice_success: {backgroundColor: '#EAF7F0', borderColor: '#C4E3D2'},
  notice_danger: {backgroundColor: '#FFF0F0', borderColor: '#EFCACA'},
  noticeText: {fontSize: 13, lineHeight: 19},
  noticeText_info: {color: colors.primaryDark},
  noticeText_warning: {color: '#73551C'},
  noticeText_success: {color: colors.success},
  noticeText_danger: {color: colors.danger},
  empty: {alignItems: 'center', paddingVertical: 32},
  emptyIcon: {fontSize: 38, color: colors.primary},
  emptyTitle: {fontSize: 17, fontWeight: '800', color: colors.text, marginTop: 8},
  emptyDetail: {fontSize: 14, lineHeight: 20, color: colors.muted, textAlign: 'center', marginTop: 6},
});
