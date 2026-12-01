import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import Doctor from "../modules/doctor.module.js";
import { createSession } from "../utils/auth.js";

import sendDoctorWelcomeEmail from "../utils/sendDoctorWelcomeEmail.js";

// Helper function to create hourly slots
const generateTimeSlots = (start, end) => {
  const slots = [];
  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);

  let current = new Date(1970, 0, 1, startHour, startMinute);
  const endTime = new Date(1970, 0, 1, endHour, endMinute);

  while (current < endTime) {
    const next = new Date(current.getTime() + 30 * 60 * 1000);

    if (next <= endTime) {
      const from = current.toTimeString().slice(0, 5);
      const to = next.toTimeString().slice(0, 5);

      slots.push({ start: from, end: to, isBooked: false });
    }

    current = next;
  }

  return slots;
};

export const appointDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      gender,
      age,
      specialization,
      experience,
      qualification,
      license,
      availableDays,
      slots,
      address,
      bio,
      location,
    } = req.body;
    

    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (!name || !normalizedEmail || !Array.isArray(slots) || !slots[0]?.start || !slots[0]?.end) {
      return res.status(400).json({ message: "Doctor name, email, and availability are required." });
    }
    const existingDoctor = await Doctor.findOne({ email: normalizedEmail });
    if (existingDoctor) {
      return res.status(409).json({ message: "Email already in use." });
    }
    
    // Generate random password
    const password = randomBytes(24).toString("base64url");

    const salt = await bcrypt.genSalt(12);
    // const hashedPassword = await bcrypt.hash(password, salt);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate timeSlots
    const generatedTimeSlots = generateTimeSlots(slots[0].start, slots[0].end);
    const newDoctor = new Doctor({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      gender,
      age,
      specialization,
      experience,
      qualification,
      license,
      availableDays,
      availabletime: slots,
      address,
      bio,
      location,
      timeSlots: generatedTimeSlots, // ⬅️ Add to schema too!
    });

    await newDoctor.save();
    const welcomeEmailSent = await sendDoctorWelcomeEmail(normalizedEmail, name, password);
    if (!welcomeEmailSent) {
      await newDoctor.deleteOne();
      return res.status(503).json({ message: "Doctor account was not created because sign-in email could not be delivered." });
    }
    res.status(201).json({ message: "Doctor created successfully. Temporary sign-in instructions were emailed." });
  } catch (error) {
    console.error("Error creating doctor:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getDoctorInfo = async (req, res) => {
  try {
    const publicFields = "name email specialization experience qualification profileImage address location timeSlots isActive";
    let doctorinfo;
    if (req.query.email) {
      const email = req.auth?.role === "Doctor" ? req.auth.email : req.query.email;
      const query = Doctor.findOne({ email, isActive: true });
      doctorinfo = req.auth?.role === "Admin" || req.auth?.role === "Doctor"
        ? await query.select("-password")
        : await query.select(publicFields);
    } else if (req.query.specialty) {
      doctorinfo = await Doctor.find({ specialization: { $in: [req.query.specialty] }, isActive: true }).select(publicFields);
    } else if (req.query.id) {
      doctorinfo = await Doctor.find({ _id: req.query.id, isActive: true }).select(publicFields);
    } else {
      doctorinfo = req.auth?.role === "Admin"
        ? await Doctor.find().select("-password")
        : await Doctor.find({ isActive: true }).select(publicFields);
    }
  
      return res
        .status(200)
        .json({ message: "Doctor data accessed.", data: doctorinfo });
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "doctor data fetching error" });
  }
};

export const loginDoctor = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const { password } = req.body;
    if (!email || typeof password !== "string" || !password || password.length > 128) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const doctorinfo = await Doctor.findOne({ email });

    if (!doctorinfo) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    if (!doctorinfo.isActive) {
      return res.status(403).json({
        message: "Your account is deactivated. Please contact admin.",
      });
    }

    const isMatch = await bcrypt.compare(password, doctorinfo.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const user = createSession(res, doctorinfo, "Doctor");
    return res.status(200).json({
      message: "Login successful.",
      user,
    });
  } catch (error) {
    console.error("Error in doctor login:", error);
    return res
      .status(500)
      .json({ message: "Internal Server Error in doctor login" });
  }
};


// export const UpdatePassword=async(req,res)=>{
//   try {
//     const {email,pass}=req.body;

//         const salt=await bcrypt.genSalt(10);
//         const hashpassword=await bcrypt.hash(pass,salt);
//          const update=await Doctor.updateOne({
//           email
//          },
//         {
//           password:hashpassword
//         });
//         if(update){
//           return res.status(200).json({message:"Password update Successfully"});
//         }

//   } catch (error) {
//     return res.status(402).json({message:"Error occured in update password",error});
//   }
//  }

export const UpdatePassword = async (req, res) => {
  try {
    const { pass, cpass } = req.body;
    if (typeof cpass !== "string" || cpass.length < 12) {
      return res.status(400).json({ message: "New password must be at least 12 characters." });
    }
    const existUser = await Doctor.findById(req.auth.id);
    if (existUser) {
      const matchpassword = await bcrypt.compare(pass, existUser.password);
      if (matchpassword) {
        const salt = await bcrypt.genSalt(12);
        const hashpassword = await bcrypt.hash(cpass, salt);
        const update = await Doctor.updateOne(
          { _id: req.auth.id },
          {
            password: hashpassword,
          }
        );
        if (update) {
          return res
            .status(200)
            .json({ message: "Password update Successfully" });
        }
      } else {
        return res
          .status(400)
          .json({ message: "The password you have provided is invalid" });
      }
    }
  } catch (error) {
    return res
      .status(402)
      .json({ message: "Error occured in update password", error });
  }
};

export const DoctordeleteAccount = async (req, res) => {
  try {
    const body = req.body || {};
    const { email, id } = body;
    const filter = req.auth.role === "Doctor"
      ? { _id: req.auth.id }
      : email ? { email } : id ? { _id: id } : null;
    if (!filter) return res.status(400).json({ message: "Doctor email or ID is required." });
    const result = await Doctor.updateOne(filter, { isActive: false });

    if (result.modifiedCount === 1) {
      return res.status(201).json("Doctor deleted");
    } else {
      return res.status(400).json("Account deletion failed");
    }
  } catch (error) {
    console.error("Error in deleteAccount:", error);
    return res.status(500).json("Account deletion failed in catch block");
  }
};

export const doctorimageUpload = async (req, res) => {
  try {
    const email = req.auth.email;
    const imagefile = req.file;

    if (!email || !imagefile) {
      return res.status(400).json({ message: "Email and Image are required." });
    }

    const publicApiUrl = process.env.API_PUBLIC_URL || `http://localhost:${process.env.PORT || 3000}`;
    const imageUrl = `${publicApiUrl}/uploads/${imagefile.filename}`;

    const updated = await Doctor.updateOne(
      { email },
      { $set: { profileImage: imageUrl } }
    );

    if (updated.modifiedCount > 0) {
      res
        .status(201)
        .json({ message: "Image uploaded successfully", imageUrl });
    } else {
      res.status(400).json({ message: "User not found or image not updated" });
    }
  } catch (error) {
    console.error("Error uploading image:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
