import catalog from './roles.json';
const allSkills = [
  ...Object.values(catalog).flatMap(role => role.required_skills).filter(s => !['Express','REST APIs','NLP'].includes(s)),
  // 🧑‍💻 Programming Languages
  "C", "C++", "C#", "Java", "JavaScript", "TypeScript", "Python",
  "Go", "Ruby", "PHP", "Swift", "Kotlin", "Rust", "Perl", "Scala",
  "R", "MATLAB", "SQL", "NoSQL",

  // 🧠 Frontend Frameworks & Libraries
  "React", "Angular", "Vue.js", "Next.js", "Nuxt.js", "Svelte", "jQuery",
  "Bootstrap", "Tailwind CSS", "Material UI", "Redux",

  // ⚙️ Backend Frameworks
  "Node.js", "Express.js", "NestJS", "Spring Boot", "Django", "Flask",
  "FastAPI", "Laravel", "Ruby on Rails", "ASP.NET", "Koa", "Hapi",

  // ☁️ Cloud / DevOps / CI-CD
  "AWS", "Azure", "Google Cloud", "GCP", "Docker", "Kubernetes",
  "Jenkins", "GitHub Actions", "Terraform", "Ansible", "CircleCI",
  "Heroku", "DigitalOcean", "CI/CD", "Linux", "Nginx", "Apache",

  // 🗃️ Databases
  "MongoDB", "MySQL", "PostgreSQL", "SQLite", "Firebase", "DynamoDB",
  "Redis", "Oracle", "Cassandra", "Elasticsearch", "MariaDB",

  // 📊 Data Science / Machine Learning / AI
  "Pandas", "NumPy", "Matplotlib", "Scikit-learn", "TensorFlow",
  "PyTorch", "Keras", "OpenCV", "Hugging Face", "Natural Language Processing",
  "Computer Vision", "Deep Learning", "Machine Learning", "Data Analysis",
  "Data Visualization", "Data Mining", "Statistics",

  // 🧩 Tools & Version Control
  "Git", "GitHub", "GitLab", "Bitbucket", "VS Code", "IntelliJ",
  "Eclipse", "JIRA", "Confluence", "Postman", "Figma", "Notion",
  "Slack", "Trello", "Agile", "Scrum", "Kanban",

  // 🧱 Testing Frameworks
  "Jest", "Mocha", "Chai", "Cypress", "Selenium", "JUnit", "PyTest",
  "Postman Testing", "Unit Testing", "Integration Testing",

  // 🌐 Other Tech
  "REST API", "GraphQL", "Microservices", "WebSockets", "JSON", "XML",
  "OAuth", "JWT", "Authentication", "Authorization", "CI/CD Pipeline",
  "System Design", "Software Architecture", "Design Patterns",

  // 💡 Soft Skills
  "Communication", "Leadership", "Teamwork", "Problem Solving",
  "Critical Thinking", "Time Management", "Adaptability", "Collaboration",
  "Creativity", "Analytical Skills"
];

const aliases: Record<string, string[]> = {
  TensorFlow: ['TF'],
  React: ['React.js','ReactJS'], 'Node.js': ['NodeJS'], 'Express.js': ['ExpressJS','Express JS','Express'],
  'Next.js': ['NextJS'], 'Vue.js': ['VueJS'], JavaScript: ['JS'], TypeScript: ['TS'],
  HTML: ['HTML5'], CSS: ['CSS3'], 'REST API': ['REST APIs','RESTful APIs','RESTful API'],
  'Machine Learning': ['ML'], 'Natural Language Processing': ['NLP'],
  'Scikit-learn': ['sklearn'], 'Tailwind CSS': ['TailwindCSS'], Go: ['Golang'],
  'Object-Oriented Programming': ['OOP','OOPs'], 'Data Structures and Algorithms': ['DSA'],
  'Power BI': ['PowerBI'], 'React Native': [], 'Spring': [], 'Excel': [], 'Tableau': [],
  'Random Forest': ['Random Forests'], 'TF-IDF': ['TFIDF', 'TF IDF'], 'Cosine Similarity': [],
  'Generative AI': ['GenAI'], 'Groq API': [], Render: [], Vercel: [],
  'DBMS': [], 'Vite': [], 'AI': ['Artificial Intelligence']
};

export function extractSkills(raw: string): string[] {
  const text = raw.normalize('NFKC').replace(/https?:\/\/\S+|\S+@\S+/gi, ' ')
    .replace(/\s+/g, ' ').replace(/([a-z])\. (?=js\b)/gi, '$1.');
  return [...new Set([...allSkills, ...Object.keys(aliases)])].filter(skill =>
    [skill, ...(aliases[skill] ?? [])].some(term => {
      const escaped = term.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
      const flags = ['C','R','Go','JS','TS','ML','AI','Express','Spring','Excel','Render'].includes(term) ? 'u' : 'iu';
      const suffix = term === 'C' ? '(?![+#]|\\.\\s*[A-Z]|\\s*:\\\\)' : term === 'R' ? '(?!&D)' : '';
      return new RegExp('(?:^|[^\\p{L}\\p{N}_])' + escaped + suffix + '(?![\\p{L}\\p{N}_])', flags).test(text);
    })
  );
}
export function roleSkills(skills: string[], endpoint: 'gap' | 'growth' = 'gap'): string[] {
  const rest = endpoint === 'growth' ? 'REST API' : 'REST APIs';
  const labels = new Map([
    ['express', 'Express'], ['expressjs', 'Express'], ['nodejs', 'Node.js'],
    ['restapi', rest], ['restapis', rest],
    ['restfulapi', rest], ['restfulapis', rest],
    ['reactjs', 'React'], ['naturallanguageprocessing', 'NLP']
  ]);
  return [...new Set(skills.map(skill =>
    labels.get(skill.toLowerCase().replace(/[.\s-]/g, '')) ?? skill.trim()
  ))];
}
