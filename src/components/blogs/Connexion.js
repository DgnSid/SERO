import React, { useState } from "react";
import tw from "twin.macro";
import styled from "styled-components";
import { Eye, EyeOff } from "lucide-react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { apiRequest } from "../../utils/api";
import { clearAuth, needsProfessionalOnboarding, saveAuth } from "../../utils/auth";

const BackButton = styled.button`
  ${tw`absolute top-0 left-0 p-2 bg-white shadow-md`}
  background-color: transparent;
  color: white;
  cursor: pointer;
  z-index: 20;
`;

const Container = styled.div`
  ${tw`relative flex flex-col items-center justify-center h-screen bg-center bg-cover px-6`}
  background-image: url("https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-1.2.1&auto=format&fit=crop&w=1500&q=80");
`;

const OpacityOverlay = tw.div`absolute inset-0 bg-black opacity-75`;

const Content = tw.div`relative z-10 flex flex-col items-center text-center text-gray-100`;

const LogoWrapper = styled.div`
  ${tw`w-32 h-32 rounded-full bg-white flex items-center justify-center mb-6`}
`;

const Heading = tw.h1`text-2xl font-bold mb-4`;
const Text = tw.p`text-sm font-bold mb-6 px-4`;

const UserTypeSelector = tw.div`flex justify-center mb-6`;
const UserTypeButton = styled.button`
  ${tw`px-6 py-2 font-medium mx-2`}
  ${({ active }) => active ? tw`bg-white text-gray-900` : tw`bg-transparent text-white border border-white`}
  border-radius: 9999px;
`;

const FormContainer = tw.div`w-full max-w-xs flex flex-col space-y-4 mb-6`;
const InputField = styled.div`
  ${tw`relative w-full`}
`;

const Input = styled.input`
  ${tw`w-full px-4 py-2 border border-gray-300 bg-transparent text-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500`}
  border-radius: 6px;
`;

const TogglePassword = tw.button`absolute inset-y-0 right-0 flex items-center text-gray-600`;

const ButtonContainer = tw.div`flex flex-col items-center space-y-4`;
const LoginButton = tw.button`w-48 py-2 bg-gray-700 text-white rounded-md font-bold shadow-md transition duration-300 hocus:bg-gray-700`;
const RegisterText = tw.p`text-sm mt-4 cursor-pointer underline text-gray-300 hover:text-gray-100`;

export default function Connexion() {
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState('patient');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation côté client
    if (!formData.email || !formData.password) {
      setError('Veuillez remplir tous les champs');
      setLoading(false);
      return;
    }

    try {
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        body: formData,
      });

      const expectedRole = userType === 'professional' ? 'professional' : 'patient';
      const accountRole = response.data?.profile?.role;

      if (accountRole && accountRole !== expectedRole) {
        clearAuth();
        setError('Le type de compte choisi ne correspond pas à cet utilisateur.');
        setLoading(false);
        return;
      }

      saveAuth(response.data);
      navigate(needsProfessionalOnboarding(response.data) ? '/onboarding-professionnel' : '/dashboard');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <BackButton onClick={() => navigate(-1)}>
        <ArrowLeft size={24} />
      </BackButton>
      <OpacityOverlay />
      <Content>
        <LogoWrapper>
          <img 
            src="https://zupimages.net/up/25/31/8it1.png" 
            alt="Logo SERO" 
            tw="w-24 h-24" 
          />
        </LogoWrapper>
        <Heading>Connexion à SERO</Heading>
        <Text>Accédez à votre espace santé</Text>

        <UserTypeSelector>
          <UserTypeButton 
            type="button"
            active={userType === 'patient'}
            onClick={() => setUserType('patient')}
          >
            Patient
          </UserTypeButton>
          <UserTypeButton 
            type="button"
            active={userType === 'professional'}
            onClick={() => setUserType('professional')}
          >
            Professionnel
          </UserTypeButton>
        </UserTypeSelector>

        {error && (
          <div tw="text-red-500 mb-4 text-sm font-medium">
            {error}
          </div>
        )}

        <FormContainer as="form" onSubmit={handleSubmit}>
          <Input 
            type="email"
            placeholder="Adresse email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          
          <InputField>
            <Input 
              type={showPassword ? "text" : "password"} 
              placeholder="Mot de passe"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <TogglePassword 
              onClick={() => setShowPassword(!showPassword)} 
              type="button"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </TogglePassword>
          </InputField>

          <ButtonContainer>
            <LoginButton type="submit" disabled={loading}>
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </LoginButton>
            <RegisterText>
              <a href="/mot-de-passe-oublie">Mot de passe oublié ?</a>
            </RegisterText>
            <RegisterText>
              <a href="/inscription">Pas encore de compte ? Inscrivez-vous</a>
            </RegisterText>
          </ButtonContainer>
        </FormContainer>
      </Content>
    </Container>
  );
}
