import React, { createContext, useContext, useState } from "react";
import axios from "axios";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem("user")) || null
    );
    const [loading, setLoading] = useState(false);

    /* ================= LOGIN ================= */
    const login = async (email, password) => {
        setLoading(true);
        try {
            const response = await axios.post(
                "https://jobs.mpdatahub.com/api/todaytalks-login",
                { email, password }
            );

            if (response.data?.success) {
                setUser(response.data.user || { email });
                localStorage.setItem(
                    "user",
                    JSON.stringify(response.data.user || { email })
                );
                return { success: true, data: response.data };
            }

            return {
                success: false,
                message: response.data?.message || "Login failed"
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Login failed. Please try again."
            };
        } finally {
            setLoading(false);
        }
    };

    /* ================= REGISTER ================= */
    const signup = async (name, email, mobile, password, dob = "") => {
        setLoading(true);
        try {
            console.log("Signup payload:", { name, email, mobile, password, dob });

            const response = await axios.post(
                "https://jobs.mpdatahub.com/api/todaytalks-register",
                {
                    name,
                    email,
                    password,
                    dob,
                    mobile
                    // profile_image removed as per requirement
                }
            );

            return {
                success: response.data?.success,
                message: response.data?.message || "Registration successful",
                data: response.data
            };
        } catch (error) {
            console.error("Signup error:", error.response?.data);
            return {
                success: false,
                message: error.response?.data?.message || "Signup failed. Please try again."
            };
        } finally {
            setLoading(false);
        }
    };

    /* ================= FORGOT PASSWORD ================= */
    const forgotPassword = async (email) => {
        setLoading(true);
        try {
            const response = await axios.post(
                "https://jobs.mpdatahub.com/api/todaytalks-forgot-password",
                { email }
            );

            return {
                success: response.data?.success,
                message: response.data?.message || "Password reset email sent successfully"
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Failed to send reset email"
            };
        } finally {
            setLoading(false);
        }
    };

    /* ================= RESET PASSWORD ================= */
    const resetPassword = async (email, password, password_confirmation) => {
        setLoading(true);
        try {
            const response = await axios.post(
                "https://jobs.mpdatahub.com/api/todaytalks-reset-password",
                {
                    email,
                    password,
                    password_confirmation
                }
            );

            return {
                success: response.data?.success,
                message: response.data?.message || "Password reset successful"
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Password reset failed"
            };
        } finally {
            setLoading(false);
        }
    };

    /* ================= LOGOUT ================= */
    const logout = () => {
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                signup,
                forgotPassword,
                resetPassword,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};