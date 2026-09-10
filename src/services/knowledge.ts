import {AnswerResult, SchoolContent} from '../types';

const clean = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const hasAny = (question: string, terms: string[]) =>
  terms.some(term => question.includes(term));

export function findLocalAnswer(
  rawQuestion: string,
  content: SchoolContent,
): AnswerResult | null {
  const question = clean(rawQuestion);
  const info = content.schoolInfo;

  if (hasAny(question, ['principal', 'headmaster', 'head teacher', 'runs the school'])) {
    return {answer: `The principal is ${info.principal}.`, source: 'local'};
  }
  if (hasAny(question, ['school start', 'school timing', 'school time', 'school hours', 'close'])) {
    return {answer: `School timing is ${info.schoolTiming}.`, source: 'local'};
  }
  if (hasAny(question, ['assembly', 'morning assembly'])) {
    return {answer: `Assembly starts at ${info.assemblyTime}.`, source: 'local'};
  }
  if (hasAny(question, ['uniform', 'dress code', 'what should i wear'])) {
    return {answer: `The school uniform consists of ${info.uniform.toLowerCase()}.`, source: 'local'};
  }
  if (hasAny(question, ['mobile phone', 'cell phone', 'phones allowed', 'phone policy'])) {
    return {answer: `No. According to the school's rules, ${info.mobilePhonePolicy.toLowerCase()}`, source: 'local'};
  }
  if (hasAny(question, ['rule', 'policy', 'policies'])) {
    const rules = [...content.rules]
      .sort((a, b) => a.order - b.order)
      .map(item => item.description)
      .join(' ');
    return rules
      ? {answer: `The school rules are: ${rules}`, source: 'local'}
      : null;
  }
  if (hasAny(question, ['achievement', 'award', 'won'])) {
    const items = content.achievements
      .map(item => `${item.title} (${item.date})`) 
      .join(', ');
    return items
      ? {answer: `Our recent achievements include ${items}.`, source: 'local'}
      : null;
  }
  if (hasAny(question, ['subject', 'subjects offered', 'courses'])) {
    return {
      answer: `The listed subjects are ${content.academicInfo.subjects.join(', ')}.`,
      source: 'local',
    };
  }
  if (hasAny(question, ['contact', 'phone number', 'email', 'address', 'located'])) {
    const contact = content.contact;
    return {
      answer: `You can call ${contact.phone}, email ${contact.email}, or visit ${contact.address}.`,
      source: 'local',
    };
  }
  if (hasAny(question, ['mission'])) {
    return {answer: info.mission, source: 'local'};
  }
  if (hasAny(question, ['vision'])) {
    return {answer: info.vision, source: 'local'};
  }
  if (hasAny(question, ['school name', 'name of school'])) {
    return {answer: `The school is ${info.schoolName}.`, source: 'local'};
  }
  if (hasAny(question, ['who teaches', 'teacher for', 'teacher of'])) {
    const teacher = content.teachers.find(item =>
      question.includes(clean(item.subject)),
    );
    if (teacher) {
      return {
        answer: `${teacher.name} teaches ${teacher.subject}.`,
        source: 'local',
      };
    }
  }

  const day = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].find(
    item => question.includes(item),
  );
  if (day && hasAny(question, ['timetable', 'schedule', 'classes', 'periods'])) {
    const items = content.timetable.filter(
      item => item.day.toLowerCase() === day,
    );
    if (items.length) {
      return {
        answer: `${day[0].toUpperCase()}${day.slice(1)}: ${items
          .map(item => `${item.time} - ${item.subject}`)
          .join(', ')}.`,
        source: 'local',
      };
    }
  }

  const faq = content.faqs.find(item => {
    if (item.status !== 'published') {
      return false;
    }
    const faqWords = clean(item.question).split(' ').filter(word => word.length > 3);
    return faqWords.filter(word => question.includes(word)).length >= 2;
  });
  return faq ? {answer: faq.answer, source: 'local'} : null;
}

export function selectApprovedContext(question: string, content: SchoolContent) {
  const q = clean(question);
  const snippets: string[] = [];
  const push = (label: string, value: unknown) => {
    if (value && snippets.length < 12) {
      snippets.push(`${label}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
    }
  };

  if (hasAny(q, ['school', 'principal', 'time', 'uniform', 'assembly', 'mission', 'vision'])) {
    push('School information', content.schoolInfo);
  }
  if (hasAny(q, ['academic', 'subject', 'admission', 'study', 'course'])) {
    push('Academic information', content.academicInfo);
  }
  if (hasAny(q, ['teacher', 'teach', 'department'])) {
    push('Teachers', content.teachers);
    push('Departments', content.departments);
  }
  if (hasAny(q, ['timetable', 'schedule', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday'])) {
    push('Timetable', content.timetable);
  }
  if (hasAny(q, ['rule', 'policy', 'allowed', 'uniform', 'phone'])) {
    push('Rules and policies', content.rules);
  }
  if (hasAny(q, ['achievement', 'award', 'event', 'won'])) {
    push('Achievements', content.achievements);
    push('Events', content.events);
  }
  if (hasAny(q, ['contact', 'phone', 'email', 'address'])) {
    push('Contact', content.contact);
  }

  const matchingFaqs = content.faqs.filter(
    faq => faq.status === 'published' && clean(faq.question).split(' ').some(word => word.length > 4 && q.includes(word)),
  );
  push('FAQs', matchingFaqs);
  return snippets;
}
