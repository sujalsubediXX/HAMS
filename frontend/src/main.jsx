
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { lazy, Suspense } from "react";
import "./index.css";
import App from "./App.jsx";
import { Toaster } from "react-hot-toast";
import axios from "axios";
import LoadingSpinner from "./Components/LoadingSpinner.jsx";

axios.defaults.withCredentials = true;

const Login = lazy(() => import("./pages/Login.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
// UserPanel
const Userlayout = lazy(() => import("./layouts/Userlayout.jsx"));
const Home = lazy(() => import("./pages/patient/Home.jsx"));
const PatientSetting = lazy(() => import("./pages/patient/PatientSetting.jsx"));
const PatientLocation = lazy(() => import("./pages/patient/PatientLocation.jsx"));
// AdminPanel
const Adminlayout = lazy(() => import("./layouts/Adminlayout.jsx"));
const AddDoctor = lazy(() => import("./pages/admin/AddDocotor.jsx"));
const ManageDoctors = lazy(() => import("./pages/admin/ManageDoctors.jsx"));
const ManagePatients = lazy(() => import("./pages/admin/ManagePatients.jsx"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard.jsx"));
const AdminSetting = lazy(() => import("./pages/admin/AdminSetting.jsx"));
const BranchLocation = lazy(() => import("./pages/admin/BranchLocation.jsx"));
import { AuthProvider } from "./Utils/AuthProvider.jsx";

import ProtectedRoutes from "./Utils/ProtectedRoutes.jsx";
const BookAppointment = lazy(() => import("./pages/patient/BookAppointment.jsx"));
const PatientProfile = lazy(() => import("./pages/patient/PatientProfile.jsx"));
const Doctorlayout = lazy(() => import("./layouts/Doctorlayout.jsx"));
const DoctorProfile = lazy(() => import("./pages/doctor/DoctorProfile.jsx"));
const Appointments = lazy(() => import("./pages/doctor/Appointments.jsx"));
const Patients = lazy(() => import("./pages/doctor/Patients.jsx"));
const Settings = lazy(() => import("./pages/doctor/Settings.jsx"));
const About = lazy(() => import("./pages/patient/About.jsx"));
const Service = lazy(() => import("./pages/patient/Service.jsx"));
const TotalAppointments = lazy(() => import("./pages/admin/TotalAppointments.jsx"));
const ManageSpecialty = lazy(() => import("./pages/admin/ManageSpecialty.jsx"));
const AdminLogin = lazy(() => import("./pages/AdminLogin.jsx"));



const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "/",
        element: <Userlayout />,
        children: [
          { path: "", element: <Home /> },
          { path: "/about", element: <About /> },
          { path: "/service", element: <Service /> },
       
          {
            path: "profile",
            element: (
              <>
                <ProtectedRoutes role="User">
                  <PatientProfile />
                </ProtectedRoutes>
              </>
            ),
          },
          {
            path: "/patientsetting",
            element: (
              <>
                <ProtectedRoutes role="User">
                  <PatientSetting />
                </ProtectedRoutes>
              </>
            ),
          },
          {
            path: "/patientlocation",
            element: (
              <>
                <ProtectedRoutes role="User">
                  <PatientLocation />
                </ProtectedRoutes>
              </>
            ),
          },
        ],
      },
      {
        path: "/doctor",
        element: (
          <>
            <ProtectedRoutes role="Doctor">
              <Doctorlayout />
            </ProtectedRoutes>
          </>
        ),
        children: [
          {
            path: "profile",
            element: <DoctorProfile />,
          },
          {
            path: "appointments",
            element: <Appointments />,
          },
          {
            path: "patients",
            element: <Patients />,
          },
          {
            path: "settings",
            element: <Settings />,
          },
        ],
      },
      {
        path: "/admin",
        element: (
          <>
            <ProtectedRoutes role="Admin"> 
            <Adminlayout />

            </ProtectedRoutes> 
          </>
        ),

        children: [
          {
            path: "admindashboard",
            element: <AdminDashboard />,
          },
          {
            path: "managedoctor",
            element: <ManageDoctors />,
          },
          {
            path: "managedspecialty",
            element: <ManageSpecialty />,
          },
          {
            path: "totalappointment",
            element: <TotalAppointments />,
          },
          {
            path: "branchlocation",
            element: <BranchLocation />,
          },
          {
            path: "managepatients",
            element: <ManagePatients />,
          },
          {
            path: "adminsetting",
            element: <AdminSetting />,
          },
        ],
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path:"/hams-admin",
        element:<AdminLogin />
      },

      {
        path: "/register",
        element: <Register />,
      },

      {
        path: "/bookappointment",
        element: (
          <>
            <ProtectedRoutes role="User">
              <BookAppointment />
            </ProtectedRoutes>
          </>
        ),
      },
      {
        path: "/adddoctor",
        element: (
          <>
          <ProtectedRoutes role="Admin">

            <AddDoctor />
          </ProtectedRoutes>
          </>
        ),
      },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
    <AuthProvider>
      <Toaster />
      <Suspense fallback={<LoadingSpinner fullScreen label="Preparing your page" />}>
        <RouterProvider router={router} />
      </Suspense>
    </AuthProvider>
);
