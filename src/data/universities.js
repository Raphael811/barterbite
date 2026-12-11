// Nigerian universities supported by the campus marketplace.
// `id` is the stable value stored on shops, products and orders.
export const universities = [
  { id: 'unilag', name: 'University of Lagos', short: 'UNILAG', city: 'Akoka', state: 'Lagos' },
  { id: 'ui', name: 'University of Ibadan', short: 'UI', city: 'Ibadan', state: 'Oyo' },
  { id: 'oau', name: 'Obafemi Awolowo University', short: 'OAU', city: 'Ile-Ife', state: 'Osun' },
  { id: 'unn', name: 'University of Nigeria, Nsukka', short: 'UNN', city: 'Nsukka', state: 'Enugu' },
  { id: 'uniben', name: 'University of Benin', short: 'UNIBEN', city: 'Benin City', state: 'Edo' },
  { id: 'uniport', name: 'University of Port Harcourt', short: 'UNIPORT', city: 'Port Harcourt', state: 'Rivers' },
  { id: 'abu', name: 'Ahmadu Bello University', short: 'ABU', city: 'Zaria', state: 'Kaduna' },
  { id: 'unilorin', name: 'University of Ilorin', short: 'UNILORIN', city: 'Ilorin', state: 'Kwara' },
  { id: 'lasu', name: 'Lagos State University', short: 'LASU', city: 'Ojo', state: 'Lagos' },
  { id: 'futa', name: 'Federal University of Technology, Akure', short: 'FUTA', city: 'Akure', state: 'Ondo' },
  { id: 'uniabuja', name: 'University of Abuja', short: 'UNIABUJA', city: 'Gwagwalada', state: 'FCT' },
  { id: 'unijos', name: 'University of Jos', short: 'UNIJOS', city: 'Jos', state: 'Plateau' },
  { id: 'unical', name: 'University of Calabar', short: 'UNICAL', city: 'Calabar', state: 'Cross River' },
  { id: 'buk', name: 'Bayero University Kano', short: 'BUK', city: 'Kano', state: 'Kano' },
  { id: 'eksu', name: 'Ekiti State University', short: 'EKSU', city: 'Ado-Ekiti', state: 'Ekiti' },
  { id: 'delsu', name: 'Delta State University', short: 'DELSU', city: 'Abraka', state: 'Delta' },
  { id: 'fuoye', name: 'Federal University Oye-Ekiti', short: 'FUOYE', city: 'Oye-Ekiti', state: 'Ekiti' },
  { id: 'noun', name: 'National Open University of Nigeria', short: 'NOUN', city: 'Abuja', state: 'FCT' },
];

// Suggested pickup spots shown when a seller sets up a shop.
export const campusSpots = [
  'Main Gate',
  'Student Union Building',
  'Main Library',
  'Faculty Area',
  'Male Hostel',
  'Female Hostel',
  'New Hall',
  'Old Hall',
  'Cafeteria',
  'Sports Complex',
  'School Gate',
];

export const getUniversity = (id) => universities.find((university) => university.id === id);
