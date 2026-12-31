const jwt = require('jsonwebtoken');
const { User } = require('../models/authModel');

module.exports = async function resumeOwner(req, res, next) {
  res.set('Cache-Control', 'private, no-store');
  const token = /^Bearer (\S+)$/i.exec(req.get('authorization') || '')?.[1];
  const deny = () => res.status(401).json({ message: 'Please sign in again.' });
  if (!token) return deny();
  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET_KEY, { algorithms: ['HS256'] });
  } catch { return deny(); }
  if (!claims.exp || typeof claims.userId !== 'string' || !/^[a-f0-9]{24}$/i.test(claims.userId)) return deny();
  try {
    const owner = await User.findById(claims.userId).select('username').lean();
    if (!owner) return deny();
    req.owner = owner;
  } catch { return res.status(503).json({ message: 'Account lookup unavailable.' }); }
  next();
};
