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

const FormBox = styled.div`
  ${tw`w-full max-w-lg p-6 rounded-2xl shadow-lg`}
  background-color: rgba(255, 255, 255, 0.9);
`;

const SectionTitle = styled.h2`
  ${tw`text-xl font-bold mb-6 text-center`}
  color: #064e3b;
`;

const Input = styled.input`
  ${tw`w-full p-3 mb-4 border rounded-lg text-gray-800`}
  border: 2px solid #ccc;
  background: transparent;
  &:focus {
    outline: none;
    border-color: #2563EB;
  }
`;

const Button = styled.button`
  ${tw`w-full py-3 px-4 rounded-lg text-white text-lg font-semibold transition duration-300 mt-4`}
  background: linear-gradient(135deg, #2563EB, #1E40AF);
  &:hover {
    filter: brightness(90%);
  }
`;

const BackButton = styled.button`
  ${tw`absolute top-0 left-0 p-2 bg-transparent text-white`}
`;

export default function ModifierInformations() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: ""
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <Container>
      <BackButton onClick={() => navigate(-1)}>
        <ArrowLeft size={24} />
      </BackButton>
      <Title>Modifier vos informations</Title>
      <FormBox>
        <SectionTitle>Modifier vos informations</SectionTitle>
        <Input
          type="text"
          name="nom"
          placeholder="Nom"
          value={formData.nom}
          onChange={handleChange}
        />
        <Input
          type="text"
          name="prenom"
          placeholder="Prénom"
          value={formData.prenom}
          onChange={handleChange}
        />
        <Input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
        />
        <Button>Enregistrer les modifications</Button>
      </FormBox>
    </Container>
  );
}
