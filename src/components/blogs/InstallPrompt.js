import React, { useEffect, useState } from "react";
import styled, { keyframes } from "styled-components";
import { Download, Monitor, Smartphone, X } from "lucide-react";

const slideUp = keyframes`from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15,23,42,.7);
  backdrop-filter: blur(6px);
  z-index: 9999;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 0 0 24px;
  @media(min-width:640px){ align-items: center; padding: 20px; }
`;

const Card = styled.div`
  background: #fff;
  border-radius: 24px 24px 16px 16px;
  width: 100%;
  max-width: 460px;
  padding: 28px 24px 22px;
  box-shadow: 0 24px 80px rgba(0,0,0,.3);
  animation: ${slideUp} .35s ease;
  @media(min-width:640px){ border-radius: 24px; }
`;

const Header = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
`;

const AppIcon = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 16px;
  background: linear-gradient(135deg, #0f172a, #1e3a5f);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 22px;
  font-weight: 900;
  color: #14b8a6;
  letter-spacing: -1px;
`;

const HeaderText = styled.div`flex: 1;`;
const AppName = styled.div`font-size: 18px; font-weight: 900; color: #0f172a; margin-bottom: 4px;`;
const AppDesc = styled.div`font-size: 13px; font-weight: 600; color: #64748b; line-height: 1.5;`;

const CloseBtn = styled.button`
  width: 32px; height: 32px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #64748b;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  &:hover { background: #fee2e2; border-color: #fca5a5; color: #ef4444; }
`;

const Badges = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 20px;
`;

const Badge = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  background: #f0fdfa;
  border: 1px solid #99f6e4;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  color: #0f766e;
`;

const Actions = styled.div`display: flex; gap: 10px;`;

const InstallBtn = styled.button`
  flex: 1;
  padding: 13px;
  background: linear-gradient(135deg, #0f172a, #1e3a5f);
  color: #fff;
  border: none;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: filter .15s;
  &:hover { filter: brightness(1.1); }
`;

const SkipBtn = styled.button`
  padding: 13px 18px;
  background: #f1f5f9;
  color: #475569;
  border: none;
  border-radius: 14px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background .15s;
  &:hover { background: #e2e8f0; }
`;

const Note = styled.div`
  text-align: center;
  font-size: 11.5px;
  font-weight: 600;
  color: #94a3b8;
  margin-top: 12px;
`;

// ── Hook to capture the beforeinstallprompt event globally ──
let _deferredPrompt = null;

export function usePWAInstall() {
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (_deferredPrompt) { setPrompt(_deferredPrompt); return; }

    const handler = (e) => {
      e.preventDefault();
      _deferredPrompt = e;
      setPrompt(e);
    };

    const installed_handler = () => setInstalled(true);

    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", installed_handler);
    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", installed_handler);
    };
  }, []);

  const triggerInstall = async () => {
    if (!prompt) return false;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") {
      _deferredPrompt = null;
      setPrompt(null);
      setInstalled(true);
    }
    return outcome === "accepted";
  };

  const dismiss = () => {
    _deferredPrompt = null;
    setPrompt(null);
  };

  return { canInstall: !!prompt && !installed, installed, triggerInstall, dismiss };
}

// ── Visual component ──
export default function InstallPrompt({ onDismiss }) {
  const { canInstall, triggerInstall, dismiss } = usePWAInstall();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (canInstall) {
      // Short delay so the page has time to render first
      const t = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(t);
    }
  }, [canInstall]);

  const handleDismiss = () => {
    setVisible(false);
    dismiss();
    onDismiss?.();
    // Remember dismissal for 7 days
    localStorage.setItem("sero-install-dismissed", Date.now().toString());
  };

  const handleInstall = async () => {
    const accepted = await triggerInstall();
    if (accepted) setVisible(false);
  };

  if (!visible) return null;

  // Don't show again if dismissed within 7 days
  const dismissedAt = Number(localStorage.getItem("sero-install-dismissed") || 0);
  if (Date.now() - dismissedAt < 7 * 24 * 60 * 60 * 1000) return null;

  return (
    <Overlay onClick={handleDismiss}>
      <Card onClick={(e) => e.stopPropagation()}>
        <Header>
          <AppIcon>S<span style={{color:"#fff"}}>E</span></AppIcon>
          <HeaderText>
            <AppName>Installer SERO</AppName>
            <AppDesc>Accédez à vos consultations, ordonnances et appels vidéo directement depuis votre écran d'accueil.</AppDesc>
          </HeaderText>
          <CloseBtn onClick={handleDismiss}><X size={14}/></CloseBtn>
        </Header>

        <Badges>
          <Badge><Smartphone size={12}/> Application mobile</Badge>
          <Badge><Monitor size={12}/> Application desktop</Badge>
          <Badge><Download size={12}/> Fonctionne hors-ligne</Badge>
        </Badges>

        <Actions>
          <SkipBtn onClick={handleDismiss}>Continuer sur le web</SkipBtn>
          <InstallBtn onClick={handleInstall}>
            <Download size={15}/> Installer l'application
          </InstallBtn>
        </Actions>

        <Note>
          Gratuit • Aucune app store requise • Données sécurisées
        </Note>
      </Card>
    </Overlay>
  );
}
