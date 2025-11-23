const express = require('express')
const morgan = require('morgan')
const cookieParser = require('cookie-parser')
const userRouter = require('./routes/userRoute')
const restaurantRouter = require('./routes/restaurantRouter')
const orderRouter = require('./routes/orderRoute')


const app = express()

app.use(morgan('dev'))

app.use(express.json())

app.use(cookieParser())

app.use('/api/v1/account',userRouter);
app.use('/api/v1/restaurants',restaurantRouter);

app.use('/api/v1/orders',orderRouter)

module.exports = app


