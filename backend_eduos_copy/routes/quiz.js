const router = require('express').Router();
const {randomInt} = require('node:crypto');
const roles = require('../eduOS-dataset/role_skills.json');
const questions = require('../eduOS-dataset/questions.json');
const QuizAttempt = require('../models/QuizAttempt');
const requireAccount = require('../middlewares/resume-owner');

function shuffled(values) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const banks = new Map(roles.map(({role, skills}) => [role,
  questions.map((q,i)=>({...q, _id:String(i)})).filter(q=>skills.includes(q.skill))
]));

router.use(requireAccount);
router.get('/:role', (req,res) => {
  const bank = banks.get(req.params.role);
  if (!bank?.length) return res.status(404).json({message:'No questions for this role.'});
  res.set('Cache-Control','no-store');
  res.json(shuffled(bank).slice(0,10).map(({_id,question,options}) =>
    ({_id,question,options:shuffled(options)})));
});

router.post('/submit', async (req,res) => {
  const {role,responses} = req.body || {};
  const bank = banks.get(role);
  if (!bank || !Array.isArray(responses) || responses.length !== Math.min(10,bank.length))
    return res.status(400).json({message:'Please start a new quiz.'});
  const seen = new Set(), stats = new Map(), details = [];
  for (const item of responses) {
    const q = bank.find(x=>x._id===item?.questionId);
    if (!q || seen.has(q._id) || !q.options.includes(item.selected) ||
      !Number.isFinite(item.responseTime) || item.responseTime < 0)
      return res.status(400).json({message:'Invalid quiz response.'});
    seen.add(q._id);
    const correct = q.answer === item.selected;
    const score = stats.get(q.skill) || {hits:0,total:0};
    score.hits += Number(correct);
    score.total++;
    stats.set(q.skill,score);
    details.push({skill:q.skill, correct, responseTime:item.responseTime});
  }
  const result = {role,accuracy:details.filter(x=>x.correct).length/details.length,
    avgResponseTime:details.reduce((sum,x)=>sum+x.responseTime,0)/details.length,
    strongSkills:[],mediumSkills:[],weakSkills:[]};
  for (const [skill,{hits,total}] of stats) {
    const ratio=hits/total;
    result[ratio>=0.75?'strongSkills':ratio<=0.4?'weakSkills':'mediumSkills'].push(skill);
  }
  if (req.owner) await QuizAttempt.create({...result,userId:String(req.owner._id),responses:details});
  res.json(result);
});
module.exports = router;
