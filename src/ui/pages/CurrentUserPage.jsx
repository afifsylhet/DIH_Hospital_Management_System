import React, { useEffect, useState } from "react";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import LogoutButton from "../components/LogoutButton";
import { useUser } from "../components/UserContext";
import logo from '../assets/rtmlogo.png'
import { formatDate } from "../utils/dateUtils";

const CurrentUserPage = () => {
    const { user, loading, error, refreshUser } = useUser();
    const [localError, setLocalError] = useState("");

    useEffect(() => {
        // Refresh user info on mount (in case of login/logout)
        if (refreshUser) refreshUser().catch(e => setLocalError("Failed to refresh user info."));
    }, [refreshUser]);

    if (loading) return <div className="text-center py-10 text-gray-dark">Loading...</div>;
    if (error || localError) return <div className="text-error text-center py-10">{error || localError}</div>;
    if (!user) return <div className="text-center py-10 text-gray-dark">No user logged in.</div>;

    return (
        <div className="min-h-screen bg-gradient-to-br from-lightblue to-gray-light flex items-center justify-center p-4">
            <div className="w-full max-w-lg">
                <Card className="p-8">
                    <div className="flex flex-col items-center mb-8">
                        <img src={logo} alt="Profile" className="w-24 h-24 rounded-full shadow mb-4 border-4 border-lightblue" />
                        <h1 className="text-3xl font-bold text-navy mb-2">{user.name}</h1>
                        <span className="text-gray-dark text-lg">{user.email}</span>
                        <span className="text-green mt-1 px-3 py-1 rounded-full bg-green/10">{user.role}</span>
                        {user.createdAt && (
                            <span className="text-sm text-gray mt-2">Joined: {formatDate(new Date(user.createdAt))}</span>
                        )}
                    </div>
                    <div className="mb-6">
                        <table className="w-full text-left">
                            <tbody>
                                {Object.entries(user).map(([key, value]) => (
                                    ["name", "email", "role", "createdAt"].includes(key) ? null : (
                                        <tr key={key}>
                                            <th className="pr-4 py-2 text-gray-dark capitalize">{key}:</th>
                                            <td className="py-2">{String(value)}</td>
                                        </tr>
                                    )
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex flex-col gap-3 items-center">
                        <Button variant="primary" onClick={refreshUser} className="w-full">Refresh</Button>
                        <div className="w-full">
                            {/* Logout button below profile info */}
                            <LogoutButton />
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default CurrentUserPage;
