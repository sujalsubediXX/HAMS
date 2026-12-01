import { createContext, useState, useContext, useEffect, useCallback } from "react";
import axios from "axios";
import API_BASE_URL from "../config/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);

  const login = useCallback((authenticatedUser) => setUser(authenticatedUser), []);
  const updateSessionUser = useCallback((changes) => {
    setUser((current) => current ? { ...current, ...changes } : current);
    setUserData((current) => current ? { ...current, ...changes } : current);
  }, []);

  const logout = useCallback(async () => {
    try {
      await axios.post(`${API_BASE_URL}/api/auth/logout`);
    } catch (error) {
      console.warn("The server session could not be cleared:", error.message);
    } finally {
      setUser(null);
      setUserData(null);
    }
  }, []);

  const fetchUserData = useCallback(async () => {
    if (!user) return;
    if (user.role === "Admin") {
      setUserData(user);
      return;
    }
    const endpoint = user.role === "Doctor"
      ? `/api/doctor/doctordata?email=${encodeURIComponent(user.email)}`
      : "/api/user/userdata";
    try {
      const { data } = await axios.get(`${API_BASE_URL}${endpoint}`);
      setUserData(data.data || null);
    } catch (error) {
      if (error.response?.status === 401) await logout();
      else console.error("Unable to load account details:", error);
    }
  }, [user, logout]);

  const fetchSpecialties = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/api/specialty/getAllSpecialties`);
      setSpecialties(data.data || []);
    } catch (error) {
      console.error("Unable to load specialties:", error);
    }
  }, []);

  useEffect(() => {
    let active = true;
    window.localStorage.removeItem("Users");
    axios.get(`${API_BASE_URL}/api/auth/me`)
      .then(({ data }) => { if (active) setUser(data.user); })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setLoading(false); });
    fetchSpecialties();
    return () => { active = false; };
  }, [fetchSpecialties]);

  useEffect(() => {
    if (user) fetchUserData();
    else setUserData(null);
  }, [user, fetchUserData]);

  return (
    <AuthContext.Provider value={{ user, userData, specialties, loading, login, logout, updateSessionUser, fetchSpecialties }}>
      {children}
    </AuthContext.Provider>
  );
};

// The provider and hook share one module to keep the auth API easy to consume.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
