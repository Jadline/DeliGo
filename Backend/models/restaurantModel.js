const mongoose = require('mongoose')

const restaurantSchema = new mongoose.Schema({
    name : {
        type : String,
        required : [true,'A restaurant must have a name']
    },
    image : {
        type : String,
        required : [true,'A restaurant must have an image']
    },
    category : {
        type : String,
        required : [true,'A restaurant must have a category']
    },
    address : {
        type : String,
        required : [true,'A restaurant must have an address']
    },
     location: {
    type: {
      type: String,
      default: "Point",
      enum: ["Point"],
    },
    coordinates: {
      type: [Number], 
      required: true,
    },
    description: String,
  },
   
    owner : {
        type : mongoose.Schema.ObjectId,
        ref : 'User',
        required : [true,'A restaurant must have an owner']
        
    },
    averageRating : {
        type : Number,
       default : 4.5
    },
    ratingsQuantity : {
        type : Number,
        default : 0
    }

})

restaurantSchema.index({location : '2dsphere'})

const Restaurant = mongoose.model('Restaurant',restaurantSchema)

module.exports = Restaurant;