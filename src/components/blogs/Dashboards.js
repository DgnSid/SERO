import React, { useState } from "react";
import tw from "twin.macro";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";

import { clearAuth, getStoredAuth } from "../../utils/auth";

const Container = styled.div`
  ${tw`relative flex flex-col items-center justify-start min-h-screen bg-center bg-cover px-6 py-12`}
  background-image: url("https://zupimages.net/up/25/30/uwhl.jpg");
`;

const OpacityOverlay = tw.div`absolute inset-0 bg-black opacity-75`;

const Content = tw.div`relative z-10 w-full max-w-4xl flex flex-col items-center`;

const Header = tw.div`flex flex-col items-center mb-12`;

const LogoWrapper = styled.div`
  ${tw`w-32 h-32 rounded-full bg-white flex items-center justify-center mb-6`}
`;

const Heading = tw.h1`text-3xl font-bold text-white mb-2`;
const SubHeading = tw.p`text-lg text-gray-300`;
const WelcomeText = tw.p`text-sm text-gray-400`;

const LocalsContainer = tw.div`grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 w-full`;

const LocalCard = styled.div`
  ${tw`relative overflow-hidden rounded-lg shadow-xl cursor-pointer transition-all duration-300 h-48 flex items-center justify-center`}
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 15px 30px rgba(0, 0, 0, 0.3);
  }
`;

const LocalName = tw.h3`text-2xl font-bold text-white`;

const ToggleButton = styled.div`
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 4rem;
  height: 2rem;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  transition: all 0.3s ease;
  cursor: pointer;
  background-color: ${props => props.isOn ? 'rgba(74, 222, 128, 0.2)' : '#4a5568'};
`;

const ToggleKnob = styled.div`
  height: 1.5rem;
  width: 1.5rem;
  border-radius: 50%;
  background-color: white;
  transition: all 0.3s ease;
  margin-left: ${props => props.isOn ? 'calc(100% - 1.75rem)' : '0.25rem'};
`;

const ToggleText = styled.span`
  position: absolute;
  font-size: 0.625rem;
  font-weight: bold;
  color: ${props => props.isOn ? 'limegreen' : 'red'};
  right: ${props => props.isOn ? '0.5rem' : 'auto'};
  left: ${props => props.isOn ? 'auto' : '0.5rem'};
`;

const SystemToggleContainer = styled.div`
  ${tw`mt-12 flex items-center justify-center gap-4`}
`;

const SystemToggleLabel = styled.span`
  ${tw`text-xl font-bold text-white`}
`;

const SystemToggleButton = styled.div`
  width: 6rem;
  height: 3rem;
  border-radius: 1.5rem;
  display: flex;
  align-items: center;
  transition: all 0.3s ease;
  cursor: pointer;
  background-color: ${props => props.isOn ? 'rgba(74, 222, 128, 0.3)' : 'rgba(239, 68, 68, 0.3)'};
  position: relative;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const SystemToggleKnob = styled.div`
  height: 2.5rem;
  width: 2.5rem;
  border-radius: 50%;
  background-color: white;
  transition: all 0.3s ease;
  margin-left: ${props => props.isOn ? 'calc(100% - 2.75rem)' : '0.25rem'};
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
`;

const SystemToggleText = styled.span`
  position: absolute;
  font-size: 0.875rem;
  font-weight: bold;
  color: ${props => props.isOn ? 'limegreen' : 'red'};
  right: ${props => props.isOn ? '0.75rem' : 'auto'};
  left: ${props => props.isOn ? 'auto' : '0.75rem'};
`;

const LogoutButton = tw.button`mt-4 px-4 py-2 bg-red-500 text-white rounded-md font-semibold transition duration-300 hocus:bg-red-400`;

export default function Dashboard() {
  const navigate = useNavigate();
  const [auth] = useState(() => getStoredAuth());
  const [toggleStates, setToggleStates] = useState({
    local1: false,
    local2: false,
    local3: false
  });
  const [systemStarted, setSystemStarted] = useState(false);

  const toggleState = (local) => {
    setToggleStates(prev => ({
      ...prev,
      [local]: !prev[local]
    }));
  };

  const toggleSystem = () => {
    setSystemStarted(!systemStarted);
    // Ajoutez ici la logique pour démarrer/arrêter le système
    console.log(`Système ${systemStarted ? 'arrêté' : 'démarré'}`);
  };

  const handleLogout = () => {
    clearAuth();
    navigate('/connexion');
  };

  const handleCardClick = (local, e) => {
    if (e.target.closest('.toggle-button')) {
      e.stopPropagation();
      return;
    }
    navigate(`/${local}`);
  };

  return (
    <Container>
      <OpacityOverlay />
      <Content>
        <Header>
          <LogoWrapper>
            <img src="https://zupimages.net/up/25/31/8it1.png" alt="Logo" tw="w-24 h-24" />
          </LogoWrapper>
          <Heading>Tableau de bord ENERGY</Heading>
          <SubHeading>Sélectionnez un local</SubHeading>
          <WelcomeText>
            Connecté en tant que {auth?.profile?.fullName || auth?.user?.email || 'Utilisateur'}
          </WelcomeText>
          <LogoutButton onClick={handleLogout}>Se déconnecter</LogoutButton>
        </Header>

        <LocalsContainer>
          <LocalCard onClick={(e) => handleCardClick('local1', e)}>
            <LocalName>Local 1</LocalName>
            <ToggleButton 
              isOn={toggleStates.local1}
              className="toggle-button"
              onClick={(e) => {
                e.stopPropagation();
                toggleState('local1');
              }}
            >
              <ToggleKnob isOn={toggleStates.local1} />
              <ToggleText isOn={toggleStates.local1}>
                {toggleStates.local1 ? 'ON' : 'OFF'}
              </ToggleText>
            </ToggleButton>
          </LocalCard>

          <LocalCard onClick={(e) => handleCardClick('local2', e)}>
            <LocalName>Local 2</LocalName>
            <ToggleButton 
              isOn={toggleStates.local2}
              className="toggle-button"
              onClick={(e) => {
                e.stopPropagation();
                toggleState('local2');
              }}
            >
              <ToggleKnob isOn={toggleStates.local2} />
              <ToggleText isOn={toggleStates.local2}>
                {toggleStates.local2 ? 'ON' : 'OFF'}
              </ToggleText>
            </ToggleButton>
          </LocalCard>

          <LocalCard onClick={(e) => handleCardClick('local3', e)}>
            <LocalName>Local 3</LocalName>
            <ToggleButton 
              isOn={toggleStates.local3}
              className="toggle-button"
              onClick={(e) => {
                e.stopPropagation();
                toggleState('local3');
              }}
            >
              <ToggleKnob isOn={toggleStates.local3} />
              <ToggleText isOn={toggleStates.local3}>
                {toggleStates.local3 ? 'ON' : 'OFF'}
              </ToggleText>
            </ToggleButton>
          </LocalCard>
        </LocalsContainer>

        <SystemToggleContainer>
          <SystemToggleLabel>
            Système: 
          </SystemToggleLabel>
          <SystemToggleButton 
            isOn={systemStarted}
            onClick={toggleSystem}
          >
            <SystemToggleKnob isOn={systemStarted} />
            <SystemToggleText isOn={systemStarted}>
              {systemStarted ? 'ON' : 'OFF'}
            </SystemToggleText>
          </SystemToggleButton>
        </SystemToggleContainer>
      </Content>
    </Container>
  );
}
