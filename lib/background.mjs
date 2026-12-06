// The optional background questions, one list for the browser and the
// server. The server keeps a value only if it is on its list; anything
// else, including a blank "Prefer not to say", is stored as null.
export const BACKGROUND = {
  experience: ['Fewer than 50', '51 to 100', '101 to 150', '151 to 200', 'More than 200'],
  role: ['Manager or executive', 'Professional', 'Sales or customer support', 'Service or support',
    'Administrative or clerical', 'Operations or trades', 'Technician or specialist', 'Student', 'Other'],
  age_band: ['16 to 24', '25 to 34', '35 to 44', '45 to 50', 'Over 50'],
  gender: ['Female', 'Male', 'Another way'],
  english_first: ['Yes', 'No'],
  region: ['Europe', 'North or Central America', 'South America', 'Asia', 'Middle East', 'Africa',
    'Australia or New Zealand', 'Other'],
};

export function cleanBackground(input) {
  const out = {};
  for (const [field, allowed] of Object.entries(BACKGROUND)) {
    const v = input && typeof input[field] === 'string' ? input[field] : null;
    out[field] = allowed.includes(v) ? v : null;
  }
  return out;
}
