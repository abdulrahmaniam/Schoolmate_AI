insert into public.published_sections (school_slug, section_key, content, version)
values
  (
    'abc-model-school',
    'schoolInfo',
    '{"schoolName":"ABC Model School","logoUrl":"","establishedYear":"2005","principal":"Mr. Ahmed Khan","mission":"To provide quality education and develop responsible citizens.","vision":"To become a leading institution for academic and character development.","description":"A welcoming school community focused on learning, character and responsible citizenship.","schoolTiming":"8:00 AM to 1:30 PM","assemblyTime":"8:00 AM","uniform":"White shirt with blue trousers","mobilePhonePolicy":"Mobile phones are not allowed during classes."}'::jsonb,
    1
  ),
  (
    'abc-model-school',
    'academicInfo',
    '{"title":"Academic Information","description":"Our academic programme supports strong foundations, curiosity and responsible learning.","subjects":["English","Mathematics","Science","Computer Science"],"admissions":"Admission information is currently unavailable. Please contact school administration."}'::jsonb,
    1
  ),
  (
    'abc-model-school',
    'departments',
    '[{"id":"department-science","name":"Science Department","description":"Science, Mathematics and practical learning."},{"id":"department-humanities","name":"Humanities Department","description":"Languages, social studies and character education."}]'::jsonb,
    1
  ),
  (
    'abc-model-school',
    'teachers',
    '[{"id":"teacher-aisha","name":"Ms. Aisha Malik","photoUrl":"","subject":"Mathematics","department":"Science Department","qualification":"MSc Mathematics","experience":"8 years","achievements":"Mathematics Olympiad mentor"},{"id":"teacher-usman","name":"Mr. Usman Ali","photoUrl":"","subject":"Computer Science","department":"Science Department","qualification":"BS Computer Science","experience":"6 years","achievements":"School coding club coordinator"}]'::jsonb,
    1
  ),
  (
    'abc-model-school',
    'timetable',
    '[{"id":"mon-1","day":"Monday","time":"8:30 AM","subject":"Mathematics"},{"id":"mon-2","day":"Monday","time":"9:15 AM","subject":"English"},{"id":"tue-1","day":"Tuesday","time":"8:30 AM","subject":"Science"},{"id":"tue-2","day":"Tuesday","time":"9:15 AM","subject":"Computer Science"}]'::jsonb,
    1
  ),
  (
    'abc-model-school',
    'rules',
    '[{"id":"rule-uniform","title":"Proper uniform","description":"Students must wear the proper school uniform.","order":1},{"id":"rule-time","title":"Arrive on time","description":"Students must arrive before 8:00 AM.","order":2},{"id":"rule-discipline","title":"Maintain discipline","description":"Students must maintain discipline.","order":3},{"id":"rule-phones","title":"Phones during class","description":"Mobile phones are not allowed during classes.","order":4}]'::jsonb,
    1
  ),
  (
    'abc-model-school',
    'achievements',
    '[{"id":"achievement-science-2025","title":"District Science Exhibition Winner","date":"2025","description":"Winner of the District Science Exhibition 2025.","imageUrl":""},{"id":"achievement-cricket-2025","title":"Inter-School Cricket Champions","date":"2025","description":"Winners of the Inter-School Cricket Championship 2025.","imageUrl":""}]'::jsonb,
    1
  ),
  ('abc-model-school', 'events', '[]'::jsonb, 1),
  (
    'abc-model-school',
    'contact',
    '{"phone":"0300-1234567","email":"info@abcschool.edu","address":"Main Road, Karachi"}'::jsonb,
    1
  ),
  (
    'abc-model-school',
    'faqs',
    '[{"id":"faq-office","category":"Contact Information","question":"How can I contact the school?","answer":"You can call 0300-1234567 or email info@abcschool.edu.","status":"published","updatedAt":"2026-09-09T00:00:00.000Z"}]'::jsonb,
    1
  )
on conflict (school_slug, section_key)
do update set
  content = excluded.content,
  version = excluded.version,
  updated_at = now();

insert into public.draft_sections (school_slug, section_key, content, version)
select school_slug, section_key, content, version
from public.published_sections
where school_slug = 'abc-model-school'
on conflict (school_slug, section_key)
do update set
  content = excluded.content,
  version = excluded.version,
  updated_at = now();
