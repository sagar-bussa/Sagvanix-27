// Set to 'CLOSED' to stop accepting registrations.
export const REGISTRATION_STATUS: 'OPEN' | 'CLOSED' = 'OPEN'
export const REGISTRATION_OPEN = REGISTRATION_STATUS === 'OPEN'

// Countdown target: January 29, 2027, 00:00 IST (Asia/Kolkata, UTC+05:30).
export const EVENT_START = new Date('2027-01-29T00:00:00+05:30')

export const FAQS = [
  {
    q: "What is SAGVANIX'27?",
    a: 'A 24-hour hackathon for engineering students to innovate, collaborate and develop solutions to real-world challenges.',
  },
  {
    q: 'When and where?',
    a: 'January 29–30, 2027, at CMR Technical Campus (CMRTC), Hyderabad.',
  },
  { q: 'Is it a 24-hour hackathon?', a: 'Yes, it is a 24-hour innovation and development event.' },
  {
    q: 'What are the tracks?',
    a: 'VLSI FPGA, IoT, Wireless Communication with Resources, Web Development and Mobile Application Development.',
  },
  { q: 'What is the team size?', a: '3 or 4 members per team.' },
  {
    q: 'What is the registration fee?',
    a: 'Registration Fee: ₹399 per head.',
  },
  { q: 'Should participants bring laptops?', a: 'Yes, with the required software installed.' },
  { q: 'Will certificates be provided?', a: 'Yes, to all participants.' },
  {
    q: 'Where is the venue?',
    a: "CMR Technical Campus, Hyderabad. Use the website's Google Maps link for directions.",
    link: { href: '#details', label: 'View venue & directions' },
  },
  {
    q: 'How to contact coordinators?',
    a: "Use the contact details in the website's Coordinators section.",
    link: { href: '#faculty-coordinators', label: 'Go to Coordinators' },
  },
]

export const CONTACT_EMAIL = 'sagvanix@gmail.com'

export const CONTACT_LINKS = [
  {
    label: 'SAGVANIX Instagram',
    href: 'https://www.instagram.com/sagvanix_cmrtc?utm_source=qr&bqrl=MWt2YzZheWM0d3NsYg==',
  },
  { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  { label: 'ECE Department Instagram', href: 'https://www.instagram.com/cmrtc_ece?bqrl=YWZpaTdycHk1MTZz' },
]

export const FEE_PER_HEAD = 399
export const FEE_LABEL = '₹399 PER HEAD'

export const PAYMENT_INSTRUCTIONS =
  'Pay the registration fee of ₹399 per head using the QR code / UPI details provided by the organizing team, then upload the payment screenshot below.'

export const EVENT = {
  name: "SAGVANIX'27",
  type: 'NATIONAL HACKATHON',
  dates: 'JANUARY 29–30, 2027',
  duration: '24 HOURS',
  teamSize: '3–4 MEMBERS',
  fee: FEE_LABEL,
  venueLines: ['CMR Technical Campus (CMRTC),', 'Kandlakoya, Medchal – 501401,', 'Hyderabad, Telangana, India.'],
  venueMapUrl: 'https://www.google.com/maps/search/?api=1&query=CMR+Technical+Campus+Hyderabad+Telangana',
}

export const TAGLINE = 'THINK BEYOND. BUILD THE FUTURE.'
export const TAGLINE_SUPPORT = 'A 24-hour journey of innovation, creativity and engineering excellence.'

export const IMPORTANT_NOTES = [
  'Participants must bring their own laptops with the required software installed.',
  'Certificates will be provided to all participants.',
]

export const FULL_NAME_HINT = 'Enter your full name as it should appear on the certificate.'

export const DOMAINS = [
  {
    name: 'VLSI FPGA',
    desc: 'Design and innovate at the silicon level — from circuit design to chip architecture.',
  },
  {
    name: 'IOT AND EMBEDDED SYSTEMS',
    desc: 'Connect the physical world with smart, sensor-driven, networked solutions.',
  },
  {
    name: 'WIRELESS COMMUNICATION WITH RESOURCES',
    desc: 'Model, simulate and solve complex engineering problems with RESOURCES.',
  },
  {
    name: 'WEB DEVELOPMENT & MOBILE APPLICATION',
    desc: 'Build modern web platforms and mobile applications that scale and delight.',
  },
]

export const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year']

export const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#domains', label: 'Domains' },
  { href: '#schedule', label: 'Schedule' },
  { href: '#details', label: 'Details' },
  { href: '#faculty-coordinators', label: 'Faculty' },
  { href: '#student-coordinators', label: 'Students' },
]

export type ScheduleItem = { title: string; desc?: string }

export const SCHEDULE: { day: string; items: ScheduleItem[] }[] = [
  {
    day: 'JANUARY 29, 2027',
    items: [
      { title: 'Registration & Check-in', desc: 'Team check-in, kit distribution and opening formalities.' },
      { title: 'Opening Ceremony', desc: 'Inauguration, rules briefing and problem statement reveal.' },
      { title: 'Hacking Begins', desc: 'The 24-hour build window starts for all teams.' },
    ],
  },
  {
    day: 'JANUARY 30, 2027',
    items: [
      { title: 'Mid-review', desc: 'Progress checkpoints with the judging panel.' },
      {
        title: 'Hacking Ends & Submissions Close',
        desc: 'All development stops; final submissions are locked.',
      },
      { title: 'CLOSING & PRIZE DISTRIBUTION' },
    ],
  },
]

export const ABOUT = [
  {
    title: "About SAGVANIX'27",
    body: "SAGVANIX'27 is a National Level Hackathon organized by the Department of Electronics and Communication Engineering, CMR Technical Campus. It brings together bright minds from across the country to innovate, build and present solutions on a common platform across cutting-edge technology domains.",
  },
  {
    title: 'About CMR Technical Campus',
    body: 'CMR Technical Campus, located at Kandlakoya, Medchal, Hyderabad, Telangana, is committed to excellence in technical education, research and innovation. The campus fosters an environment that encourages students to think critically, collaborate and transform ideas into impactful real-world solutions.',
  },
  {
    title: 'About ECE Department',
    body: 'The Department of Electronics and Communication Engineering at CMR Technical Campus is a hub of learning in electronics, communication, embedded systems, VLSI and allied technologies. With experienced faculty, modern laboratories and a strong research culture, the department nurtures industry-ready engineers and innovators.',
  },
]

export const FACULTY_COORDINATORS = [
  { name: 'M. SRAVANTHI', phone: '9705878507' },
  { name: 'Md. ABDUL NAQI', phone: '9948484412' },
]

export const STUDENT_COORDINATORS = [
  { name: 'SHAIK SALEEM', phone: '8978162416' },
  { name: 'M. ANUSHA', phone: '7207124930' },
  { name: 'G. R. VARSHA', phone: '9391672163' },
  { name: 'R. ESHWARAPRASAD', phone: '7815992863' },
]

export function initials(name: string) {
  return name
    .split(' ')
    .filter((part) => /[A-Za-z]/.test(part[0] ?? ''))
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
}
