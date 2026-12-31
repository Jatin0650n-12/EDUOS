import { useState } from 'react';
import styles from './ViewBestResources.module.css';

const library = [
  ["Python","The Python tutorial","Practice functions, loops and data structures with short examples.","https://docs.python.org/3/tutorial/"],
  ["pandas","Working with tables","Read a CSV, filter rows and calculate summary statistics.","https://pandas.pydata.org/docs/getting_started/intro_tutorials/"],
  ["scikit-learn","Your first prediction model","Train a model and evaluate it on a separate test set.","https://scikit-learn.org/stable/getting_started.html"],
  ["MDN","Web development fundamentals","Build accessible pages with HTML, CSS and JavaScript.","https://developer.mozilla.org/en-US/docs/Learn_web_development"],
  ["React","Learn React","Build interactive components and manage state across a page.","https://react.dev/learn"],
  ["TypeScript","The TypeScript handbook","Add types to JavaScript and catch mistakes before runtime.","https://www.typescriptlang.org/docs/handbook/intro.html"],
  ["Node.js","Introduction to Node.js","Run JavaScript on the server and handle HTTP requests.","https://nodejs.org/en/learn/getting-started/introduction-to-nodejs"],
  ["Express","Build an Express server","Create a route and return a response from a local server.","https://expressjs.com/en/starter/hello-world.html"],
  ["PostgreSQL","SQL and relational databases","Create tables, join records and summarize data with SQL.","https://www.postgresql.org/docs/current/tutorial.html"],
  ["University of Helsinki","Full Stack Open","Connect a React interface to an API and test the application.","https://fullstackopen.com/en/"],
  ["Google","Machine Learning Crash Course","Work through regression, classification and model evaluation.","https://developers.google.com/machine-learning/crash-course"],
  ["PyTorch","Neural network basics","Load data, build a network and run a training loop.","https://pytorch.org/tutorials/beginner/basics/intro.html"],
  ["Matplotlib","Visualize data with Python","Create charts, label axes and compare several plots.","https://matplotlib.org/stable/users/explain/quick_start.html"],
  ["Docker","Getting started with Docker","Package an application and run it in a container.","https://docs.docker.com/get-started/"],
  ["Kubernetes","Kubernetes basics","Deploy, scale and update a containerized application.","https://kubernetes.io/docs/tutorials/kubernetes-basics/"],
  ["GitHub","Automate with GitHub Actions","Run your first workflow and inspect the results of each job.","https://docs.github.com/en/actions/get-started/quickstart"],
  ["HashiCorp","Terraform on AWS","Learn how to describe cloud infrastructure in code. AWS usage may cost money.","https://developer.hashicorp.com/terraform/tutorials/aws-get-started"],
  ["Google Cloud","Cloud platform essentials","Explore projects, services and ways to manage cloud resources.","https://cloud.google.com/docs/get-started"]
] as const;

const tracks: Record<string,number[]> = {
  'Data Scientist':[0,1,2],
  'Frontend Developer':[3,4,5],
  'Backend Developer':[6,7,8],
  'Full Stack Developer':[4,7,9],
  'Machine Learning Engineer':[10,2,11],
  'Data Analyst':[8,1,12],
  'DevOps Engineer':[13,15,14],
  'Cloud Engineer':[17,13,16]
};

export default function ViewBestResources() {
  const [role,setRole] = useState('Data Scientist');
  return <main className={styles.page}>
    <div className={styles.wrap}>
      <h1>Learning resources</h1>
      <p>Choose a role to find tutorials, courses and hands-on guides.</p>
      <section className={styles.picker}>
        <label htmlFor="jobRole">Career role</label>
        <select id="jobRole" value={role} onChange={e=>setRole(e.target.value)}>
          {Object.keys(tracks).map(name=><option key={name}>{name}</option>)}
        </select>
      </section>
      <section aria-live="polite">
        <h2>{role} <span>3 resources</span></h2>
        <div className={styles.grid}>
          {tracks[role].map((id,i)=>{
            const [source,title,description,url] = library[id];
            return <a key={url} href={url} target="_blank" rel="noopener noreferrer">
              <div className={styles.source}><span>0{i+1}</span>{source}</div>
              <h3>{title}</h3>
              <p>{description}</p>
              <strong>Open resource <span aria-hidden="true">↗</span></strong>
            </a>
          })}
        </div>
      </section>
    </div>
  </main>;
}
