import React from "react";
import { ArrowLeft, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import tw from "twin.macro";
import styled from "styled-components";

const Input = styled.input`
  ${tw`w-full px-4 py-2 border border-gray-300 bg-transparent text-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500`}
  border-radius: 6px;
`;

const ButtonContainer = tw.div`flex flex-col items-center space-y-4`;
const RegisterButton = tw.button`w-48 py-2 bg-gray-700 text-white rounded-md font-bold shadow-md transition duration-300 hocus:bg-gray-700`;
const LoginText = tw.p`text-sm mt-4 cursor-pointer underline text-gray-300 hover:text-gray-100`;

export default function Local3() {
  const navigate = useNavigate();

  // Données du local 3
  const localData = {
    date: "22/07/2025",
    heure: "22:38:26",
    voltage: "220.00 V",
    current: "0.21 A",
    power: "45.30 W",
    powerJour: "32.34 Wh",
    energy: "0.44 KWh",
    frequency: "50.20 Hz",
    pf: "0.65",
    seuil: "0.50"
  };

  const shouldHighlight = (label) => {
    return label.includes('Power jour') || label.includes('Energy') || label.includes('Seuil');
  };

  return (
    <div style={{
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
      minHeight: '100vh',
      backgroundImage: 'url("https://zupimages.net/up/25/30/uwhl.jpg")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      padding: '3rem 1.5rem'
    }}>
      {/* Overlay sombre */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: 'black',
        opacity: 0.75
      }}></div>

      {/* Bouton de retour */}
      <button 
        onClick={() => navigate(-1)}
        style={{
          position: 'absolute',
          top: '1rem',
          left: '1rem',
          padding: '0.5rem',
          borderRadius: '9999px',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          color: 'white',
          cursor: 'pointer',
          zIndex: 20,
          transition: 'all 0.3s ease',
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        onMouseEnter={e => {
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
          e.currentTarget.style.transform = 'scale(1.1)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        <ArrowLeft size={24} />
      </button>

      {/* Bouton de notifications */}
      <button 
        onClick={() => navigate('/notifications')}
        style={{
          position: 'absolute',
          top: '1rem',
          right: '1rem',
          padding: '0.5rem',
          borderRadius: '9999px',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          color: 'white',
          cursor: 'pointer',
          zIndex: 20,
          transition: 'all 0.3s ease',
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
          e.currentTarget.style.transform = 'scale(1.1)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        <Bell size={24} />
        {/* Badge de notification */}
        <div style={{
          position: 'absolute',
          top: '-5px',
          right: '-5px',
          backgroundColor: '#ef4444',
          color: 'white',
          borderRadius: '50%',
          width: '20px',
          height: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.75rem',
          fontWeight: 'bold'
        }}>
          2
        </div>
      </button>
      
      {/* Contenu principal */}
      <div style={{
        position: 'relative',
        zIndex: 10,
        width: '100%',
        maxWidth: '42rem'
      }}>
        {/* En-tête */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          {/* Logo */}
          <div style={{
            width: '6rem',
            height: '6rem',
            borderRadius: '9999px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1.5rem',
            backdropFilter: 'blur(5px)'
          }}>
            <img 
              src="https://zupimages.net/up/25/30/pfx7.png" 
              alt="Logo" 
              style={{ width: '4rem', height: '4rem' }} 
            />
          </div>
          
          {/* Titre */}
          <h1 style={{
            fontSize: '1.875rem',
            lineHeight: '2.25rem',
            fontWeight: 'bold',
            color: 'white',
            marginBottom: '0.5rem',
            textAlign: 'center'
          }}>Local 3 - ENERGY</h1>
        </div>

        {/* Carte des données */}
        <div style={{
          width: '100%',
          borderRadius: '1rem',
          padding: '1.5rem',
          marginBottom: '1.5rem',
          backgroundColor: 'rgba(255, 255, 255, 0.08)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
        }}>
          {/* Lignes de données */}
          {Object.entries({
            'Date :': localData.date,
            'Heure :': localData.heure,
            'Voltage local 3 :': localData.voltage,
            'Current :': localData.current,
            'Power :': localData.power,
            'Power jour  :': localData.powerJour,
            'Energy :': localData.energy,
            'Frequency :': localData.frequency,
            'Pf :': localData.pf,
            'Seuil :': localData.seuil
          }).map(([label, value], index, array) => (
            <div 
              key={label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: '0.75rem',
                paddingBottom: '0.75rem',
                borderBottom: index === array.length - 1 ? 'none' : '1px solid rgba(55, 65, 81, 0.5)'
              }}
            >
              <span style={{
                color: 'rgb(209 213 219)',
                fontWeight: 500,
                fontSize: '0.95rem'
              }}>{label}</span>
              
              <span style={{
                color: shouldHighlight(label) ? '#4ade80' : 'white',
                fontWeight: 'bold',
                fontSize: shouldHighlight(label) ? '1.1rem' : '1rem',
                textAlign: 'right'
              }}>{value}</span>
            </div>
          ))}
        </div>

        <span style={{
          color: 'rgb(209 213 219)',
          fontSize: '1rem',
          fontWeight: 'bold',
          textAlign: 'center',
          display: 'block',
          margin: '0 auto',
        }}>
          Entrez un nouveau seuil ici !
        </span>

        <Input 
          type="text" 
          placeholder="Entrez un seuil" 
          name="fullName"
        />
        
        <ButtonContainer style={{padding:'10px'}}>
          <RegisterButton>Soumettre</RegisterButton>
          <LoginText><a href="/connexion">Vous avez un compte? Connectez-vous !</a></LoginText>
        </ButtonContainer>

        {/* Indicateur de statut */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: '1rem'
        }}>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: '#4ade80',
            marginRight: '8px'
          }}></div>
          <span style={{
            color: 'rgb(209 213 219)',
            fontSize: '0.9rem'
          }}>Système opérationnel</span>
        </div>
      </div>
    </div>
  );
}