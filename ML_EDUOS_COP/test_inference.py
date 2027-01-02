import unittest
from unittest.mock import patch

from app import app, career_data


class ModelTests(unittest.TestCase):
    def post(self, path, skills, role='Data Scientist'):
        with patch.dict(app.before_request_funcs, {None: []}):
            response = app.test_client().post(path, json=dict(skills=skills, target_role=role))
        self.assertEqual(response.status_code, 200)
        return response.get_json()

    def test_classifier(self):
        result = self.post('/predict-career', ['Python', 'SQL', 'Pandas', 'Machine Learning'])
        self.assertEqual(result['method'], 'random_forest')
        self.assertEqual(len(result['top_roles']), 3)
        self.assertEqual(result['predicted_role'], result['top_roles'][0]['role'])
        self.assertEqual(self.post('/predict-career', ['unknown'])['top_roles'], [])

    def test_index(self):
        result = self.post('/recommend-skills', ['Python'])
        self.assertEqual(result['method'], 'faiss')
        self.assertIn('Pandas', result['recommended_skills'])
        self.assertNotIn('Python', result['recommended_skills'])

    def test_weighted_gap(self):
        result = self.post('/api/skills/gap', ['Python'])
        self.assertEqual(result['readiness_percentage'], round(900 / 62, 2))

    def test_regression(self):
        skills = career_data['Data Scientist']['required_skills']
        result = self.post('/forecast-growth', skills)
        self.assertTrue(result['role_encoded'])
        self.assertEqual(result['job_ready_in_months'], 1)
        self.assertGreater(result['career_readiness_score'], 0)
        self.assertFalse(self.post('/forecast-growth', skills, 'IoT Engineer')['role_encoded'])
