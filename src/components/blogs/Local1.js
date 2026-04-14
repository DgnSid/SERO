import React from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Local1() {
  const navigate = useNavigate();

  // Données du local 1
  const localData = {
    date: "22/07/2025",
    heure: "22:36:51",
    volt: "24.01 V",
    current: "0.70 mA",
    powerReel: "0.02 W",
    powerJour: "2.62 Wh",
    powerTotal: "2.71 Wh"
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
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: 'black',
        opacity: 0.75
      }}></div>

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
      
      <div style={{
        position: 'relative',
        zIndex: 10,
        width: '100%',
        maxWidth: '42rem'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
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
          
          <h1 style={{
            fontSize: '1.875rem',
            lineHeight: '2.25rem',
            fontWeight: 'bold',
            color: 'white',
            marginBottom: '0.5rem'
          }}>Local 1 - ENERGY</h1>
          
          <p style={{
            fontSize: '1.125rem',
            lineHeight: '1.75rem',
            color: 'rgb(209 213 219)',
            marginBottom: '2rem'
          }}>Données en temps réel</p>
        </div>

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
          {Object.entries({
            'Date :': localData.date,
            'Heure :': localData.heure,
            'Volt local 1 :': localData.volt,
            'Current local 1 :': localData.current,
            'Power réel :': localData.powerReel,
            'Power jour :': localData.powerJour,
            'Power total :': localData.powerTotal
          }).map(([label, value], index, array) => (
            <div 
              key={label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: '0.75rem',
                paddingBottom: '0.75rem',
                borderBottom: index === array.length - 1 ? 'none' : '1px solid rgb(55 65 81)'
              }}
            >
              <span style={{
                color: 'rgb(209 213 219)',
                fontWeight: 500
              }}>{label}</span>
              
              <span style={{
                color: label.includes('Power jour') || label.includes('Power total') 
                  ? '#4ade80' 
                  : 'white',
                fontWeight: 'bold',
                fontSize: label.includes('Power jour') || label.includes('Power total') 
                  ? '1.25rem' 
                  : 'inherit'
              }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}