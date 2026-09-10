import Speech from '@mhpdev/react-native-speech';
import {
  addSpeechEndListener,
  addSpeechErrorListener,
  addSpeechResultListener,
  isAvailable,
  requestPermissions,
  start,
  stop,
} from '@dbkable/react-native-speech-to-text';

import {SpeechSpeed} from '../types';

const rates: Record<SpeechSpeed, number> = {
  slow: 0.75,
  normal: 1,
  fast: 1.25,
};

export async function speakAnswer(text: string, speed: SpeechSpeed) {
  try {
    await Speech.stop();
    await Speech.speak(text, {language: 'en-US', rate: rates[speed], pitch: 1});
  } catch {
    throw new Error('Voice playback is unavailable on this device.');
  }
}

export async function stopSpeaking() {
  try {
    await Speech.stop();
  } catch {
    // The native voice engine may not be initialized yet.
  }
}

export async function beginListening() {
  const available = await isAvailable();
  if (!available) {
    throw new Error('Speech recognition is unavailable on this device.');
  }
  const permitted = await requestPermissions({
    title: 'Microphone permission',
    message: 'SchoolMate AI uses the microphone only while you ask a question.',
    buttonPositive: 'Allow',
    buttonNegative: 'Not now',
  });
  if (!permitted) {
    throw new Error('Microphone permission is needed for voice questions.');
  }
  await start({language: 'en-US'});
}

export async function endListening() {
  try {
    await stop();
  } catch {
    // Recognition may already have ended after a pause.
  }
}

export function subscribeToSpeech(callbacks: {
  onResult: (transcript: string, isFinal: boolean) => void;
  onEnd: () => void;
  onError: (message: string) => void;
}) {
  const result = addSpeechResultListener(event =>
    callbacks.onResult(event.transcript, event.isFinal),
  );
  const end = addSpeechEndListener(callbacks.onEnd);
  const error = addSpeechErrorListener(() =>
    callbacks.onError('I could not hear that clearly. Please try again.'),
  );

  return () => {
    result.remove();
    end.remove();
    error.remove();
  };
}
