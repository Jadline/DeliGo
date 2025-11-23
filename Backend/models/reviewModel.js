const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema({
    restaurant : {
        type : mongoose.Schema.ObjectId,
        ref : 'Restaurant',
        required :[true,'Review must belong to a restaurant']
    },
    user : {
        type : mongoose.Schema.ObjectId,
        ref : 'User',
        required : [true,'Review must belong to a user']
    },
    rating : {
        type : Number,
        min : 1,
        max : 5,
       required : [true,'Review must have a rating']
    },
    reviewText : {
        type : String,
        required : [true,'Review must have a text']
    },
    createdAt : {
        type : Date,
        default : Date.now
    }
})



reviewSchema.index({restaurant : 1,user : 1},{unique:true})

reviewSchema.statics.calcAverageRating = async function (restaurantId) {
   const stats = await this.aggregate([
    {$match : {restaurant : restaurantId}},
    {
        $group : {
            _id : '$restaurant',
            nRating : {$sum : 1},
            averageRating : {$avg : '$rating'}
        }
    }
   ])

   if(stats.length > 0 ){
    await mongoose.model('Restaurant').findByIdAndUpdate(restaurantId,{
        averageRating : stats[0].averageRating,
        ratingsQuantity : stats[0].nRating
    })
   } else {
    await mongoose.model('Restaurant').findByIdAndUpdate(restaurantId,{
        averageRating : 0,
        ratingsQuantity : 0
    })
   }
}
reviewSchema.post('save', function() {
    this.constructor.calcAverageRating(this.restaurant)
    
})

reviewSchema.post(/^findOneAnd/, async function (doc) {
    if(doc){
         await doc.constructor.calcAverageRating(doc.restaurant)
    }
})

const Review = mongoose.model('Review',reviewSchema)

module.exports = Review