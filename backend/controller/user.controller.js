import User from "../modules/user.module.js";
import bcrypt from "bcryptjs";
import { createSession } from "../utils/auth.js";

// Register User
export const registeruser = async (req, res) => {
  try {
    const { age, email, firstName, gender, lastName, password, phonenumber, location } = req.body;
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!firstName || !lastName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
      || typeof password !== "string" || password.length < 12 || password.length > 128) {
      return res.status(400).json({
        message: "Name, valid email, and a password of at least 12 characters are required.",
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "This email is already in use. Try another one." });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const createdUser = await User.create({
      firstName,
      lastName,
      email: normalizedEmail,
      password: hashedPassword,
      age,
      phone: phonenumber,
      gender,
      location,
    });

    if (createdUser) return res.status(201).json({ message: "User registered successfully." });
    return res.status(500).json({ message: "User creation failed." });
  } catch (error) {
    console.error("Error in register user:", error);
    if (error.code === 11000) return res.status(409).json({ message: "This email is already in use." });
    return res.status(500).json({ message: "Internal server error." });
  }
};

// Login User
export const loginuser = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const { password } = req.body;
    if (!email || typeof password !== "string" || !password || password.length > 128) {
      return res.status(400).json({ message: "Email and password are required." });
    }

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password." });
      }
      if (!user.isActive) {
        return res
          .status(403)
          .json({
            message:
              "Your account was deleted. Please contact admin for further assistance.",
          });
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({ message: "Invalid email or password." });
      }
      const authUser = createSession(res, user, "User");
      return res.status(200).json({ message: "Login successful.", user: authUser });

  } catch (error) {
    console.log("Error in login user:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const userdata = async (req, res) => {
  try {
    const userinfo = req.auth.role === "Admin"
      ? await User.find().select("-password")
      : await User.findById(req.auth.id).select("-password");
    if (userinfo) {
      return res
        .status(200)
        .json({ message: "Fetched user data", data: userinfo });
    } else {
      return res.status(400).json({ message: "Fetched user data failed" });
    }
  } catch (error) {
    return res.status(400).json({ message: "Fetched user data failed", error });
  }
};

// userController.js

export const UserImage = async (req, res) => {
  try {
    const email = req.auth.email;
    const imagefile = req.file;

    if (!email || !imagefile) {
      return res.status(400).json({ message: "Email and Image are required." });
    }

    const publicApiUrl = process.env.API_PUBLIC_URL || `http://localhost:${process.env.PORT || 3000}`;
    const imageUrl = `${publicApiUrl}/uploads/${imagefile.filename}`;

    const updated = await User.updateOne(
      { email },
      { $set: { image: imageUrl } }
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
export const UpdatePassword = async (req, res) => {
  try {
    const { pass, cpass } = req.body;
    if (typeof pass !== "string" || !pass || pass.length > 128
      || typeof cpass !== "string" || cpass.length < 12 || cpass.length > 128) {
      return res.status(400).json({ message: "New password must be at least 12 characters." });
    }
    const existUser = await User.findById(req.auth.id);
    if (existUser) {
      const matchpassword = await bcrypt.compare(pass, existUser.password);
      if (matchpassword) {
        const salt = await bcrypt.genSalt(12);
        const hashpassword = await bcrypt.hash(cpass, salt);
        const update = await User.updateOne(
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
    return res.status(404).json({ message: "Account not found." });
  } catch (error) {
    return res
      .status(402)
      .json({ message: "Error occured in update password", error });
  }
};

export const deleteAccount = async (req, res) => {
  try {
    const result = await User.updateOne({ _id: req.auth.id }, { isActive: false });

    if (result.modifiedCount === 1) {
      return res.status(201).json("User deleted");
    } else {
      return res.status(400).json("Account deletion failed");
    }
  } catch (error) {
    console.error("Error in deleteAccount:", error);
    return res.status(500).json("Account deletion failed in catch block");
  }
};
// controllers/userController.js

export const getGenderStats = async (req, res) => {
  // Your logic here, maybe:
  try {
    const maleCount = await User.countDocuments({ gender: "Male" });
    const femaleCount = await User.countDocuments({ gender: "Female" });
    const otherCount = await User.countDocuments({ gender: "Other" });

    res.status(200).json({
      male: maleCount,
      female: femaleCount,
      other: otherCount,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error while fetching gender stats" });
  }
};

export const getAgeStats = async (req, res) => {
  try {
    const age_0_18 = await User.countDocuments({ age: { $gte: 0, $lte: 18 } });
    const age_19_40 = await User.countDocuments({ age: { $gt: 18, $lte: 40 } });
    const age_41_60 = await User.countDocuments({ age: { $gt: 40, $lte: 60 } });
    const age_60_plus = await User.countDocuments({ age: { $gt: 60 } });

    res.status(200).json({
      "0-18": age_0_18,
      "19-40": age_19_40,
      "41-60": age_41_60,
      "60+": age_60_plus,
    });
  } catch (error) {
    console.error("Error fetching age stats:", error);
    res.status(500).json({ error: "Server error while fetching age stats" });
  }
};

export const ChangeLocation = async (req, res) => {
  try {
    const { location } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.auth.id,
      { $set: { location } },
      { new: true } // this returns the updated document
    );

    if (updatedUser) {
      return res
        .status(200)
        .json({ message: "Location updated successfully", user: updatedUser });
    } else {
      return res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    console.error("Error updating location:", error);
    return res
      .status(500)
      .json({ message: "Location update failed", error: error.message });
  }
};

export const getUserLocation = async (req, res) => {
  try {
    const patient = await User.findById(req.auth.id);
    return res.status(200).json({ data: patient.location });
  } catch (error) {
    console.log("Error in fetching user location");
    return res.status(400).json({ message: "Error in fetching user location" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { updatedata } = req.body;
    if (!updatedata || typeof updatedata !== "object") {
      return res.status(400).json({ message: "Profile details are required." });
    }
    
    const email = String(updatedata.email || req.auth.email).trim().toLowerCase();
    const existing = await User.findOne({ email, _id: { $ne: req.auth.id } });
    if (existing) return res.status(409).json({ message: "Email is already in use." });
    const updateUser = await User.findOneAndUpdate(
      { _id: req.auth.id },
      {
        firstName: updatedata.firstName,
        lastName: updatedata.lastName,
        email,
        gender: updatedata.gender,
        age: updatedata.age,
        phone: updatedata.phone,
      },
      { new: true, runValidators: true }
    );
    if(updateUser){
      const { password, ...safeUser } = updateUser.toObject();
      return res.status(200).json({ message: "User data updated.", data: safeUser });
    }
  } catch (error) {
    console.log(error);
    return res.status(400).json({messsage:"User data not updated."})
  }
};
