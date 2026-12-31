const mongoose = require('mongoose')
const {User} = require('../models/authModel')
const bcrypt = require('bcryptjs');
const jwt  = require('jsonwebtoken');
require('dotenv').config()



const register = async (req, res) => {
    const {email, name, password, phone, username} = req.body || {};
    if (![email,name,password,phone,username].every(v => typeof v === 'string' && v.trim()) ||
        username.trim().length < 3 || password.length < 6 || !/^\d{10,15}$/.test(phone) ||
        !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
        return res.status(400).json({success:false,message:'Check your registration details.'});
    }
    const duplicate = () => res.status(409).json({success:false,message:'Username or email already in use.'});
    try {
        const values = [email.trim(),username.trim()];
        if (await User.exists({$or:[{email:{$in:values}},{username:{$in:values}}]})
            .collation({locale:'en',strength:2})) return duplicate();
        await User.create({ username:username.trim(), email:email.trim().toLowerCase(), name:name.trim(),
            phone, role:'user', password:await bcrypt.hash(password,10) });
        return res.status(201).json({success:true,message:'Account created.'});
    } catch (err) {
        if (err.code === 11000) return duplicate();
        return res.status(500).json({success:false,message:'Could not create account.'});
    }
};

const login = async (req, res) => {
    try {
        const { username, email, password } = req.body || {};
        const identifier = username ?? email;
        if (typeof identifier !== 'string' || !identifier.trim() ||
            typeof password !== 'string' || !password) {
            return res.status(400).json({ success: false, message: 'Enter your email or username and password.' });
        }

        const value = identifier.trim();
        // Preserve exact usernames, including existing email-shaped usernames.
        let userexists = await User.findOne({ username: value });
        if (!userexists && value.includes('@')) {
            userexists = await User.findOne({ email: value });
            if (!userexists) {
                const matches = await User.find({ email: value })
                    .collation({ locale: 'en', strength: 2 }).limit(2);
                if (matches.length === 1) userexists = matches[0];
            }
        }
        const rejectLogin = () => res.status(401).json({
            success: false, message: 'Incorrect email, username or password.'
        });
        if (!userexists) return rejectLogin();

        const checkPass = await bcrypt.compare(password, userexists.password);

        if (checkPass) {
             const accessToken = jwt.sign({
                userId : userexists._id,
                username : userexists.username,
                role : userexists.role

             } , process.env.JWT_SECRET_KEY , {
                expiresIn : '60m'
             })
            return res.status(200).json({
                success: true,
                message: 'logged in',
                data : accessToken
            });
        }

        return rejectLogin();
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Login unavailable. Please try again.' });
    }
};

const decodeToken = async(req,res)=>{
    //const authHeader = req.header['authorization'];
    const token = req.headers['authorization'];


    if(!token){
        return res.status(401).json({
            success : false,
            message : 'Token Invalid'
        })
    }

    try{
        const decodeTok = jwt.verify(token,process.env.JWT_SECRET_KEY);
        return res.status(200).json({
            success : true,
            message : 'Token decoded successfully',
            data : decodeTok
        })
    }catch(error){
        return res.status(500).json({
            success : false,
            message : 'Something went wrong'
        })
    }
}

const changePass = async(req,res)=>{
    const {oldPass , newPass} = req.body;

    if(!oldPass || !newPass){
        return res.status(404).json({
            success : false,
            message : 'Missing Old or New Password'
        });
    }

    const userId = req.userInfo.userId;
    const findUser = await User.findById(userId);

    if(!findUser){
        return res.status(404).json({
            success : false,
            message : 'User not found'
        })
    }

    

    const salt = await bcrypt.genSalt(10);
    //const hashedPass = await bcrypt.hash(oldPass,salt);
    const hashedPass1 = await bcrypt.hash(newPass,salt);
    const checkOldPass = await bcrypt.compare(oldPass , findUser.password);

    if(!checkOldPass){
        return res.status(400).json({
            success : true,
            message : 'Old password is not correct'
        })
    }

    findUser.password = hashedPass1;
    await findUser.save();

    res.status(200).json({
        success : true,
        message : 'Password changed successfully'
    })

}

module.exports = {register , login , decodeToken,changePass}