import type { QuizResult, RoadmapWeek } from '../types/models';

const lessons: Record<string, string[]> = {
  'feature engineering': ['Imputing missing values', 'Encoding categories without target leakage', 'Build a preprocessing pipeline and compare validation scores before and after adding two features.'],
  'linear algebra': ['Vectors and dot products', 'Matrix multiplication and dimensions', 'Calculate predictions for three rows by hand, then verify the results with NumPy.'],
  python: ['Functions and data structures', 'Reading and cleaning CSV files', 'Write a script that removes duplicate rows, handles missing values and summarizes each column.'],
  statistics: ['Sampling and bias', 'Confidence intervals', 'Estimate a mean from a sample and explain how its confidence interval changes with sample size.'],
  'data visualization': ['Choosing chart types', 'Labels and scales', 'Create a distribution chart and a comparison chart. Annotate one insight in each.'],
  sql: ['Joins and grouping', 'Window functions', 'Write three queries to rank groups, then verify the totals against the raw rows.'],
  'machine learning': ['Train and validation splits', 'Baseline models and error metrics', 'Compare two models against a baseline on a held-out dataset and explain the errors.'],
  javascript: ['Array transformations', 'Promises and error handling', 'Fetch a dataset and render filtered results with loading and error states.'],
  react: ['Component state', 'Effects and cleanup', 'Build a searchable list with empty and loading states and test keyboard navigation.'],
  'node.js': ['Asynchronous I/O', 'HTTP request handling', 'Build a small JSON API with validation and test a failed request.'],
  express: ['Routing', 'Middleware and error handling', 'Implement two routes and test valid, invalid and unauthorized requests.'],
  mongodb: ['Document design', 'Indexes and queries', 'Design two related collections and compare a query before and after indexing.']
};

export function makePlan(result: Partial<QuizResult>, role: string): RoadmapWeek[] {
  const weak = result.weakSkills || [];
  const medium = result.mediumSkills || [];
  const strong = result.strongSkills || [];
  const priorities = [...new Set([...weak, ...medium, ...strong].filter(Boolean))];
  if (!priorities.length) throw new Error('Missing quiz skills');
  const focus = priorities.slice(0, 6);
  const weeks: RoadmapWeek[] = [];
  for (let i = 0; i < 6; i++) {
    const skill = focus[i % focus.length];
    const repeat = Math.floor(i / focus.length);
    const lesson = lessons[skill.toLowerCase()] || [
      skill + ' fundamentals', 'Common mistakes in ' + skill,
      'Build a small ' + role + ' example using ' + skill + '. Document the input, expected output and one edge case.'
    ];
    const review = repeat === 1 ? 'Rebuild your week ' + (i % focus.length + 1) + ' exercise without notes and test two edge cases.'
      : repeat === 2 ? 'Compare two approaches to the exercise and measure the trade-offs.'
      : repeat === 3 ? 'Diagnose a failing example and add a regression test.'
      : repeat === 4 ? 'Apply the solution to a new input and record its limitations.'
      : 'Explain your approach in a short tutorial and include a reproducible example.';
    weeks.push({ week:i+1, focus_skill:skill,
      learning_topics: repeat ? [skill + ' in practice', 'Testing and review'] : lesson.slice(0,2),
      practice_task:[repeat ? review : lesson[2]] });
  }
  const project = /data scient|data analyst|machine learning/i.test(role)
    ? 'Analyze a public dataset, document the cleaning steps and present a chart with a defensible conclusion.'
    : 'Build a working ' + role + ' portfolio project with a realistic use case, tests and a short demo.';
  const core = (weak.length ? weak : priorities).slice(0,3).join(', ');
  weeks.push({week:7, focus_skill:role + ' project', learning_topics:[core, strong[0] || 'Quality checks'],
    practice_task:[project, 'Demonstrate how you applied ' + core + ' in the project.']});
  weeks.push({week:8, focus_skill:'Review and reassessment', learning_topics:[...new Set([...priorities.slice(6),...weak.slice(0,2),'Portfolio presentation'])],
    practice_task:['Write a README with setup steps, evidence of results and one limitation.',
      'Retake the ' + role + ' quiz and compare your score with your original ' + Math.round((result.accuracy || 0)*100) + '%. Revisit each missed topic.']});
  return weeks;
}
