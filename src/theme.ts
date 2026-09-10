import {StyleSheet} from 'react-native';

export const colors = {
  background: '#F5F8FC',
  surface: '#FFFFFF',
  primary: '#1F5E8C',
  primaryDark: '#174766',
  primarySoft: '#E8F2F8',
  accent: '#E0A43B',
  text: '#17212B',
  muted: '#687686',
  border: '#DCE5EC',
  success: '#267A55',
  danger: '#B54242',
  warningSoft: '#FFF5DE',
  overlay: 'rgba(23,33,43,0.34)',
};

export const shadows = StyleSheet.create({
  card: {
    shadowColor: '#16354B',
    shadowOffset: {width: 0, height: 5},
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 2,
  },
});

export const spacing = {xs: 6, sm: 10, md: 16, lg: 24, xl: 32};
export const radius = {sm: 10, md: 16, lg: 24, pill: 999};
