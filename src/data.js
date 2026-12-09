// ✏️ Edit this file to customize your portfolio. The page and the chatbot both read from here.

export const profile = {
  name: 'Keerthivasan R',
  title: 'Frontend Developer',
  company: 'Navabrind IT Solutions',
  yearsOfExperience: '3+',
  tagline: 'I build responsive, accessible React interfaces, from the first wireframe to the shipped screen.',
  statement:
    'Frontend developer with 3+ years of experience building responsive, user-friendly web applications with React.js, JavaScript, TypeScript, HTML5 and CSS3. I build reusable UI components, integrate REST APIs, manage state with Redux, handle data-heavy workflows, and improve performance, accessibility and cross-browser compatibility.',
  stats: [
    { value: '3+', label: 'Years in React' },
    { value: '6', label: 'Projects' },
    { value: 'B.E.', label: 'CSE, 2022' },
  ],
  email: 'keerthivasan17072000@gmail.com',
  socials: [
    { label: 'LinkedIn', href: 'https://linkedin.com/in/keerthivasan-r-38087a220' },
    { label: 'GitHub', href: 'https://github.com/Keerthi17072000' },
  ],
}

export const skills = [
  { group: 'Core', items: ['React.js', 'JavaScript (ES6+)', 'TypeScript', 'HTML5', 'CSS3', 'Redux'] },
  { group: 'UI and layout', items: ['Tailwind CSS', 'Material UI', 'Bootstrap', 'Radix UI', 'Responsive design', 'Accessibility'] },
  { group: 'Tooling, data and quality', items: ['Vite', 'Git and GitHub', 'REST API integration', 'Typesense', 'Performance optimisation', 'Cross-browser compatibility', 'SEO'] },
]

// Short labels for the floating 3D components (18 of them, in this order).
export const skillTags = ['React.js', 'TypeScript', 'JavaScript', 'Redux', 'Tailwind CSS', 'Material UI', 'HTML5', 'CSS3', 'Bootstrap', 'Radix UI', 'Vite', 'REST APIs', 'Git · GitHub', 'Typesense', 'Accessibility', 'Performance', 'Responsive', 'SEO']

// ✏️ Optional: your own picture for any skill card and chip, by skill name. Put the file in public/skills/
// and map it here, for example 'React.js': '/skills/react.svg'. Skills without one use the drawn icon.
export const skillImages = {}

// How I work: one card per step on the 3D carousel. Each step comes from the resume.
export const steps = [
  { title: 'Build the pieces', icon: 'React.js', text: 'Reusable React components, with state managed through Redux and React patterns.' },
  { title: 'Wire the data', icon: 'REST APIs', text: 'REST APIs with loading, validation and error states handled, plus upload, preview, editing and export flows.' },
  { title: 'Fit every screen', icon: 'Responsive', text: 'Responsive layouts with Material UI, Tailwind CSS, Bootstrap and modern CSS, from phone to desktop.' },
  { title: 'Polish and ship', icon: 'Performance', text: 'Usability, performance, accessibility and cross-browser checks, worked through with the team.' },
]

// `screen` picks the interface drawn on the project's 3D screen.
export const projects = [
  {
    id: 'onboarding', screen: 'table', year: 'Frontend development', title: 'Data Onboarding Platform', stack: ['TypeScript', 'React'],
    description: 'Contributed to a data onboarding experience using React and TypeScript. Worked on CSV and file upload flows, data preview and editing, transformation workflows, validation and export-related UI.',
  },
  {
    id: 'ecommerce-nl', screen: 'grid', year: 'Nov 2024 – Sep 2025', title: 'E-commerce Platform · Netherlands', stack: [],
    description: 'Developed frontend features for a Netherlands-based e-commerce platform, including responsive product experiences, API integration and UI enhancements supporting product discovery and ordering.',
  },
  {
    id: 'fresh', screen: 'banner', year: 'Sep 2024 – Oct 2024', title: 'E-commerce · Fresh produce', stack: ['JavaScript', 'HTML', 'CSS'],
    description: 'Built a responsive e-commerce website for ordering fresh vegetables and fruits using HTML, CSS and JavaScript, focusing on a clear, user-friendly shopping experience.',
  },
  {
    id: 'pooja', screen: 'categories', year: 'Jun 2024 – Aug 2024', title: 'E-commerce · Pooja essentials', stack: [],
    description: 'Developed responsive shopping experiences for pooja essentials and religious products, supporting browsing and ordering across mobile, tablet and desktop.',
  },
  {
    id: 'edtech', screen: 'quiz', year: 'Nov 2023 – May 2024', title: 'EdTech Platform', stack: [],
    description: 'Worked on an education platform where college students take tests, earn certifications and explore higher-study opportunities. Focused on responsive UI, accessibility and interactive student experiences.',
  },
  {
    id: 'seo', screen: 'score', year: 'Aug 2023 – Nov 2023', title: 'SEO Analysis Platform', stack: [],
    description: 'Contributed to a web platform for analysing pages for SEO, building responsive interfaces for desktop, tablet and mobile devices.',
  },
]

export const experience = [
  {
    role: 'Frontend Developer',
    company: 'Navabrind IT Solutions Pvt. Ltd.',
    period: 'Aug 2023 – Present',
    points: [
      'Develop and maintain responsive web application interfaces with React.js, JavaScript and TypeScript.',
      'Build reusable components and interactive experiences, with state managed through Redux and React patterns.',
      'Integrate REST APIs and handle data, loading states, validation and error scenarios.',
      'Implement responsive layouts with Material UI, Tailwind CSS, Bootstrap and modern CSS.',
      'Work on data import and transformation: file upload, data preview, editing and export.',
      'Troubleshoot UI issues and improve usability, performance and cross-device compatibility with the team.',
    ],
  },
]

// Shown under Experience and on the 3D timeline.
export const credentials = [
  { when: '2022', label: 'Education', text: 'B.E. Computer Science and Engineering, M.A.M. College of Engineering and Technology · CGPA 7.53' },
  { when: 'Feb 2023', label: 'Certification', text: 'Frontend Developer, Besant Technologies' },
]

// ✏️ Extra facts the chatbot can answer with. Leave a value empty ('' or []) to skip that question.
export const bio = {
  location: 'Perambalur, India',
  education: 'B.E. in Computer Science and Engineering, M.A.M. College of Engineering and Technology, 2022 (CGPA 7.53)',
  certification: 'Frontend Developer, Besant Technologies (February 2023)',
  availability: '',
  languages: [],
  interests: [],
  resume: '', // put a PDF in public/ (for example public/resume.pdf) and set '/resume.pdf' to show the Download CV button
}
