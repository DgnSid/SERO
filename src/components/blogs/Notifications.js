import React from "react";
import { ArrowLeft, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Notifications() {
  const navigate = useNavigate();

  // Données des notifications
  const notifications = [
    {
      icon: <Bell size={32} />,
      title: "Seuil énergétique",
      description: "Le seuil de consommation a été atteint dans le local",
      time: "",
      color: "#3b82f6", // Bleu
      value: "0.50 KWh"
    },
   
  ];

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
          }}>Notifications ENERGY</h1>
          
          {/* Sous-titre */}
          <p style={{
            fontSize: '1.125rem',
            lineHeight: '1.75rem',
            color: 'rgb(209 213 219)',
            marginBottom: '2rem',
            textAlign: 'center'
          }}>Historique des alertes système</p>
        </div>

        {/* Conteneur des cartes */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem'
        }}>
          {notifications.map((notification, index) => (
            <div 
              key={index}
              style={{
                width: '100%',
                borderRadius: '1rem',
                padding: '1.5rem',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(10px)',
                border: `1px solid ${notification.color}20`,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.3s ease',
                cursor: 'pointer',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = `0 12px 40px ${notification.color}30`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.3)';
              }}
            >
              {/* En-tête de la carte */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                marginBottom: '1rem'
              }}>
                {/* Icône */}
                <div style={{
                  width: '3.5rem',
                  height: '3.5rem',
                  borderRadius: '50%',
                  backgroundColor: `${notification.color}20`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '1rem',
                  color: notification.color
                }}>
                  {notification.icon}
                </div>
                
                {/* Titre et valeur */}
                <div style={{ flex: 1 }}>
                  <h3 style={{
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '1.25rem',
                    marginBottom: '0.25rem'
                  }}>{notification.title}</h3>
                  <p style={{
                    color: notification.color,
                    fontWeight: 'bold',
                    fontSize: '1.1rem'
                  }}>{notification.value}</p>
                </div>
                
                {/* Heure */}
                <span style={{
                  color: 'rgb(156 163 175)',
                  fontSize: '0.875rem'
                }}>{notification.time}</span>
              </div>
              
              {/* Description */}
              <p style={{
                color: 'rgb(209 213 219)',
                lineHeight: '1.5',
                marginBottom: '0.5rem'
              }}>{notification.description}</p>
              
              {/* Ligne de séparation */}
              <div style={{
                height: '1px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                margin: '0.75rem 0'
              }}></div>
              
              {/* Action */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end'
              }}>
                <button style={{
                  backgroundColor: 'transparent',
                  color: notification.color,
                  border: 'none',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}