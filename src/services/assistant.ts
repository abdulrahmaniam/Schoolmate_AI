import NetInfo from '@react-native-community/netinfo';

import {env} from '../config/env';
import {supabase} from '../lib/supabase';
import {AnswerResult, SchoolContent} from '../types';
import {findLocalAnswer} from './knowledge';

const offlineMessage =
  'I can answer questions about the school information stored on this device. Please check your internet connection for AI-powered answers.';

export async function answerQuestion(
  question: string,
  content: SchoolContent,
): Promise<AnswerResult> {
  const local = findLocalAnswer(question, content);
  if (local) {
    return local;
  }

  const network = await NetInfo.fetch();
  const isOnline =
    network.isConnected !== false && network.isInternetReachable !== false;
  if (!isOnline || !supabase) {
    return {answer: offlineMessage, source: 'fallback'};
  }

  try {
    const {data, error} = await supabase.functions.invoke('answer-question', {
      body: {question, schoolSlug: env.schoolSlug},
    });
    if (error || typeof data?.answer !== 'string' || !data.answer.trim()) {
      return {answer: offlineMessage, source: 'fallback'};
    }
    return {
      answer: data.answer.trim(),
      source: data.supported === false ? 'fallback' : 'ai',
    };
  } catch {
    return {answer: offlineMessage, source: 'fallback'};
  }
}
