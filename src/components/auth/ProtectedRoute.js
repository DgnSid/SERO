import React from "react";
import { Navigate, useLocation } from "react-router-dom";

import { getStoredAuth, isAuthenticated, needsProfessionalOnboarding } from "../../utils/auth";

export default function ProtectedRoute({
  children,
  allowIncompleteProfessional = false,
  requireProfessional = false,
}) {
  const location = useLocation();
  const auth = getStoredAuth();

  if (!isAuthenticated()) {
    return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  }

  if (requireProfessional && auth?.profile?.role !== "professional") {
    return <Navigate to="/dashboard" replace />;
  }

  if (needsProfessionalOnboarding(auth) && !allowIncompleteProfessional) {
    return <Navigate to="/onboarding-professionnel" replace />;
  }

  if (
    allowIncompleteProfessional &&
    auth?.profile?.role === "professional" &&
    auth?.profile?.onboardingCompleted
  ) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
