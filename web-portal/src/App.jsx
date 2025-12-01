import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './services/firebase';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import Branches from './pages/Branches';
import Users from './pages/Users';
import Reports from './pages/Reports';
import Layout from './components/Layout';

// Loading component
const LoadingScreen = () => (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
        <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-600 mx-auto mb-4"></div>
            <p className="text-slate-600 font-medium">Loading...</p>
        </div>
    </div>
);

function App() {
    const [user, setUser] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    // Fetch user data from Firestore
                    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));

                    if (userDoc.exists()) {
                        const userData = userDoc.data();

                        if (userData.isActive) {
                            setUser(firebaseUser);
                            setUserRole(userData.role);
                        } else {
                            // User is deactivated
                            await auth.signOut();
                            setUser(null);
                            setUserRole(null);
                            alert('Your account has been deactivated. Please contact administrator.');
                        }
                    } else {
                        // User document doesn't exist in Firestore
                        await auth.signOut();
                        setUser(null);
                        setUserRole(null);
                    }
                } catch (error) {
                    console.error('Error fetching user data:', error);
                    await auth.signOut();
                    setUser(null);
                    setUserRole(null);
                }
            } else {
                setUser(null);
                setUserRole(null);
            }

            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    if (loading) {
        return <LoadingScreen />;
    }

    return (
        <Router>
            <Routes>
                {/* Public route */}
                <Route
                    path="/login"
                    element={user ? <Navigate to="/" replace /> : <Login />}
                />

                {/* Protected routes */}
                {user ? (
                    <Route path="/" element={<Layout userRole={userRole} />}>
                        <Route index element={<Dashboard userRole={userRole} />} />

                        {/* Admin-only routes */}
                        {userRole === 'admin' && (
                            <>
                                <Route path="vehicles" element={<Vehicles />} />
                                <Route path="branches" element={<Branches />} />
                                <Route path="users" element={<Users />} />
                                <Route path="reports" element={<Reports />} />
                            </>
                        )}

                        {/* Fallback for unauthorized access */}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Route>
                ) : (
                    <Route path="*" element={<Navigate to="/login" replace />} />
                )}
            </Routes>
        </Router>
    );
}

export default App;
