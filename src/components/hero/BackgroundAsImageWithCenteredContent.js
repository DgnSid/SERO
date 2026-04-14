import React from "react";
import tw from "twin.macro";
import styled from "styled-components";

const Container = styled.div`
  ${tw`relative flex flex-col items-center justify-center h-screen bg-center bg-cover px-6`}
  background-image: url("https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=1500&q=80");
`;

const OpacityOverlay = tw.div`absolute inset-0 bg-black opacity-75`;

const Content = tw.div`relative z-10 flex flex-col items-center text-center text-gray-100`;

const LogoWrapper = styled.div`
  ${tw`w-32 h-32 rounded-full bg-white flex items-center justify-center mb-6`}
`;

const Heading = tw.h1`text-2xl font-bold mb-4`;
const Text = tw.p`text-sm font-bold mb-6 px-4`; // Texte mis en gras

const ButtonContainer = tw.div`flex flex-col space-y-4`;
const PrimaryButton = tw.button`w-48 py-2 bg-gray-700 text-white rounded-full font-bold shadow-md transition duration-300 hocus:bg-gray-700`;
const SecondaryButton = tw.button`w-48 py-2 bg-gray-100 text-primary-900 rounded-full font-bold shadow-md transition duration-300 hocus:bg-gray-300`;

export default () => {
  return (
    <Container>
      <OpacityOverlay />
      <Content>
        <LogoWrapper>
          <img src="https://zupimages.net/up/25/31/8it1.png" alt="Logo" tw="w-24 h-24 rounded-full" />
        </LogoWrapper>
        <Heading>Votre santé connectée avec SERO</Heading>
        <Text>
La plateforme innovante pour le suivi médical personnalisé et la connexion avec vos professionnels de santé.        </Text>
        <ButtonContainer>
          <PrimaryButton><a href="/connexion">Accéder à mon espace</a></PrimaryButton>
          <SecondaryButton>  <a href="/inscription">S'inscrire sur SERO</a></SecondaryButton>
        </ButtonContainer>
      </Content>
    </Container>
  );
};
