import React, { useState } from "react";
import styled from "styled-components";
import tw from "twin.macro";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const Container = styled.div`
  ${tw`flex flex-col items-center justify-center min-h-screen px-4`}
  background: linear-gradient(135deg, #064e3b, #6ee7b7);
`;

const Title = styled.h1`
  ${tw`text-3xl font-bold text-white mb-8 text-center mt-10`}
`;

const HistoryBox = styled.div`
  ${tw`w-full max-w-2xl p-6 rounded-2xl shadow-lg`}
  background-color: rgba(255, 255, 255, 0.9);
`;

const SectionTitle = styled.h2`
  ${tw`text-xl font-bold mb-4`}
  color: #064e3b; /* Couleur personnalisée pour "Détails de la mission" */
`;

const DetailRow = styled.p`
  ${tw`text-gray-700 mb-2`}
`;

const Label = styled.span`
  ${tw`font-bold`}
  color: #2563EB; /* Couleur personnalisée pour les labels */
`;

const Button = styled.button`
  ${tw`w-full py-3 px-4 rounded-lg text-white text-lg font-semibold transition duration-300 mt-4`}
  background-color: ${({ color }) => color};
  &:hover {
    filter: brightness(90%);
  }
`;

const BackButton = styled.button`
  ${tw`absolute top-0 left-0 p-2 bg-transparent text-white`}
`;

export default function HistoriqueMissions() {
  const navigate = useNavigate();
  const [editMode, setEditMode] = useState(false);

  return (
    <Container>
      <BackButton onClick={() => navigate(-1)}>
        <ArrowLeft size={24} />
      </BackButton>
      <Title>Historique des missions</Title>
      <HistoryBox>
        <SectionTitle>Détails de la mission</SectionTitle>
        <DetailRow><Label>Nom:</Label> Jean Dupont</DetailRow>
        <DetailRow><Label>Marque de voiture:</Label> Toyota</DetailRow>
        <DetailRow><Label>Numéro de plaque:</Label> ABC-1234</DetailRow>
        <DetailRow><Label>Adresse de départ:</Label> Cotonou</DetailRow>
        <DetailRow><Label>Adresse d'arrivée:</Label> Parakou</DetailRow>
        <Button color="#2563EB" onClick={() => setEditMode(!editMode)}>
          Modifier la mission
        </Button>
        <Button color="#D97706">Voir position Convoyeur</Button>
      </HistoryBox>
    </Container>
  );
}
