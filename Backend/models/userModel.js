const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const validator = require('validator')

const userSchema = new mongoose.Schema({
    name : {
        type : String,
        required : [true,'User must have a name']
    },
    email : {
        type : String,
        required:[true,'User must have an email']
    },
    password : {
        type : String,
        required : [true,'please enter a password'],
        minLength : 8,
        select : false
    },
    passwordConfirm : {
        type : String,
        required : [true,'Please confirm your password'],
        validate : {
        validator : function (el){
            return el === this.password
        },
        message : 'The passwords do not match'
       }
    },
    role : {
        type : String,
        enum : ['user','admin','owner']
    },
   
},{
    toJSON : {virtuals : true},
    toObject : {virtuals : true}
   }
)


userSchema.virtual('pastOrder',{
    ref : 'Order',
    localField : '_id', //compare if order.user = user._id
    foreignField : 'user' //this is in the Order model
})

userSchema.pre('save',async function (next){
   if(!this.isModified('password')) return next()

  this.password = await bcrypt.hash(this.password,12)

  this.passwordConfirm = undefined;

  next()
})

userSchema.methods.correctPassword = async function (candidatePassword,userPassword) {
    return await bcrypt.compare(candidatePassword,userPassword)
}

const User = mongoose.model('User',userSchema)

module.exports = User;