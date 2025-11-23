const jwt = require('jsonwebtoken')
const User = require('../models/userModel')

async function protect(req,res,next){
    try{

        const token = req.cookies.jwt

        if(!token){
           return res.status(401).json({
                status : 'fail',
                message : 'You are not logged in'
            })
        }

    const decoded = jwt.verify(token,process.env.JWT_SECRET)
    console.log('decoded token',decoded)
    const currentUser = await User.findById(decoded.id)

    if(!currentUser){
       return res.status(401).json({
            status : 'fail',
            message : 'The user belonging to this token no longer exists'
        })
    }
    req.user = currentUser
    next()
        
    }catch(err){
        res.status(401).json(
            {
                status : 'fail',
                message : "Invalid token,please login again"
            }
        )

    }

}

module.exports = protect;