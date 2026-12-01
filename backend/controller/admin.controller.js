import Admin from "../modules/admin.module.js";
import bcrypt from "bcryptjs";
import { createSession } from "../utils/auth.js";


export const adminLogin = async (req, res) => {
    try {
        const email = String(req.body.email || "").trim().toLowerCase();
        const { password } = req.body;

        if (!email || typeof password !== "string" || !password || password.length > 128) {
            return res.status(400).json({ message: "Email and Password are required." });
        }

        const adminUser = await Admin.findOne({ email });

        if (!adminUser) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const isMatch = await bcrypt.compare(password, adminUser.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const user = createSession(res, adminUser, "Admin");
        return res.status(200).json({ message: "Login successful.", user });

    } catch (error) {
        console.log("Admin login error:", error);
        return res.status(500).json({ message: "Admin login Error" });
    }
};

export const adminRegister=async(req,res)=>{
    try {
        const {fullname,email,password}=req.body;
        if(!fullname || !email || typeof password !== "string" || password.length < 12 || password.length > 128){
            return res.status(400).json({message:"Name, email, and a password of at least 12 characters are required."});
        }
        const normalizedEmail = String(email).trim().toLowerCase();
        const adminuser=await Admin.findOne({email: normalizedEmail});
        if(adminuser){
           return res.status(409).json({message:"This email is already in Use.Try another one."});
        }
        const salt=await bcrypt.genSalt(12);
        const hashpassword=await bcrypt.hash(password,salt);
        const createadmin=await Admin.create({
            fullname,email: normalizedEmail,password:hashpassword
        })
        if(createadmin){
           return res.status(201).json({message:"Admin created."});

       }
    } catch (error) {
       console.log("Admin login error") ;
       return res.status(500).json({message:"Admin login Error"});
    }
}