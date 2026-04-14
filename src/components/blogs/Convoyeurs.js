import React, { useState } from "react";
import tw from "twin.macro";
import styled from "styled-components";
import { Eye, EyeOff } from "lucide-react";

const Container = styled.div`
  ${tw`relative flex flex-col items-center justify-center h-screen bg-center bg-cover`}
  background-image: url("https://zupimages.net/up/25/09/5xtm.png");
`;

const OpacityOverlay = tw.div`absolute inset-0 bg-black opacity-75`;

const Content = tw.div`relative z-10 flex flex-col items-center text-center text-gray-100`;

const LogoWrapper = styled.div`
  ${tw`w-32 h-32 rounded-full bg-white flex items-center justify-center mb-6`}
`;

const Heading = tw.h1`text-2xl font-bold mb-4`;
const Text = tw.p`text-sm font-bold mb-6 px-4`;

const FormContainer = tw.div`w-full max-w-xs flex flex-col space-y-4 mb-6`;
const InputField = styled.div`
  ${tw`relative w-full`}
`;

const Input = styled.input`
  ${tw`w-full px-4 py-2 border border-gray-300 bg-transparent text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-500`}
  border-radius: 6px;
`;

const FileInput = styled.input`
  ${tw`w-full px-4 py-2 border border-gray-300 text-gray-900 bg-transparent cursor-pointer focus:outline-none`}
  border-radius: 6px;
`;

const TogglePassword = tw.button`absolute inset-y-0 right-0 flex items-center text-gray-600`;

const ButtonContainer = tw.div`flex flex-col items-center space-y-4`;
const RegisterButton = tw.button`w-48 py-2 bg-gray-700 text-white rounded-md font-bold shadow-md transition duration-300 hocus:bg-gray-700`;
const LoginText = tw.p`text-sm mt-4 cursor-pointer underline text-gray-300 hover:text-gray-100`;

export default () => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Container>
      <OpacityOverlay />
      <Content>
        <LogoWrapper>
          <img src="https://zupimages.net/up/25/09/bvzi.png" alt="Logo" tw="w-24 h-24" />
        </LogoWrapper>
        <Heading>Inscription sur OTTOFRET</Heading>
        <Text>Inscrivez vous en tant que convoyeur !</Text>
        <FormContainer>
          <Input type="text" placeholder="Nom" />
          <Input type="text" placeholder="Prénoms" />
          <Input type="email" placeholder="Email" />
          <Input type="tel" placeholder="Téléphone" />
          <FileInput type="file" accept=".jpg,.jpeg,.png,.pdf,.doc,.docx" />
          <InputField>
            <Input type={showPassword ? "text" : "password"} placeholder="Mot de passe" />
            <TogglePassword onClick={() => setShowPassword(!showPassword)} type="button">
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </TogglePassword>
          </InputField>
        </FormContainer>
        <ButtonContainer>
          <RegisterButton>S'inscrire</RegisterButton>
          <LoginText><a href="/connexion">Vous avez déjà un compte? Connectez-vous !</a></LoginText>
        </ButtonContainer>
      </Content>
    </Container>
  );
};
