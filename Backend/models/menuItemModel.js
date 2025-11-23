const mongoose = require('mongoose')

const menuitemSchema = new mongoose.Schema({
    name : {
        type : String,
        required : [true,'A menu item must have a name']
    },
    price : {
        type : Number,
        required : [true,'A menu item must have a price']
    },
    restaurant : {
        type : mongoose.Schema.ObjectId,
        ref : 'Restaurant',
        required : [true,'A menu item must belong to a restaurant']
    },
    category : {
        type : String,
        enum : ["Main", "Drink", "Snack", "Dessert"]
    },
    description : {
        type : String,
        required : [true,'A menu item must have a description']
    },
    image : {
        type : String,
        required : [true,'A menu item must have an image']
    }
})

const MenuItem = mongoose.model('MenuItem',menuitemSchema)
module.exports = MenuItem