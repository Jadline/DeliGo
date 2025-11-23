const Restaurant = require('../models/restaurantModel')

async function createRestaurant(req,res){
    try{
        const {name,image,category,address,averageRating,ratingsQuantity,location,ownerId} = req.body

        if(req.user?.role !== 'owner' && req.user?.role !== 'admin' ){
            return res.status(403).json({
                status : 'fail',
                message : 'You do not have permission to perform this action'
            })

        }
        let owner ;
        if(req.user?.role === 'owner'){
            owner = req.user?._id
        }
        else if(req.user?.role === 'admin'){
            if(!ownerId) return res.status(400).json({
                status : 'fail',
                message : 'Admin must specify an owner'
            })
            owner = ownerId
        }


        const restaurant = await Restaurant.create({
            name,
            image,
            category,
            address,
            averageRating,
            ratingsQuantity,
            owner,
            location : {
                type : 'Point',
                coordinates:location.coordinates,
                description : location.description
            }

        })
         res.status(201).json({
                status : 'success',
                restaurant
                
            })

        
    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message

        })

    }
}



async function getAllRestaurants(req,res){
    try{
         let query = {}

        if(req.user?.role === 'owner'){
            query.owner = req.user._id
        }

        
        const queryObj = {...query,...req.query}
        const excludedFields = ['page','sort','limit','fields']
        excludedFields.forEach((el) => delete queryObj[el])



        let newQuery = Restaurant.find(queryObj)

        if(req.query.sort){
            const sortOption = req.query.sort
            let sortCriteria = {}

            switch (sortOption){
                case 'name-asc':
                    sortCriteria = {name : 1};
                    break;
                case 'name-desc':
                    sortCriteria = {name : -1}
                    break;
                default :
                   sortCriteria = {_id : -1}
            }
            newQuery = newQuery.sort(sortCriteria)
        }

        // const page = Number(req.query.page) || 1;
        // const limit = Number(req.query.limit) || 5
        // const skip = (page - 1) * limit

        // newQuery = newQuery.skip(skip).limit(limit)

        const restaurants =  await newQuery


        res.status(200).json(
            {
                status : 'success',
                results : restaurants.length,
                data : {
                    restaurants
                }
            }
        )

    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }

}

async function updateRestaurant(req,res){
    try{

        const restaurant = await Restaurant.findById(req.params.id)

        if(!restaurant){
            return res.status(404).json({
                status : 'fail',
                message : 'Restaurant not found'
            })
        }

        if(restaurant.owner.toString() !== req.user._id.toString()  && req.user.role !== admin){
              return res.status(403).json({
                status : 'fail',
                message : 'You have no permission to perform this action'
            })
        }
        


        const updatedRestaurant = await Restaurant.findByIdAndUpdate(
            req.params.id,
            {$set : req.body},
            {
                new : true,
                runValidators : true
            }
        )
        res.status(200).json({
            status : 'success',
            updatedRestaurant
        })

    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }
}

async function deleteRestaurant(req,res){
    try{
        const restaurant = await Restaurant.findById(req.params.id)

        if(!restaurant){
            return res.status(404).json({
                status : 'fail',
                message : 'restaurant not found'
            })
        }
        if(restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin'){
            return res.status(403).json({
                status : 'fail',
                message : 'You dont have permission to perform this action'
            })
        }

        await Restaurant.findByIdAndDelete(req.params.id)

        res.status(200).json({
            status :'success',
            message : 'Restaurant deleted successfully'
        })

    }catch(err){
        res.status(500).json({
            status:'fail',
            message : err.message
        })

    }
}

async function getRestaurantsNear(req,res){
    try {
        const {lat, lng, distance, unit} = req.query

        const radius = unit === 'mi' ? distance / 3963.2 : distance / 6378.1

        
        const restaurants = await Restaurant.find({
            location : {
                $geoWithin : {
                    $centerSphere : [[lng,lat],radius]
                }
            }
        })
        res.status(200).json({
            status : 'success',
            results : restaurants.length,
            restaurants
        })
        
    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }
}

async function getDistances(req,res){
    try{
        const {lat,lng,unit} = req.query

        const multiplier = unit === 'mi' ? 0.000621371 : 0.001

        const distances = await Restaurant.aggregrate([
            {
                $geoNear : {
                    near : {
                        type : 'Point',
                        coordinates : [parseFloat(lat), parseFloat(lng)],
                    },
                    distanceField : 'distance',
                    distanceMultiplier : multiplier
                }
            },
            {
                $project : { 
                    name : 1,
                    distance : 1,
                    address : 1
                }
            }
          
        ])

        res.status(200).json({
            status : 'success',
            results : distances.length,
            distances
        })

    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }
}

module.exports = {getAllRestaurants,createRestaurant,updateRestaurant,deleteRestaurant,getDistances,getRestaurantsNear}