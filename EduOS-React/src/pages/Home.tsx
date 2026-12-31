import { Link } from 'react-router-dom';
import styles from './Home.module.css';

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={`${styles.container} ${styles.heroGrid}`}>
          <div className={styles.heroLeft}>
            <h1 id="hero-title" className={styles.heroTitle}>
              Turn your learning into a <span className={styles.accent}>clear career roadmap</span>.
            </h1>

            <p className={styles.heroSub}>
              EduOS analyzes your skills, interests, and goals to generate a personalized learning
              roadmap. Discover what to learn, build real projects, and move step-by-step toward
              your dream tech role.
            </p>

            <div className={styles.heroCtas}>
              <Link className={`${styles.btnPrimary} ${styles.btnLg}`} to="/roles" id="cta-start">
                Start Career Quiz
              </Link>
              <a className={styles.btnGhost} href="#how" aria-controls="demo">
                See how it works
              </a>
            </div>

            <div className={styles.trust}>
              <span className={styles.trustCount}>3,000+</span>
              <span className={styles.trustText}>students exploring career paths</span>
            </div>
          </div>

          {/* Demo Card */}
          <div className={styles.heroRight} id="demo" aria-hidden="false">
            <div className={styles.cardSvi}>
              <div className={styles.cardHead}>
                <div>
                  <div className={styles.cardMuted}>Recommended Role</div>
                  <div className={styles.skillName}>
                    Frontend Developer <span className={styles.skillBadge}>Best Match</span>
                  </div>
                </div>

                <div className={styles.svistats}>
                  <div className={`${styles.svichange} ${styles.positive}`}>92%</div>
                  <div className={`${styles.cardMuted} ${styles.small}`}>match</div>
                </div>
              </div>

              {/* Roadmap Preview Chart */}
              <div className={styles.chartWrap} aria-hidden="true">
                <svg className={styles.sparkline} viewBox="0 0 400 120" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#a7f3d0" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#ecfeff" stopOpacity="0.15" />
                    </linearGradient>
                  </defs>

                  <polyline
                    className={styles.sparklinePath}
                    fill="none"
                    stroke="#059669"
                    strokeWidth="3"
                    points="0,80 40,70 80,62 120,54 160,48 200,40 240,35 280,28 320,22 360,18 400,14"
                  />

                  <polyline
                    className={styles.sparklineArea}
                    fill="url(#g1)"
                    points="0,120 0,80 40,70 80,62 120,54 160,48 200,40 240,35 280,28 320,22 360,18 400,14 400,120"
                  />
                </svg>
              </div>

              <div className={styles.cardFoot}>
                <div className={styles.footLeft}>
                  <div className={styles.cardMuted}>Roadmap Duration</div>
                  <div className={styles.footStrong}>12 Weeks</div>
                </div>

                <div className={styles.footRight}>
                  <div className={styles.cardMuted}>Projects Included</div>
                  <div className={styles.footStrong}>8+</div>
                </div>
              </div>
            </div>

            <div className={styles.miniFeatures}>
              <div className={styles.miniCard}>
                <div className={styles.miniTitle}>Recommended Skill</div>
                <div className={styles.miniValue}>
                  React.js <span className={styles.miniChange}>High Demand</span>
                </div>
              </div>

              <div className={styles.miniCard}>
                <div className={styles.miniTitle}>Next Project</div>
                <div className={styles.miniValue}>
                  Portfolio Website <span className={styles.small}>Week 2</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className={`${styles.container} ${styles.how}`} aria-labelledby="how-title">
        <h2 id="how-title" className={styles.sectionTitle}>
          How EduOS works
        </h2>

        <div className={styles.howGrid}>
          <article className={styles.howCard}>
            <div className={styles.howPill}>1</div>
            <h3>Take the skill assessment</h3>
            <p>
              Answer a short quiz about your interests, technical knowledge, and career goals to
              help EduOS understand your strengths.
            </p>
          </article>

          <article className={styles.howCard}>
            <div className={styles.howPill}>2</div>
            <h3>AI analyzes your profile</h3>
            <p>
              Our AI identifies the most suitable career roles and determines the skills you need to
              succeed in that field.
            </p>
          </article>

          <article className={styles.howCard}>
            <div className={styles.howPill}>3</div>
            <h3>Get your personalized roadmap</h3>
            <p>
              Receive a structured learning roadmap with topics, weekly goals, and real projects to
              build your portfolio.
            </p>
          </article>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className={`${styles.container} ${styles.features}`}
        aria-labelledby="features-title"
      >
        <h2 id="features-title" className={styles.sectionTitle}>
          Core features
        </h2>

        <div className={styles.featuresGrid}>
          <div className={styles.feature}>
            <h4>AI Career Matching</h4>
            <p>
              Discover the tech role that best fits your skills and interests using intelligent
              skill analysis.
            </p>
          </div>

          <div className={styles.feature}>
            <h4>Personalized Roadmaps</h4>
            <p>
              Follow a structured learning plan generated specifically for you, week by week.
            </p>
          </div>

          <div className={styles.feature}>
            <h4>Project-based Learning</h4>
            <p>
              Build real projects while learning to strengthen your portfolio and practical
              experience.
            </p>
          </div>

          <div className={styles.feature}>
            <h4>Skill Gap Detection</h4>
            <p>
              Identify missing skills required for your target role and get recommendations to close
              the gap.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={styles.ctaStrip} aria-labelledby="cta-title">
        <div className={`${styles.container} ${styles.ctaInner}`}>
          <div>
            <h3 id="cta-title" className={styles.ctaTitle}>
              Ready to discover your ideal tech career path?
            </h3>

            <p className={styles.muted}>
              Take the EduOS career quiz and get your personalized roadmap today.
            </p>
          </div>

          <div>
            <Link className={styles.btnPrimary} to="/roles">
              Start Career Quiz
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer} role="contentinfo">
        <div className={`${styles.container} ${styles.footerInner}`}>
          <div className={styles.footerBrand}>EduOS</div>

          <div className={styles.footerLinks}>
            <Link to="/about">About</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/contact">Contact</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
