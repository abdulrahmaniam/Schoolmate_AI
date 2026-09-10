import React from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import {AppProvider} from './src/context/AppContext';
import {SchoolMateApp} from './src/SchoolMateApp';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <AppProvider>
        <SchoolMateApp />
      </AppProvider>
    </SafeAreaProvider>
  );
}
