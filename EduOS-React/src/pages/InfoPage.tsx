import { Link } from 'react-router-dom';

const pages = {
  about: {
    title:'About EduOS',
    intro:'EduOS helps you choose a career path, check your skills and plan what to practice next.',
    sections:[
      ['Start with a quiz','Pick a career role and answer ten questions. Your results guide an eight-week study plan.'],
      ['Compare your resume','Career Insights matches skill names in your resume to role requirements. The match and growth scores are estimates for planning, not hiring predictions.']
    ]
  },
  privacy:{
    title:'Privacy in EduOS',
    intro:'Your account, resume files and quiz attempts use different forms of storage.',
    sections:[
      ['Account and resume data','Registration details, password hashes and uploaded documents are stored in the configured MongoDB database. The private file API checks your account before listing or opening a document.'],
      ['Quizzes and analysis','Signed-in quiz attempts are recorded under your account. Working quiz results and roadmaps use browser session storage. Skills are sent to the configured analysis service.'],
      ['Copilot','Questions you submit to Copilot are sent to Groq. Keep passwords, contact details and other private information out of your prompts.']
    ]
  },
  contact:{
    title:'Contact the project team',
    intro:'Use the EduOS project on GitHub to report a problem or suggest an improvement.',
    sections:[['Reporting a bug','Include the page, what you tried and what happened. Remove names, resumes, passwords and other private information before posting publicly.']]
  }
};

export default function InfoPage({page}:{page:keyof typeof pages}) {
  const info=pages[page];
  return <main style={{maxWidth:760,margin:'40px auto',padding:'0 24px',lineHeight:1.65,color:'#17375d'}}>
    <h1>{info.title}</h1><p>{info.intro}</p>
    {info.sections.map(([heading,body])=><section key={heading} style={{margin:'22px 0'}}>
      <h2>{heading}</h2><p>{body}</p>
    </section>)}
    {page==='contact' && <p><a style={{textDecoration:'underline'}} href="https://github.com/Jatin0650n-12/EDUOS" target="_blank" rel="noreferrer">Open EduOS on GitHub ↗</a></p>}
    <Link to="/" style={{color:'#1857bd',display:'inline-block',marginTop:24}}>← Back home</Link>
  </main>;
}
