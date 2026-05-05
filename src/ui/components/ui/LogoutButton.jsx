import React from "react";
import { MdLogout } from "react-icons/md";
import Button from "./Button";
import axios from "../../axiosConfig";
import { useNavigate } from "react-router-dom";
import { useUser } from "../UserContext";

const LogoutButton = () => {
    const navigate = useNavigate();
    const { logout } = useUser();
    const [loading, setLoading] = React.useState(false);

    const handleLogout = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            await axios.post(
                "/api/auth/logout",
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
        } catch (err) {
            // ignore error
        } finally {
            logout(); // This will clear both localStorage and user context
            setLoading(false);
            navigate("/login");
        }
    };

    return (
        <Button onClick={handleLogout} loading={loading} className="w-auto px-4 py-2 bg-error hover:bg-error-dark flex items-center gap-2">
            <MdLogout size={20} /> Logout
        </Button>
    );
};

export default LogoutButton;