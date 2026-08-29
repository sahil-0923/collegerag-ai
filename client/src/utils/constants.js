export const CATEGORIES = [
  'All',
  'Admissions',
  'Academics',
  'Examination',
  'Hostel',
  'Library',
  'Placements',
  'Scholarships',
  'Clubs',
  'Policies',
  'Events',
  'General'
];

export const DEPARTMENTS = [
  'All',
  'Computer Science',
  'Computer Science and Design',
  'Information Science',
  'Electronics',
  'Mechanical',
  'Civil',
  'Administration'
];

export const SUGGESTED_QUESTIONS = [
  "What is the eligibility for Computer Science and Design department?",
  "What are the hostel fee details and curfew timings?",
  "What is the passing criteria and grading scale for semester examinations?",
  "What are the placement eligibility conditions and average CTC package?",
  "Are there any institutional scholarships for top academic performers?",
  "What is the minimum attendance required to appear for Semester End Examinations?"
];

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
