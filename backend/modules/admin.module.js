import mongoose from "mongoose";
const adminSchema=mongoose.Schema({
    fullname:{
        type:String,
            required:true
    },
    email:{
        type:String,
        unique:true,
        required:true,
        lowercase:true,
        trim:true
    },
    password:{
        type:String,
            required:true
    },
    role:{
        type:String,
        default:"Admin"
    }
},{
    timestamps:true
})
const Admin=mongoose.model("Admin",adminSchema);
export default Admin