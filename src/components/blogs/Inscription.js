import React, { useState } from "react";
import tw from "twin.macro";
import styled from "styled-components";
import { Eye, EyeOff } from "lucide-react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { apiRequest } from "../../utils/api";
import { needsProfessionalOnboarding, saveAuth } from "../../utils/auth";

const BackButton = styled.button`
  ${tw`absolute p-2 bg-white shadow-md`}
  top: 1rem;
  left: 1rem;
  background-color: transparent;
  color: white;
  cursor: pointer;
  z-index: 20;
`;

const BackgroundContainer = styled.div`
  ${tw`min-h-screen w-full`}
  background-image: url("https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-1.2.1&auto=format&fit=crop&w=1500&q=80");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
`;

const OpacityOverlay = tw.div`absolute inset-0 bg-black opacity-75`;

const Content = styled.div`
  ${tw`relative z-10 flex flex-col items-center justify-center min-h-screen px-6 py-12 text-center text-gray-100`}
`;

const LogoWrapper = styled.div`
  ${tw`w-32 h-32 rounded-full bg-white flex items-center justify-center mb-6`}
`;

const Heading = tw.h1`text-2xl font-bold mb-4`;
const Text = tw.p`text-sm font-bold mb-6 px-4`;

const UserTypeSelector = tw.div`flex justify-center mb-8`;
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
const SubmitButton = tw.button`w-48 py-2 bg-gray-700 text-white rounded-md font-bold shadow-md transition duration-300 hocus:bg-gray-700`;
const LoginText = tw.p`text-sm mt-4 cursor-pointer underline text-gray-300 hover:text-gray-100`;

export default () => {
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState('patient');
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    password: '',
    professionalId: ''
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await apiRequest('/auth/register', {
        method: 'POST',
        body: {
          fullName: formData.fullName,
          email: formData.email,
          phoneNumber: formData.phoneNumber,
          password: formData.password,
          role: userType,
          professionalId: userType === 'professional' ? formData.professionalId : undefined,
        },
      });

      if (response.data?.session?.accessToken) {
        saveAuth(response.data);
        navigate(
          needsProfessionalOnboarding(response.data) ? '/onboarding-professionnel' : '/dashboard'
        );
        return;
      }

      window.alert(response.message);
      navigate('/connexion');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <BackgroundContainer>
      <BackButton onClick={() => navigate(-1)}>
        <ArrowLeft size={24} />
      </BackButton>
      <OpacityOverlay />
      <Content>
        <LogoWrapper>
          <img src="https://zupimages.net/up/25/31/8it1.png" alt="Logo" tw="w-24 h-24" />
        </LogoWrapper>
        <Heading>Rejoignez SERO</Heading>
        <Text>Commencez votre parcours santé connectée</Text>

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
            type="text" 
            placeholder="Nom complet" 
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            required
          />

          <Input 
            type="email" 
            placeholder="Adresse email" 
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <Input 
            type="tel" 
            placeholder="Numéro de téléphone" 
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleChange}
            required
          />

          {userType === 'professional' && (
            <Input 
              type="text" 
              placeholder="Numéro RPPS" 
              name="professionalId"
              value={formData.professionalId}
              onChange={handleChange}
              required
            />
          )}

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
              type="button" 
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </TogglePassword>
          </InputField>

          <ButtonContainer>
            <SubmitButton type="submit" disabled={loading}>
              {loading ? 'Inscription en cours...' : "S'inscrire"}
            </SubmitButton>
            <LoginText>
              <a href="/connexion">Vous avez un compte? Connectez-vous</a>
            </LoginText>
          </ButtonContainer>
        </FormContainer>
      </Content>
    </BackgroundContainer>
  );
};
