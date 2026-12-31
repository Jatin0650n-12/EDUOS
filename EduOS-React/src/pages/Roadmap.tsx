import { quizSession } from '../services/quizSession';
import { useState } from 'react';
import type { RoadmapWeek } from '../types/models';
import styles from './Roadmap.module.css';

export default function Roadmap() {
  const [roadmapData] = useState<RoadmapWeek[]>(() => {
    try {
      const stored = quizSession.getItem('eduosPlan');
      if (!stored) return [];
      const apiResponse = JSON.parse(stored) as { roadmap?: RoadmapWeek[] };
      return apiResponse.roadmap || [];
    } catch {
      return [];
    }
  });

  if (!roadmapData.length) return <main className={styles.roadmapContainer}><a href="/result">Return to quiz results to generate your plan</a></main>;

  return (
    <div className={styles.roadmapContainer}>
      <h1 className={styles.title}>Your Learning Roadmap</h1>

      <div className={styles.weeksWrapper}>
        {roadmapData.map((week, idx) => (
          <div key={week.week ?? idx} className={styles.weekCard}>
            <div className={styles.weekHeader}>
              <h2>Week {week.week}</h2>
              <span className={styles.skillBadge}>{week.focus_skill}</span>
            </div>

            <div className={styles.section}>
              <h3>📚 Topics</h3>
              <ul className={styles.topics}>
                {(week.learning_topics || []).map((topic, tIdx) => (
                  <li key={tIdx}>
                    {typeof topic === 'object' && topic !== null && topic.topic ? (
                      <>
                        <b>{topic.topic}</b>
                        <p className={styles.topicDesc}>{topic.description}</p>
                      </>
                    ) : (
                      String(topic)
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.section}>
              <h3>💻 Practice Tasks</h3>
              {(week.practice_task || []).map((task, taskIdx) => (
                <div key={taskIdx} className={styles.taskCard}>
                  {typeof task === 'object' && task !== null && task.title ? (
                    <>
                      <h4>{task.title}</h4>
                      <p>{task.details}</p>
                    </>
                  ) : (
                    <p>{String(task)}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
