import React, { useEffect, useState } from "react";
import styled, { keyframes } from "styled-components";
import {
  AlertTriangle,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Loader2,
  Pill,
  ShieldCheck,
  User,
  XCircle,
} from "lucide-react";
import { useParams, useSearchParams } from "react-router-dom";

import { apiRequest } from "../../utils/api";

/* ─────────────────────────────────────────────
   ANIMATIONS
───────────────────────────────────────────── */
const fadeUp = keyframes`from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}`;
const spin   = keyframes`to{transform:rotate(360deg)}`;

/* ─────────────────────────────────────────────
   LAYOUT
───────────────────────────────────────────── */
const Shell = styled.div`
  min-height: 100vh;
  background: linear-gradient(160deg, #0f172a 0%, #1e3a5f 60%, #0f766e 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 40px 16px 60px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
`;

const Logo = styled.div`
  font-size: 26px;
  font-weight: 900;
  color: #fff;
  letter-spacing: -0.5px;
  margin-bottom: 32px;
  span { color: #14b8a6; }
`;

const Card = styled.div`
  width: 100%;
  max-width: 640px;
  background: #fff;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 24px 80px rgba(0,0,0,0.35);
  animation: ${fadeUp} 0.35s ease;
`;

const CardHeader = styled.div`
  background: ${({ $valid }) => $valid
    ? "linear-gradient(135deg, #0f172a, #1e3a5f)"
    : "linear-gradient(135deg, #450a0a, #7f1d1d)"};
  padding: 24px 28px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
`;

const HeaderIcon = styled.div`
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: ${({ $valid }) => $valid ? "rgba(20,184,166,.2)" : "rgba(239,68,68,.2)"};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const HeaderInfo = styled.div`flex: 1;`;
const HeaderTitle = styled.div`font-size: 11px; font-weight: 700; color: rgba(148,163,184,.8); text-transform: uppercase; letter-spacing: .7px; margin-bottom: 4px;`;
const HeaderName = styled.div`font-size: 20px; font-weight: 900; color: #fff; margin-bottom: 2px;`;
const HeaderSub = styled.div`font-size: 12.5px; font-weight: 600; color: rgba(226,232,240,.7);`;

const StatusPill = styled.div`
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  background: ${({ $dispensed }) => $dispensed ? "#dcfce7" : "#fef9c3"};
  color: ${({ $dispensed }) => $dispensed ? "#166534" : "#854d0e"};
  border: 1px solid ${({ $dispensed }) => $dispensed ? "#bbf7d0" : "#fde68a"};
  flex-shrink: 0;
  align-self: flex-start;
  margin-top: 4px;
`;

const CardBody = styled.div`padding: 24px 28px;`;

const SectionTitle = styled.div`
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: .7px;
  margin-bottom: 10px;
`;

const ProfRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #f1f5f9;
  margin-bottom: 18px;
`;

const ProfItem = styled.div`font-size: 13px; font-weight: 600; color: #475569;`;
const ProfLabel = styled.span`font-weight: 700; color: #94a3b8; font-size: 11px; text-transform: uppercase; margin-right: 4px;`;

const MedList = styled.div`display: flex; flex-direction: column; gap: 8px; margin-bottom: 18px;`;

const MedItem = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background: #f8fafc;
  border: 1px solid #f1f5f9;
  border-radius: 12px;
`;

const MedName = styled.div`font-size: 14px; font-weight: 800; color: #1e293b; flex: 1;`;
const MedDetail = styled.div`font-size: 12px; font-weight: 600; color: #64748b; margin-top: 1px;`;

const MedPill = styled.div`
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
  flex-shrink: 0;
`;

const NotesBox = styled.div`
  padding: 12px 14px;
  background: #fafafa;
  border: 1px solid #f1f5f9;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  line-height: 1.6;
  margin-bottom: 18px;
`;

const DateRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #94a3b8;
  margin-bottom: 20px;
`;

const DispenseBtn = styled.button`
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #059669, #10b981);
  color: #fff;
  border: none;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: filter 0.15s, transform 0.15s;
  &:hover:not(:disabled) { filter: brightness(1.08); transform: translateY(-1px); }
  &:disabled { opacity: .6; cursor: not-allowed; transform: none; }
`;

const SpinnerEl = styled.div`
  width: ${({ $size }) => $size || 16}px;
  height: ${({ $size }) => $size || 16}px;
  border: 2.5px solid rgba(255,255,255,.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: ${spin} 0.6s linear infinite;
  flex-shrink: 0;
`;

const ErrorCard = styled.div`
  width: 100%;
  max-width: 480px;
  background: #fff;
  border-radius: 20px;
  padding: 40px 32px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0,0,0,.3);
  animation: ${fadeUp} 0.3s ease;
`;

const Divider = styled.div`height: 1px; background: #f1f5f9; margin: 18px 0;`;

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const formatDate = (iso) => {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  } catch { return iso; }
};

/* ─────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────── */
export default function PharmacyVerify() {
  const { id }          = useParams();
  const [searchParams]  = useSearchParams();
  const token           = searchParams.get("token") || "";

  const [loading,      setLoading]      = useState(true);
  const [prescription, setPrescription] = useState(null);
  const [error,        setError]        = useState(null);
  const [dispensing,   setDispensing]   = useState(false);
  const [dispensed,    setDispensed]    = useState(false);

  useEffect(() => {
    if (!id || !token) { setError("Lien invalide ou incomplet."); setLoading(false); return; }
    apiRequest(`/pharmacy/prescriptions/${id}/verify?token=${encodeURIComponent(token)}`)
      .then((res) => { setPrescription(res.data); setDispensed(res.data?.dispensed || false); })
      .catch((e) => setError(e.message || "Ordonnance introuvable ou token invalide."))
      .finally(() => setLoading(false));
  }, [id, token]);

  const handleDispense = async () => {
    if (dispensing || dispensed) return;
    setDispensing(true);
    try {
      const res = await apiRequest(`/pharmacy/prescriptions/${id}/dispense`, {
        method: "PATCH",
        body: { token },
      });
      setPrescription(res.data);
      setDispensed(true);
    } catch (e) { alert(e.message); }
    finally { setDispensing(false); }
  };

  return (
    <Shell>
      <Logo>SE<span>RO</span> — Vérification d'ordonnance</Logo>

      {loading && (
        <div style={{ color: "rgba(255,255,255,.7)", fontSize: 15, fontWeight: 600, display: "flex", alignItems: "center", gap: 10 }}>
          <SpinnerEl $size={20}/> Vérification en cours…
        </div>
      )}

      {!loading && error && (
        <ErrorCard>
          <XCircle size={52} color="#ef4444" style={{ marginBottom: 16 }}/>
          <div style={{ fontSize: 18, fontWeight: 900, color: "#0f172a", marginBottom: 8 }}>Ordonnance invalide</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#64748b", lineHeight: 1.6 }}>{error}</div>
          <div style={{ marginTop: 20, padding: "12px 16px", background: "#fef2f2", borderRadius: 12, fontSize: 12.5, fontWeight: 600, color: "#ef4444" }}>
            Ce QR code ne correspond à aucune ordonnance valide dans le système SERO.
          </div>
        </ErrorCard>
      )}

      {!loading && prescription && (
        <Card>
          <CardHeader $valid>
            <HeaderIcon $valid>
              <ShieldCheck size={24} color="#14b8a6"/>
            </HeaderIcon>
            <HeaderInfo>
              <HeaderTitle>Ordonnance médicale vérifiée — SERO</HeaderTitle>
              <HeaderName>{prescription.patientName}</HeaderName>
              {prescription.patientDob && (
                <HeaderSub>Né(e) le {formatDate(prescription.patientDob)}</HeaderSub>
              )}
            </HeaderInfo>
            <StatusPill $dispensed={dispensed}>
              {dispensed ? "✓ Délivrée" : "Non délivrée"}
            </StatusPill>
          </CardHeader>

          <CardBody>
            {/* Professional info */}
            <SectionTitle>Prescrit par</SectionTitle>
            <ProfRow>
              <ProfItem><ProfLabel>Dr.</ProfLabel>{prescription.professionalName}</ProfItem>
              {prescription.professionalSpecialty   && <ProfItem><ProfLabel>Spécialité</ProfLabel>{prescription.professionalSpecialty}</ProfItem>}
              {prescription.professionalOrderNumber && <ProfItem><ProfLabel>N° Ordre</ProfLabel>{prescription.professionalOrderNumber}</ProfItem>}
              {prescription.professionalWorkplace   && <ProfItem><ProfLabel>Établissement</ProfLabel>{prescription.professionalWorkplace}</ProfItem>}
            </ProfRow>

            {/* Medications */}
            <SectionTitle>Médicaments prescrits</SectionTitle>
            <MedList>
              {(prescription.medications ?? []).map((med, i) => (
                <MedItem key={i}>
                  <Pill size={18} color="#6366f1" style={{ flexShrink: 0 }}/>
                  <div style={{ flex: 1 }}>
                    <MedName>{med.name}</MedName>
                    {med.instructions && <MedDetail>{med.instructions}</MedDetail>}
                  </div>
                  {med.dosage   && <MedPill style={{ background: "#eff6ff", border: "1px solid #bfdbfe", color: "#1d4ed8" }}>{med.dosage}</MedPill>}
                  {med.duration && <MedPill style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#166534" }}>{med.duration}</MedPill>}
                </MedItem>
              ))}
            </MedList>

            {/* Notes */}
            {prescription.notes && (
              <>
                <SectionTitle>Notes du médecin</SectionTitle>
                <NotesBox>{prescription.notes}</NotesBox>
              </>
            )}

            <Divider/>

            {/* Date */}
            <DateRow>
              <Calendar size={13}/>
              Ordonnance émise le {formatDate(prescription.issuedAt) || formatDate(prescription.createdAt)}
            </DateRow>

            {/* Dispense action */}
            {dispensed ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, padding: "14px", background: "#f0fdf4", borderRadius: 14, border: "1.5px solid #bbf7d0" }}>
                <CheckCircle2 size={20} color="#16a34a"/>
                <span style={{ fontSize: 14, fontWeight: 800, color: "#166534" }}>
                  Ordonnance délivrée avec succès
                </span>
              </div>
            ) : (
              <DispenseBtn disabled={dispensing} onClick={handleDispense}>
                {dispensing
                  ? <><SpinnerEl $size={16}/> Enregistrement…</>
                  : <><BadgeCheck size={18}/> Marquer comme délivrée</>
                }
              </DispenseBtn>
            )}

            <div style={{ marginTop: 14, padding: "10px 14px", background: "#f8fafc", borderRadius: 10, fontSize: 11.5, fontWeight: 600, color: "#94a3b8", textAlign: "center" }}>
              <AlertTriangle size={12} style={{ marginRight: 4, verticalAlign: "middle" }}/>
              Cette ordonnance est sécurisée par SERO. Ne délivrez les médicaments qu'après vérification de l'identité du patient.
            </div>
          </CardBody>
        </Card>
      )}
    </Shell>
  );
}
