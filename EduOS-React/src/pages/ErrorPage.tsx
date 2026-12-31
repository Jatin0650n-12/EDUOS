import { Link } from 'react-router-dom';
export default function ErrorPage() {
  return <main style={{padding:50,textAlign:'center'}}><h1>Page not found</h1><Link to="/">Return to EduOS</Link></main>;
}
