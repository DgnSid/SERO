import React from "react";
import styled from "styled-components";
import tw from "twin.macro";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const BackButton = styled.button`
  ${tw`absolute top-0 left-0 p-2  bg-white shadow-md text-white`}
  background-color: transparent; /* Gris clair */
`;


const Container = styled.div`
  ${tw`flex flex-col items-center justify-center min-h-screen px-6`}
  background-image: url("https://zupimages.net/up/25/09/5xtm.png");
  background-size: cover;
  background-position: center;
  background-blend-mode: overlay;
  background-color: rgba(0, 0, 0, 0.7);
`;

const Title = styled.h1`
  ${tw`text-3xl font-bold text-white mb-8 mt-10 text-center`}
`;

const Form = styled.form`
  ${tw`bg-transparent p-8 rounded-lg w-full max-w-lg`}
  backdrop-filter: blur(8px);
`;

const Label = styled.label`
  ${tw`block text-gray-300 text-sm font-semibold mb-2`}
`;
const Text = tw.p`text-sm font-bold mb-6 px-4 text-white text-center`; // Texte en gras

const Input = styled.input`
  ${tw`w-full px-4 py-2 mb-4 border border-gray-500 text-white bg-transparent focus:outline-none focus:ring-2 focus:ring-gray-400 rounded-md`}
`;

const Button = styled.button`
  ${tw`w-full py-3 bg-gradient-to-r from-green-700 to-teal-500 text-white font-bold rounded-md shadow-md transition duration-300`}
  &:hover {
    filter: brightness(110%);
  }
`;

export default function Formulaire() {
      const navigate = useNavigate();

  return (
    <Container>
   <BackButton onClick={() => navigate(-1)}>
  <ArrowLeft size={24} />
</BackButton>

      <Title>Soumettez vos informations !</Title>
      <Text>Soumettez vos informations et faites une demande de convoyage.</Text>
      <Form>
        <Label>Nom:</Label>
        <Input type="text" required />

        <Label>Prénom:</Label>
        <Input type="text" required />

        <Label>Contact:</Label>
        <Input type="text" required />

        <Label>Email:</Label>
        <Input type="email" required />

        <Label>Marque de voiture:</Label>
        <Input type="text" required />

        <Label>Numéro de plaque:</Label>
        <Input type="text" required />

        <Label>Adresse de départ:</Label>
        <Input type="text" required />

        <Label>Adresse d'arrivée:</Label>
        <Input type="text" required />

        <Button type="submit">Soumettre</Button>
      </Form>
    </Container>
  );
}
