import MedicalHistory from "../modules/medicalHistory.module.js";
import BookAppointment from "../modules/bookAppointment.module.js";

export const insertMedicalData = async (req, res) => {
  try {
    const { patientID, doctorID, doctorName, diagnosis, treatment, remarks, appointmentId } =
      req.body;

    const appointment = await BookAppointment.findById(appointmentId);
    if (!appointment) return res.status(404).json({ message: "Appointment not found." });
    if (req.auth.role === "Doctor" && appointment.doctorId.toString() !== req.auth.id) {
      return res.status(403).json({ message: "You cannot update this appointment's medical record." });
    }
    if (req.auth.role === "Doctor" && doctorID && doctorID !== req.auth.id) {
      return res.status(403).json({ message: "Doctor identity does not match the session." });
    }
    if (appointment.patientId.toString() !== String(patientID)) {
      return res.status(400).json({ message: "Patient does not match the appointment." });
    }

    // Create medical history record
    const createmedicaldata = await MedicalHistory.create({
      patientID,
      doctorID: req.auth.role === "Doctor" ? req.auth.id : doctorID,
      appointmentId,
      doctorName,
      diagnosis,
      treatment,
      remarks
    });

    if (!createmedicaldata) {
      return res.status(400).json({ message: "Medical data not inserted" });
    }

    const updatedAppointment = await BookAppointment.findByIdAndUpdate(
      appointmentId,
      { $set: { status: "completed" } },
      { new: true }
    );

    if (!updatedAppointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Return success message with updated appointment data
    return res.status(200).json({
      message: "Medical data inserted and appointment marked as completed",
      appointment: updatedAppointment,
    });
  } catch (error) {
    console.error("Error inserting medical data:", error);
    return res.status(500).json({
      message: "Server error: Could not insert medical data",
      error: error.message,
    });
  }
};

// PUT /api/medicalhistory/updateMedicalData
export const UpatemedicalHistory = async (req, res) => {
  const { appointmentId, diagnosis, treatment } = req.body;
  try {
    const record = await MedicalHistory.findOne({ appointmentId });
    if (!record) return res.status(404).json({ message: "No record found." });
    if (req.auth.role === "Doctor" && record.doctorID.toString() !== req.auth.id) {
      return res.status(403).json({ message: "You cannot update this medical record." });
    }
    const updated = await MedicalHistory.findByIdAndUpdate(
      record._id,
      { diagnosis, treatment },
      { new: true, runValidators: true }
    );

    if (!updated) return res.status(404).json({ message: "No record found." });

    res.status(200).json({ message: "Medical data updated", data: updated });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
export const getMedicalhistory = async (req, res) => {
  try {
    let filter;
    if (req.auth.role === "Doctor") filter = { doctorID: req.auth.id };
    else if (req.auth.role === "User") filter = { patientID: req.auth.id };
    else if (req.query.doctorID) filter = { doctorID: req.query.doctorID };
    else if (req.query.id) filter = { patientID: req.query.id };
    else filter = {};
    const data = await MedicalHistory.find(filter);

    if (!data) return res.status(404).json({ message: "No record found." });

    res.status(200).json({ message: "Medical data ", data });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
