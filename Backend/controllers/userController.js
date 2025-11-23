const User = require('../models/userModel')
const signToken = require('../utils/jwt')


async function signUp(req,res){

    try{
        const{name,email,role,password,passwordConfirm} = req.body

        const user = await  User.create({
            name,
            email,
            role,
            password,
            passwordConfirm

        })

        const token = signToken(user._id)

        res.cookie('jwt',token,{
            httpOnly : true,
            secure : false,
            sameSite : 'lax',
            expires : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
        })

        res.status(201).json({
            status : 'success',
            token,
            user : {
                id : user._id,
               name : user.name,
               email : user.email,
               role : user.role
            }
        })

    }catch(err){
        res.status(400).json({
            status : 'fail',
            message : err.message
            
        })

    }

    

}

async function Login(req,res) {
    try{
        const {email,password} = req.body 

        if(!email || !password){
            return res.status(400).json({
                status : 'fail',
                message : 'Please provide your email or password'
            })
        }

        const user = await User.findOne({email}).select('+password')

        if(!user || !(await user.correctPassword(password,user.password))){
            return res.status(400).json({
                status : 'fail',
                message : 'Invalid email or password'
            })
        }

        const token = signToken(user._id)

        res.cookie('jwt',token,{
            httpOnly : true,
            secure : false,
            sameSite : 'lax',
            expires : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
        })

      res.status(200).json({
        status : 'success',
        token
      })

    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }
}

module.exports = {Login,signUp}