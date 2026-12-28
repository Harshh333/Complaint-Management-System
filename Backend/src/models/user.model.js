const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true,
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true,
    },
    password:{
        type:String,
        required:true,
        select:false,
    },
    role:{
        type:String,
        enum:['student','admin'],
        default:'student'
    },
     rollNo: {
        type: String,
        required: function () {
            return this.role === 'student';
        }
    },

    branch: {
        type: String,
        required: function () {
            return this.role === 'student';
        }
    }


},{ timestamps: true});

const userModel = mongoose.model('user',userSchema);



module.exports = userModel;