const mongoose = require("mongoose");
// const pdfParse = require("pdf-parse").default || require("pdf-parse");
const mammoth = require("mammoth");
const pdfParse = require("pdf-parse"); // <- this should work

const UploadedFile = require('../models/private-resume');
const { buffer } = require('node:stream/consumers');

const allSkills = [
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


function extractSkills(text) {
  const textLower = text.toLowerCase();
  const foundSkills = allSkills.filter(skill =>
    textLower.includes(skill.toLowerCase())
  );
  return [...new Set(foundSkills)];
}



async function extractTextFromResume(req, res) {
  try {
    const id = req.params.id;
    if (!mongoose.isObjectIdOrHexString(id)) return res.sendStatus(404);
    const file = await UploadedFile.findOne({ gridFsId: id, uploadedBy: req.owner._id });
    if (!file) return res.sendStatus(404);
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'privateResumes' });
    const bytes = await buffer(bucket.openDownloadStream(file.gridFsId));
    let text;
    if (file.mimeType === 'application/pdf') {
      text = (await pdfParse(bytes)).text;
    } else if (file.mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      text = (await mammoth.extractRawText({ buffer: bytes })).value;
    } else {
      return res.status(400).json({ message: 'Use PDF or DOCX.' });
    }
    res.json({ success: true, fileId: id, text, skills: extractSkills(text) });
  } catch {
    res.status(500).json({ message: 'Could not read this résumé.' });
  }
}
module.exports = { extractTextFromResume };
