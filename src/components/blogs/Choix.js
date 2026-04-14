import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import tw from "twin.macro";
import styled from "styled-components";

const Container = styled.div`
  ${tw`relative flex flex-col items-center justify-center h-screen bg-center bg-cover px-6`}
  background-image: url("https://zupimages.net/up/25/09/5xtm.png");
`;

const OpacityOverlay = tw.div`absolute inset-0 bg-black opacity-75`;
const Content = tw.div`relative z-10 flex flex-col items-center text-center text-gray-100`;

const LogoWrapper = styled.div`
  ${tw`w-32 h-32 rounded-full bg-white flex items-center justify-center mb-6`}
`;

const Heading = tw.h1`text-2xl font-bold mb-4`;
const Text = tw.p`text-sm font-bold mb-6 px-4`; // Texte en gras

const ChoiceContainer = tw.div`flex space-x-6 mb-6`; // Alignement sur une ligne
const Choice = tw.label`flex items-center space-x-2 cursor-pointer`; 
const RadioButton = tw.input`w-5 h-5 text-primary-500 cursor-pointer`;

const ButtonContainer = tw.div`flex flex-col items-center space-y-4`;
const RegisterButton = tw.button`w-48 py-2 bg-gray-700 text-white rounded-md font-bold shadow-md transition duration-300 hocus:bg-gray-500 disabled:opacity-50`;
const LoginText = tw.p`text-sm mt-4 cursor-pointer underline text-gray-300 hover:text-gray-100`;

export default () => {
  const [selectedChoice, setSelectedChoice] = useState("");  
  const navigate = useNavigate();
  const handleRegister = () => {
    if (selectedChoice) {
      const paths = {
        convoyeur: "/convoyeurs",
        client: "/clients",
        professionnel: "/professionnels"
      };
      navigate(paths[selectedChoice]);
    }
  };

  return (
    <Container>
      <OpacityOverlay />
      <Content>
        <LogoWrapper>
          <img src="https://zupimages.net/up/25/09/bvzi.png" alt="Logo" tw="w-24 h-24" />
        </LogoWrapper>
        <Heading>Inscrivez-vous sur OTTOFRET !</Heading>
        <Text>Choisissez votre profil et inscrivez-vous !</Text>
        <ChoiceContainer>
          <Choice>
            <RadioButton type="radio" name="userType" value="convoyeur" onChange={(e) => setSelectedChoice(e.target.value)} />
            <span>Convoyeur</span>
          </Choice>
          <Choice>
            <RadioButton type="radio" name="userType" value="client" onChange={(e) => setSelectedChoice(e.target.value)} />
            <span>Client</span>
          </Choice>
          <Choice>
            <RadioButton type="radio" name="userType" value="professionnel" onChange={(e) => setSelectedChoice(e.target.value)} />
            <span>Professionnel</span>
          </Choice>
        </ChoiceContainer>
        <ButtonContainer>
          <RegisterButton onClick={handleRegister} disabled={!selectedChoice}>
            S'inscrire
          </RegisterButton>
          <LoginText><a href="/connexion">Déjà inscrit ? Connectez-vous</a></LoginText>
        </ButtonContainer>
      </Content>
    </Container>
  );
};
