/**
 * Question Preprocessing and Normalization
 */

const normalizeQuery = (query) => {
  if (!query || typeof query !== 'string') return '';
  return query
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[\x00-\x1F\x7F]/g, '');
};

const extractFiltersFromQuery = (query, requestedFilters = {}) => {
  const normalized = normalizeQuery(query).toLowerCase();
  const filters = { ...requestedFilters };

  // Detect department hints if not explicitly provided
  if (!filters.department || filters.department === 'All') {
    if (normalized.includes('computer science and design') || normalized.includes('csd')) {
      filters.department = 'Computer Science and Design';
    } else if (normalized.includes('computer science') || normalized.includes('cse')) {
      filters.department = 'Computer Science';
    } else if (normalized.includes('information science') || normalized.includes('ise')) {
      filters.department = 'Information Science';
    } else if (normalized.includes('electronics') || normalized.includes('ece')) {
      filters.department = 'Electronics';
    } else if (normalized.includes('mechanical')) {
      filters.department = 'Mechanical';
    } else if (normalized.includes('civil')) {
      filters.department = 'Civil';
    }
  }

  // Detect category hints
  if (!filters.category || filters.category === 'General') {
    if (normalized.includes('hostel') || normalized.includes('mess') || normalized.includes('accommodation')) {
      filters.category = 'Hostel';
    } else if (normalized.includes('fee') || normalized.includes('admission') || normalized.includes('eligibility') || normalized.includes('cutoff')) {
      filters.category = 'Admissions';
    } else if (normalized.includes('exam') || normalized.includes('grade') || normalized.includes('cgpa') || normalized.includes('sgpa') || normalized.includes('evaluation')) {
      filters.category = 'Examination';
    } else if (normalized.includes('placement') || normalized.includes('package') || normalized.includes('internship') || normalized.includes('recruiter')) {
      filters.category = 'Placements';
    } else if (normalized.includes('scholarship') || normalized.includes('financial aid') || normalized.includes('concession')) {
      filters.category = 'Scholarships';
    } else if (normalized.includes('library') || normalized.includes('book') || normalized.includes('journal')) {
      filters.category = 'Library';
    } else if (normalized.includes('club') || normalized.includes('cultural') || normalized.includes('sport') || normalized.includes('fest')) {
      filters.category = 'Clubs';
    }
  }

  return {
    cleanedQuery: normalizeQuery(query),
    filters
  };
};

module.exports = {
  normalizeQuery,
  extractFiltersFromQuery
};
