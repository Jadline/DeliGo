const Review = require('../models/reviewModel')
const Restaurant = require('../models/restaurantModel')

async function createReview(req,res){
    try{
        const {reviewText,rating} = req.body 

        const restaurantId = req.params.restaurantId

        if(req.user.role !== 'user'){
            return res.status(403).json({
                status : 'fail',
                message : 'You do not have permission to perform this action'
            })
        }

        const selectedRestaurant = await Restaurant.findById(restaurantId)
        if(!selectedRestaurant){
            return res.status(404).json({
                status : 'fail',
                message : 'This restaurant could not be found'
            })
        }


        const review = await Review.create({
            reviewText,
            rating,
            user : req.user?._id,
            restaurant : restaurantId

        })
        res.status(200).json({
            status : 'success',
            review

        })

        

    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }
}

async function getReviews(req,res){
    try{
        const restaurantId = req.params.restaurantId

        if(req.user?.role === 'owner'){
            const ownedRestaurant = await Restaurant.findOne({_id : restaurantId,owner : req.user?._id})
            if(!ownedRestaurant){
                return res.status(400).json({
                    status : 'fail',
                    message : 'This restaurant does not exist or you cannot view the reviews because you do not own it'
                })
            }
        }

        const reviews = await Review.find({restaurant:restaurantId})

        res.status(200).json({
            status : 'success',
            reviews
        })
        

    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }
}


async function updateReview(req,res){
    try{

        const reviewId = req.params.reviewId
        const restaurantId = req.params.restaurantId

        const restaurant = await Restaurant.findById(restaurantId)
        if(!restaurant){
            return res.status(404).json({
                status : 'fail',
                message : 'Restaurant could not be found'
            })
        }
        

        const review = await Review.findById(reviewId)
        if(!review){
            return res.status(404).json({
                status : 'fail',
                message : 'This review was not found'
            })
        }

        if(review.restaurant.toString() !== restaurantId) {
            return res.status(400).json({
                status : 'fail',
                message : 'This review does not belong to the specified restaurant'
            })
        }

        if(review.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                status : 'fail',
                message : 'You do not have permission to perform this action'
            })
        }

       

        const updatedReview = await Review.findByIdAndUpdate(
            reviewId,
            {$set : req.body},{
                new : true,
                runValidators : true
            }
            
        )
        res.status(200).json({
            status : 'success',
            updatedReview
        })


    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }
}

async function deleteReview(req,res){
    try{
        const restaurantId = req.params.restaurantId
        const restaurant = await Restaurant.findById(restaurantId)
        if(!restaurant){
            return res.status(404).json({
                status:'fail',
                message : 'Restaurant could not be found'
            })
        }

        const reviewId = req.params.reviewId
        const review = await Review.findById(reviewId)

        if(!review){
            return res.status(404).json({
                status : 'fail',
                message : 'Review could not be found'
            })
        }

        if(review.restaurant.toString() !== restaurantId){
            return res.status(400).json({
                status: 'fail',
                message : 'Review does not belong to the specified restaurant'
            })
        }

        if(review.user.toString() !== req.user?._id.toString() && req.user?.role !== 'admin'){
            return res.status(403).json({
                status : 'success',
                message : 'You do not have permission to perform this action'
            })
        }

        const deletedReview = await Review.findByIdAndDelete(reviewId)

        res.status(200).json({
            status : 'fail',
            message : 'Review was deleted successfully!',
            deletedReview
        })


    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }
}

module.exports = {getReviews,createReview,updateReview,deleteReview}