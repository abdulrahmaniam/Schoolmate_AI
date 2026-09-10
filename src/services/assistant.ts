import NetInfo from '@react-native-community/netinfo';
import {FunctionsHttpError} from '@supabase/supabase-js';

import {env} from '../config/env';
import {supabase} from '../lib/supabase';
import {AnswerResult, SchoolContent} from '../types';
import {findLocalAnswer} from './knowledge';

const offlineMessage =
  'I can answer questions about the school information stored on this device. Please check your internet connection for AI-powered answers.';
const serviceMessage =
  'SchoolMate AI could not reach its secure answer service. Please try again.';

async function readFunctionMessage(error: unknown) {
  if (!(error instanceof FunctionsHttpError)) {
    return null;
  }
  try {
    const body = await error.context.json();
    return typeof body?.answer === 'string' && body.answer.trim()
      ? body.answer.trim()
      : null;
  } catch {
    return null;
  }
}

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
    if (error) {
      return {
        answer: (await readFunctionMessage(error)) ?? serviceMessage,
        source: 'fallback',
      };
    }
    if (typeof data?.answer !== 'string' || !data.answer.trim()) {
      return {answer: serviceMessage, source: 'fallback'};
    }
    return {
      answer: data.answer.trim(),
      source: data.supported === false ? 'fallback' : 'ai',
    };
  } catch {
    return {answer: serviceMessage, source: 'fallback'};
  }
}
