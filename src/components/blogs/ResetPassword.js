import React, { useEffect, useState } from "react";
import tw from "twin.macro";
import styled from "styled-components";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { apiRequest } from "../../utils/api";
import { clearAuth } from "../../utils/auth";

const BackButton = styled.button`
  ${tw`absolute top-0 left-0 p-2 bg-white shadow-md`}
  background-color: transparent;
  color: white;
  cursor: pointer;
  z-index: 20;
`;

const Container = styled.div`
  ${tw`relative flex flex-col items-center justify-center min-h-screen bg-center bg-cover px-6`}
  background-image: url("https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-1.2.1&auto=format&fit=crop&w=1500&q=80");
`;

const OpacityOverlay = tw.div`absolute inset-0 bg-black opacity-75`;
const Content = tw.div`relative z-10 flex flex-col items-center text-center text-gray-100`;
const LogoWrapper = styled.div`
  ${tw`w-32 h-32 rounded-full bg-white flex items-center justify-center mb-6`}
`;
const Heading = tw.h1`text-2xl font-bold mb-4`;
const Text = tw.p`text-sm font-bold mb-6 px-4 max-w-sm`;
const FormContainer = tw.form`w-full max-w-xs flex flex-col space-y-4 mb-6`;
const Input = styled.input`
  ${tw`w-full px-4 py-2 border border-gray-300 bg-transparent text-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500`}
  border-radius: 6px;
`;
const SubmitButton = tw.button`w-48 self-center py-2 bg-gray-700 text-white rounded-md font-bold shadow-md transition duration-300 hocus:bg-gray-600`;

const readResetTokens = () => {
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const queryParams = new URLSearchParams(window.location.search);

  return {
    accessToken: hashParams.get("access_token") || queryParams.get("access_token") || "",
    refreshToken: hashParams.get("refresh_token") || queryParams.get("refresh_token") || "",
  };
};

export default function ResetPassword() {
  const navigate = useNavigate();
  const [tokens, setTokens] = useState({ accessToken: "", refreshToken: "" });
  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setTokens(readResetTokens());
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!tokens.accessToken || !tokens.refreshToken) {
      setError("Le lien de réinitialisation est incomplet ou expiré.");
      setLoading(false);
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      setLoading(false);
      return;
    }

    try {
      const response = await apiRequest("/auth/reset-password", {
        method: "POST",
        body: {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          newPassword: formData.newPassword,
        },
      });

      clearAuth();
      setSuccess(response.message);

      window.setTimeout(() => {
        navigate("/connexion");
      }, 1500);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <BackButton onClick={() => navigate("/connexion")}>
        <ArrowLeft size={24} />
      </BackButton>
      <OpacityOverlay />
      <Content>
        <LogoWrapper>
          <img src="https://zupimages.net/up/25/31/8it1.png" alt="Logo SERO" tw="w-24 h-24" />
        </LogoWrapper>
        <Heading>Nouveau mot de passe</Heading>
        <Text>Choisissez un nouveau mot de passe pour finaliser la récupération du compte.</Text>

        {error && <div tw="text-red-400 mb-4 text-sm font-medium">{error}</div>}
        {success && <div tw="text-green-400 mb-4 text-sm font-medium">{success}</div>}

        <FormContainer onSubmit={handleSubmit}>
          <Input
            type="password"
            placeholder="Nouveau mot de passe"
            value={formData.newPassword}
            onChange={(event) =>
              setFormData((previous) => ({ ...previous, newPassword: event.target.value }))
            }
            required
          />

          <Input
            type="password"
            placeholder="Confirmer le mot de passe"
            value={formData.confirmPassword}
            onChange={(event) =>
              setFormData((previous) => ({ ...previous, confirmPassword: event.target.value }))
            }
            required
          />

          <SubmitButton type="submit" disabled={loading}>
            {loading ? "Mise à jour..." : "Réinitialiser"}
          </SubmitButton>
        </FormContainer>
      </Content>
    </Container>
  );
}
