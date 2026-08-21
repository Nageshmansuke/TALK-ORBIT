import { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { motion } from "framer-motion";
import Profile from "@/pages/profile";
import Chat from "@/pages/chat";
import Auth from "@/pages/auth";
import Settings from "@/pages/settings";
import About from "@/pages/about";
import apiClient from "@/lib/api-client";
import { GET_USERINFO_ROUTE } from "@/lib/constants";
import { useAppStore } from "@/store";
import Logo from "@/components/common/logo";
import AmbientBackground from "@/components/common/ambient-background";
import CallOverlay from "@/components/common/call-overlay";

const PrivateRoute = ({ children }) => {
  const { userInfo } = useAppStore();
  const isAuthenticated = !!userInfo;
  return isAuthenticated ? children : <Navigate to="/auth" />;
};

const AuthRoute = ({ children }) => {
  const { userInfo } = useAppStore();
  const isAuthenticated = !!userInfo;
  return isAuthenticated ? <Navigate to="/chat" /> : children;
};

const LoadingScreen = () => (
  <div className="relative flex h-dvh w-screen items-center justify-center overflow-hidden bg-background">
    <AmbientBackground intensity="subtle" />
    <motion.div
      className="relative z-10 flex flex-col items-center gap-5"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
    >
      <Logo size="lg" />
      <div className="h-0.5 w-28 overflow-hidden rounded-full bg-secondary" aria-label="Loading">
        <motion.div
          className="h-full w-1/2 rounded-full bg-primary"
          animate={{ x: ["-100%", "200%"] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        Connecting
      </p>
    </motion.div>
  </div>
);

function App() {
  const { setUserInfo } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const getUserData = async () => {
      try {
        const response = await apiClient.get(GET_USERINFO_ROUTE, {
          withCredentials: true,
        });
        if (!cancelled && response.status === 200 && response.data.id) {
          setUserInfo(response.data);
        }
      } catch {
        /* not signed in */
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    getUserData();
    return () => {
      cancelled = true;
    };
  }, [setUserInfo]);

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <Router>
      <CallOverlay />
      <Routes>
        <Route path="/about" element={<About />} />
        <Route
          path="/auth"
          element={
            <AuthRoute>
              <Auth />
            </AuthRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <PrivateRoute>
              <Chat />
            </PrivateRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <PrivateRoute>
              <Settings />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/auth" />} />
      </Routes>
    </Router>
  );
}

export default App;
