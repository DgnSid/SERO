import React, { useEffect, useRef } from "react";
import styled, { keyframes } from "styled-components";
import {
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Video,
  VideoOff,
} from "lucide-react";

/* ─────────────────────────────────────────────
   ANIMATIONS
───────────────────────────────────────────── */
const fadeIn  = keyframes`from{opacity:0}to{opacity:1}`;
const slideUp = keyframes`from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}`;
const pulse   = keyframes`0%,100%{transform:scale(1)}50%{transform:scale(1.08)}`;
const ring    = keyframes`
  0%  { box-shadow: 0 0 0 0   rgba(34,197,94,.6); }
  70% { box-shadow: 0 0 0 18px rgba(34,197,94,0); }
  100%{ box-shadow: 0 0 0 0   rgba(34,197,94,0); }
`;
const spin = keyframes`to{transform:rotate(360deg)}`;

/* ─────────────────────────────────────────────
   INCOMING CALL TOAST  (bottom-right)
───────────────────────────────────────────── */
const IncomingToast = styled.div`
  position: fixed;
  bottom: 28px;
  right: 28px;
  z-index: 2000;
  width: 310px;
  background: #0f172a;
  border: 1px solid rgba(255,255,255,.1);
  border-radius: 22px;
  padding: 22px 22px 18px;
  box-shadow: 0 24px 60px rgba(0,0,0,.55);
  animation: ${slideUp} 0.3s ease;
`;

const ToastCallerRow = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;
`;

const ToastAvatar = styled.div`
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: linear-gradient(135deg, #14b8a6, #3b82f6);
  color: #fff;
  font-weight: 900;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  animation: ${ring} 1.4s infinite;
`;

const ToastCallerInfo = styled.div`flex: 1;`;
const ToastCallerName = styled.div`font-size: 15px; font-weight: 800; color: #fff; margin-bottom: 3px;`;
const ToastCallerSub  = styled.div`font-size: 12px; font-weight: 600; color: #64748b;`;

const ToastActions = styled.div`display: flex; gap: 10px;`;

const ToastBtn = styled.button`
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 14px;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  transition: filter .15s, transform .15s;
  &:hover { filter: brightness(1.12); transform: translateY(-1px); }
  background: ${({ $reject }) => $reject ? "#ef4444" : "#22c55e"};
  color: #fff;
`;

/* ─────────────────────────────────────────────
   RINGING-OUT OVERLAY  (fixed, center)
───────────────────────────────────────────── */
const RingOutOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(15,23,42,.92);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: ${fadeIn} .2s ease;
`;

const RingOutCard = styled.div`
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
`;

const RingOutAvatar = styled.div`
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: linear-gradient(135deg, #8b5cf6, #3b82f6);
  color: #fff;
  font-weight: 900;
  font-size: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: ${pulse} 1.6s ease-in-out infinite;
`;

const RingOutName = styled.div`font-size: 22px; font-weight: 900; color: #fff;`;
const RingOutSub  = styled.div`font-size: 14px; font-weight: 600; color: #64748b;`;

const EndCallBtn = styled.button`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: none;
  background: #ef4444;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  margin-top: 12px;
  transition: filter .15s;
  &:hover { filter: brightness(1.12); }
`;

/* ─────────────────────────────────────────────
   ACTIVE CALL SCREEN  (fullscreen overlay)
───────────────────────────────────────────── */
const CallScreen = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: #000;
  display: flex;
  flex-direction: column;
  animation: ${fadeIn} .2s ease;
`;

const RemoteVideoEl = styled.video`
  width: 100%;
  flex: 1;
  object-fit: cover;
  background: #0f172a;
`;

const LocalVideoEl = styled.video`
  position: absolute;
  bottom: 108px;
  right: 20px;
  width: 140px;
  height: 96px;
  object-fit: cover;
  border-radius: 14px;
  border: 2px solid rgba(255,255,255,.2);
  background: #1e293b;
  z-index: 10;
`;

const CallTopBar = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 16px 20px;
  background: linear-gradient(to bottom, rgba(0,0,0,.7), transparent);
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 11;
`;

const CallTopName = styled.div`font-size: 16px; font-weight: 800; color: #fff;`;
const CallDurationEl = styled.div`
  font-size: 13px;
  font-weight: 700;
  color: rgba(255,255,255,.7);
  background: rgba(0,0,0,.4);
  padding: 4px 12px;
  border-radius: 999px;
`;

const ConnectingSpinner = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background: #0f172a;
  z-index: 5;
`;
const Spinner = styled.div`
  width: 40px; height: 40px;
  border: 3px solid rgba(255,255,255,.15);
  border-top-color: #14b8a6;
  border-radius: 50%;
  animation: ${spin} .8s linear infinite;
`;

const CallControls = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px;
  background: linear-gradient(to top, rgba(0,0,0,.75), transparent);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  z-index: 11;
`;

const CtrlBtn = styled.button`
  width: 54px;
  height: 54px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: filter .15s, transform .15s;
  &:hover { filter: brightness(1.15); transform: translateY(-2px); }
  background: ${({ $danger, $off }) =>
    $danger ? "#ef4444" : $off ? "#475569" : "rgba(255,255,255,.15)"};
  color: #fff;
`;

/* ─────────────────────────────────────────────
   ERROR TOAST
───────────────────────────────────────────── */
const ErrorToast = styled.div`
  position: fixed;
  bottom: 28px;
  right: 28px;
  z-index: 2100;
  background: #1e293b;
  border: 1px solid rgba(239,68,68,.4);
  border-radius: 14px;
  padding: 14px 20px;
  font-size: 13.5px;
  font-weight: 700;
  color: #f87171;
  box-shadow: 0 12px 40px rgba(0,0,0,.4);
  animation: ${slideUp} .2s ease;
`;

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const initials = (name) =>
  name ? name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase() : "?";

/* ─────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────── */
export default function CallUI({
  callState,
  localStream,
  remoteStream,
  incomingCall,
  remoteName,
  isMuted,
  isCameraOff,
  callDuration,
  callError,
  answerCall,
  rejectCall,
  endCall,
  toggleMute,
  toggleCamera,
}) {
  const localVideoRef  = useRef(null);
  const remoteVideoRef = useRef(null);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  return (
    <>
      {/* ── Incoming call ── */}
      {callState === "ringing-in" && incomingCall && (
        <IncomingToast>
          <ToastCallerRow>
            <ToastAvatar>{initials(incomingCall.callerName)}</ToastAvatar>
            <ToastCallerInfo>
              <ToastCallerName>{incomingCall.callerName}</ToastCallerName>
              <ToastCallerSub>Appel vidéo entrant…</ToastCallerSub>
            </ToastCallerInfo>
          </ToastCallerRow>
          <ToastActions>
            <ToastBtn $reject onClick={rejectCall}>
              <PhoneOff size={16}/> Refuser
            </ToastBtn>
            <ToastBtn onClick={answerCall}>
              <Phone size={16}/> Décrocher
            </ToastBtn>
          </ToastActions>
        </IncomingToast>
      )}

      {/* ── Ringing out ── */}
      {callState === "ringing-out" && (
        <RingOutOverlay>
          <RingOutCard>
            {localStream && (
              <video
                ref={localVideoRef}
                autoPlay playsInline muted
                style={{
                  position: "absolute", inset: 0,
                  width: "100%", height: "100%",
                  objectFit: "cover", opacity: .25, zIndex: 0,
                }}
              />
            )}
            <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <RingOutAvatar>{initials(remoteName)}</RingOutAvatar>
              <RingOutName>{remoteName || "Appel en cours…"}</RingOutName>
              <RingOutSub>Sonnerie…</RingOutSub>
              <EndCallBtn onClick={endCall}><PhoneOff size={22}/></EndCallBtn>
            </div>
          </RingOutCard>
        </RingOutOverlay>
      )}

      {/* ── Connecting / Active call ── */}
      {(callState === "connecting" || callState === "active") && (
        <CallScreen>
          {/* Remote video */}
          <RemoteVideoEl ref={remoteVideoRef} autoPlay playsInline/>

          {/* Connecting spinner shown over remote until stream arrives */}
          {(callState === "connecting" || !remoteStream) && (
            <ConnectingSpinner>
              <Spinner/>
              <div style={{ color: "rgba(255,255,255,.6)", fontSize: 14, fontWeight: 700 }}>
                Connexion en cours…
              </div>
            </ConnectingSpinner>
          )}

          {/* Local PiP */}
          <LocalVideoEl ref={localVideoRef} autoPlay playsInline muted/>

          {/* Top bar */}
          <CallTopBar>
            <CallTopName>{remoteName || "Appel"}</CallTopName>
            {callState === "active" && <CallDurationEl>{callDuration}</CallDurationEl>}
          </CallTopBar>

          {/* Controls */}
          <CallControls>
            <CtrlBtn $off={isMuted} onClick={toggleMute} title={isMuted ? "Activer le micro" : "Couper le micro"}>
              {isMuted ? <MicOff size={22}/> : <Mic size={22}/>}
            </CtrlBtn>
            <CtrlBtn $off={isCameraOff} onClick={toggleCamera} title={isCameraOff ? "Activer la caméra" : "Couper la caméra"}>
              {isCameraOff ? <VideoOff size={22}/> : <Video size={22}/>}
            </CtrlBtn>
            <CtrlBtn $danger onClick={endCall} title="Terminer l'appel" style={{ width: 64, height: 64 }}>
              <PhoneOff size={24}/>
            </CtrlBtn>
          </CallControls>
        </CallScreen>
      )}

      {/* ── Error toast ── */}
      {callError && (
        <ErrorToast>{callError}</ErrorToast>
      )}
    </>
  );
}
