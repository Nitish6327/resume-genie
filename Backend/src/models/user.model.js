const mongoose=require('mongoose');


const userSchema=new mongoose.Schema({
    username:{
        type:String,
        unique:[true,"Username is already taken"],
        required:true
    },
    email:{
        type:String,
        unique:[true,"Email is already registered"],
        required:true   
    },
    password:{
        type:String,
        required:true
    }         

})
const userModel=mongoose.model('UserS',userSchema);
module.exports=userModel;