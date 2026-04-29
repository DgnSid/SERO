import { useCallback, useEffect, useRef, useState } from "react";

import { supabase } from "../utils/supabaseClient";

const ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" },
];

export function useWebRTC({ userId, userName }) {
  const [callState, setCallState]         = useState("idle");
  // "idle" | "ringing-out" | "ringing-in" | "connecting" | "active"
  const [localStream, setLocalStream]     = useState(null);
  const [remoteStream, setRemoteStream]   = useState(null);
  const [activeConsultId, setActiveConsultId] = useState(null);
  const [incomingCall, setIncomingCall]   = useState(null); // { consultationId, callerId, callerName }
  const [remoteName, setRemoteName]       = useState("");
  const [isMuted, setIsMuted]             = useState(false);
  const [isCameraOff, setIsCameraOff]     = useState(false);
  const [callDuration, setCallDuration]   = useState(0);
  const [callError, setCallError]         = useState(null);

  const pcRef            = useRef(null);
  const localStreamRef   = useRef(null);
  const callChRef        = useRef(null);
  const ringTimeoutRef   = useRef(null);
  const durationRef      = useRef(null);
  const pendingICE       = useRef([]);

  /* ── send a signal on the active call channel ── */
  const sendSignal = useCallback((data) => {
    callChRef.current?.send({
      type: "broadcast",
      event: "signal",
      payload: { ...data, senderId: userId },
    });
  }, [userId]);

  /* ── get user media ── */
  const getLocalStream = useCallback(async () => {
    if (localStreamRef.current) return localStreamRef.current;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    } catch {
      // fall back to audio-only if cam unavailable
      stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
    }
    localStreamRef.current = stream;
    setLocalStream(stream);
    return stream;
  }, []);

  /* ── create RTCPeerConnection ── */
  const createPC = useCallback((stream) => {
    pcRef.current?.close();
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

    pc.onicecandidate = (e) => {
      if (e.candidate) sendSignal({ type: "ice-candidate", candidate: e.candidate.toJSON() });
    };

    pc.ontrack = (e) => {
      setRemoteStream(e.streams[0] || new MediaStream([e.track]));
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "connected") {
        setCallState("active");
        setCallDuration(0);
        clearInterval(durationRef.current);
        durationRef.current = setInterval(() => setCallDuration((d) => d + 1), 1000);
      }
      if (["disconnected", "failed"].includes(pc.connectionState)) {
        doCleanup();
      }
    };

    stream?.getTracks().forEach((t) => pc.addTrack(t, stream));
    pcRef.current = pc;
    return pc;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sendSignal]);

  /* ── full cleanup ── */
  const doCleanup = useCallback(() => {
    clearTimeout(ringTimeoutRef.current);
    clearInterval(durationRef.current);
    pcRef.current?.close();
    pcRef.current = null;
    pendingICE.current = [];
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    if (callChRef.current) { supabase?.removeChannel(callChRef.current); callChRef.current = null; }
    setLocalStream(null);
    setRemoteStream(null);
    setIncomingCall(null);
    setActiveConsultId(null);
    setIsMuted(false);
    setIsCameraOff(false);
    setCallDuration(0);
    setCallState("idle");
  }, []);

  /* ── signal handler (always latest closure via ref) ── */
  const handleSignalRef = useRef(null);
  handleSignalRef.current = async (payload) => {
    const { type } = payload;

    if (type === "call-accept") {
      clearTimeout(ringTimeoutRef.current);
      setCallState("connecting");
      const stream = await getLocalStream().catch(() => null);
      const pc = createPC(stream);
      const offer = await pc.createOffer({ offerToReceiveVideo: true, offerToReceiveAudio: true });
      await pc.setLocalDescription(offer);
      sendSignal({ type: "offer", sdp: { type: offer.type, sdp: offer.sdp } });

    } else if (type === "call-reject") {
      clearTimeout(ringTimeoutRef.current);
      setCallError("Appel refusé.");
      setTimeout(() => { setCallError(null); doCleanup(); }, 2500);

    } else if (type === "offer") {
      const stream = await getLocalStream().catch(() => null);
      const pc = createPC(stream);
      await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
      for (const c of pendingICE.current) {
        await pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => {});
      }
      pendingICE.current = [];
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      sendSignal({ type: "answer", sdp: { type: answer.type, sdp: answer.sdp } });

    } else if (type === "answer") {
      await pcRef.current?.setRemoteDescription(new RTCSessionDescription(payload.sdp));

    } else if (type === "ice-candidate") {
      if (pcRef.current?.remoteDescription) {
        await pcRef.current.addIceCandidate(new RTCIceCandidate(payload.candidate)).catch(() => {});
      } else {
        pendingICE.current.push(payload.candidate);
      }

    } else if (type === "call-end") {
      doCleanup();
    }
  };

  /* ── join a call channel ── */
  const joinCallChannel = useCallback((consultId) => {
    if (callChRef.current) supabase?.removeChannel(callChRef.current);
    const ch = supabase?.channel(`sero-call-${consultId}`, { config: { broadcast: { self: false } } });
    if (!ch) return;
    ch.on("broadcast", { event: "signal" }, ({ payload }) => {
      if (payload.senderId === userId) return;
      handleSignalRef.current?.(payload);
    }).subscribe();
    callChRef.current = ch;
  }, [userId]);

  /* ── subscribe to own ring channel on mount ── */
  useEffect(() => {
    if (!userId || !supabase) return;
    const ch = supabase.channel(`sero-ring-${userId}`, { config: { broadcast: { self: false } } });
    ch.on("broadcast", { event: "ring" }, ({ payload }) => {
      // Ignore if already busy
      if (["ringing-out", "connecting", "active"].includes(callState)) return;
      setIncomingCall({
        consultationId: payload.consultationId,
        callerId:       payload.callerId,
        callerName:     payload.callerName,
      });
      setRemoteName(payload.callerName);
      setCallState("ringing-in");
    }).subscribe();
    return () => { supabase.removeChannel(ch); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  /* ─────────── PUBLIC API ─────────── */

  const initiateCall = useCallback(async (consultationId, recipientId, recipientName) => {
    if (!supabase) return;
    setCallError(null);
    setActiveConsultId(consultationId);
    setRemoteName(recipientName || "");
    setCallState("ringing-out");
    joinCallChannel(consultationId);
    getLocalStream().catch(() => {}); // start early so caller sees themselves

    // ring the recipient
    const ringCh = supabase.channel(`sero-ring-${recipientId}`);
    await new Promise((resolve) => {
      ringCh.subscribe((status) => { if (status === "SUBSCRIBED") resolve(); });
    });
    await ringCh.send({
      type:    "broadcast",
      event:   "ring",
      payload: { consultationId, callerId: userId, callerName: userName },
    });
    supabase.removeChannel(ringCh);

    // 40-second no-answer timeout
    ringTimeoutRef.current = setTimeout(() => {
      sendSignal({ type: "call-end" });
      setCallError("Pas de réponse.");
      setTimeout(() => { setCallError(null); doCleanup(); }, 2500);
    }, 40000);
  }, [userId, userName, joinCallChannel, getLocalStream, sendSignal, doCleanup]);

  const answerCall = useCallback(() => {
    if (!incomingCall) return;
    clearTimeout(ringTimeoutRef.current);
    const { consultationId } = incomingCall;
    setActiveConsultId(consultationId);
    setCallState("connecting");
    joinCallChannel(consultationId);
    // small delay so subscription is live before sending accept
    setTimeout(() => sendSignal({ type: "call-accept" }), 350);
  }, [incomingCall, joinCallChannel, sendSignal]);

  const rejectCall = useCallback(() => {
    if (!incomingCall || !supabase) return;
    const { consultationId } = incomingCall;
    const ch = supabase.channel(`sero-call-${consultationId}`);
    ch.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        ch.send({ type: "broadcast", event: "signal", payload: { type: "call-reject", senderId: userId } });
        setTimeout(() => supabase.removeChannel(ch), 500);
      }
    });
    setIncomingCall(null);
    setCallState("idle");
  }, [incomingCall, userId]);

  const endCall = useCallback(() => {
    sendSignal({ type: "call-end" });
    doCleanup();
  }, [sendSignal, doCleanup]);

  const toggleMute = useCallback(() => {
    localStreamRef.current?.getAudioTracks().forEach((t) => { t.enabled = !t.enabled; });
    setIsMuted((p) => !p);
  }, []);

  const toggleCamera = useCallback(() => {
    localStreamRef.current?.getVideoTracks().forEach((t) => { t.enabled = !t.enabled; });
    setIsCameraOff((p) => !p);
  }, []);

  const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  return {
    callState, localStream, remoteStream,
    activeConsultId, incomingCall, remoteName,
    isMuted, isCameraOff,
    callDuration: fmt(callDuration),
    callError,
    initiateCall, answerCall, rejectCall, endCall,
    toggleMute, toggleCamera,
  };
}
