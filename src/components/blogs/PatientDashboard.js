import jsPDF from "jspdf";
import QRCode from "qrcode";
import React, { useCallback, useEffect, useRef, useState } from "react";
import CallUI from "./CallUI";
import { useWebRTC } from "../../hooks/useWebRTC";
import styled, { keyframes } from "styled-components";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Download,
  FileText,
  Folder,
  Heart,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Navigation,
  Phone,
  Pill,
  Plus,
  ScrollText,
  Search,
  Send,
  Stethoscope,
  Syringe,
  Trash2,
  Upload,
  User,
  XCircle,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { apiRequest } from "../../utils/api";
import { clearAuth, getStoredAuth } from "../../utils/auth";

/* ─────────────────────────────────────────────
   SECTIONS CONFIG
───────────────────────────────────────────── */
const SECTIONS = [
  {
    id: "identity", num: 1, Icon: User,
    label: "Identité du patient",
    sub: "Informations personnelles et contacts d'urgence.",
    color: "#3b82f6", light: "#eff6ff", border: "#bfdbfe",
    required: true,
    fields: ["fullName", "dateOfBirth", "address", "phone"],
  },
  {
    id: "history", num: 2, Icon: Activity,
    label: "Antécédents médicaux",
    sub: "Maladies passées, hospitalisations et chirurgies.",
    color: "#8b5cf6", light: "#f5f3ff", border: "#ddd6fe",
    required: false,
    fields: ["pastIllnesses", "previousHospitalizations", "surgeries", "familyIllnesses"],
  },
  {
    id: "treatments", num: 3, Icon: Pill,
    label: "Traitements en cours",
    sub: "Médicaments actuels et compléments alimentaires.",
    color: "#ec4899", light: "#fdf2f8", border: "#fbcfe8",
    required: false,
    fields: ["currentMedications", "supplements"],
  },
  {
    id: "allergies", num: 4, Icon: AlertTriangle,
    label: "Allergies",
    sub: "Allergies médicamenteuses, alimentaires et réactions.",
    color: "#f59e0b", light: "#fffbeb", border: "#fde68a",
    required: false,
    fields: ["drugAllergies", "foodAllergies", "knownReactions"],
  },
  {
    id: "results", num: 5, Icon: FileText,
    label: "Résultats médicaux",
    sub: "Analyses, imageries et comptes-rendus.",
    color: "#10b981", light: "#ecfdf5", border: "#a7f3d0",
    required: false,
    fields: ["medicalFiles"],
  },
  {
    id: "vaccination", num: 6, Icon: Syringe,
    label: "Carnet de vaccination",
    sub: "Historique de vos vaccinations.",
    color: "#06b6d4", light: "#ecfeff", border: "#a5f3fc",
    required: false,
    fields: ["vaccinations"],
  },
  {
    id: "documents", num: 7, Icon: Folder,
    label: "Documents administratifs",
    sub: "Assurance, lettres d'orientation et consentements.",
    color: "#6366f1", light: "#eef2ff", border: "#c7d2fe",
    required: false,
    fields: ["insuranceInfo", "referralLetterUrl", "consentDocumentUrl"],
  },
];

const REQUIRED_TEXT_FIELDS = ["fullName", "dateOfBirth", "address", "phone"];

const INITIAL_FORM = {
  fullName: "", dateOfBirth: "", address: "", phone: "",
  heightCm: "", weightKg: "",
  identityDocumentUrl: "", emergencyContacts: [],
  pastIllnesses: "", previousHospitalizations: "", surgeries: "", familyIllnesses: "",
  currentMedications: [], supplements: "",
  drugAllergies: "", foodAllergies: "", knownReactions: "",
  medicalFiles: [], vaccinations: [],
  currentSymptoms: "", symptomsSince: "", symptomsSeverity: "",
  insuranceInfo: "", referralLetterUrl: "", consentDocumentUrl: "",
};

/* ─────────────────────────────────────────────
   ANIMATIONS
───────────────────────────────────────────── */
const fadeUp   = keyframes`from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}`;
const fadeIn   = keyframes`from{opacity:0}to{opacity:1}`;
const spin     = keyframes`to{transform:rotate(360deg)}`;
const slideIn  = keyframes`from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:translateX(0)}`;
const popIn    = keyframes`0%{transform:scale(0.9);opacity:0}100%{transform:scale(1);opacity:1}`;

/* ─────────────────────────────────────────────
   LAYOUT
───────────────────────────────────────────── */
const Shell = styled.div`
  min-height: 100vh;
  background: #f1f5f9;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  display: flex;
  flex-direction: column;
`;

const TopBar = styled.header`
  height: 60px;
  background: #0f172a;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 1px 0 rgba(255,255,255,0.06);
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 900;
  font-size: 18px;
  color: #fff;
  letter-spacing: -0.4px;
  img { width: 32px; height: 32px; border-radius: 50%; }
  span { color: #14b8a6; }
`;

const TopRight = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const TopAvatar = styled.div`
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, #14b8a6, #3b82f6);
  color: #fff;
  font-weight: 800;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const TopUserName = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: #94a3b8;
  @media (max-width: 560px) { display: none; }
`;

const LogoutBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 8px;
  background: rgba(255,255,255,0.05);
  color: #94a3b8;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  &:hover { background: rgba(239,68,68,0.15); border-color: rgba(239,68,68,0.3); color: #f87171; }
`;

const MainLayout = styled.div`
  display: flex;
  flex: 1;
`;

/* ─────────────────────────────────────────────
   SIDEBAR
───────────────────────────────────────────── */
const HamburgerBtn = styled.button`
  display: none;
  @media (max-width: 900px) { display: flex; }
  align-items: center; justify-content: center;
  width: 36px; height: 36px;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,.12);
  background: rgba(255,255,255,.06);
  color: #94a3b8;
  cursor: pointer;
  margin-right: 4px;
  flex-shrink: 0;
  &:hover { background: rgba(255,255,255,.14); color: #fff; }
`;

const DrawerOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 300;
  background: rgba(15,23,42,.55);
  backdrop-filter: blur(3px);
  animation: ${fadeIn} .2s ease;
`;

const DrawerPanel = styled.div`
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 280px;
  background: #fff;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  box-shadow: 4px 0 24px rgba(0,0,0,.18);
  animation: ${slideIn} .22s ease;
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
`;

const DrawerTopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px 14px;
  border-bottom: 1px solid #f1f5f9;
  flex-shrink: 0;
`;

const DrawerLogo = styled.div`
  font-weight: 900; font-size: 18px; color: #0f172a; letter-spacing: -0.4px;
  span { color: #14b8a6; }
`;

const DrawerCloseBtn = styled.button`
  width: 32px; height: 32px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #64748b;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  &:hover { background: #fee2e2; border-color: #fca5a5; color: #ef4444; }
`;

const Sidebar = styled.aside`
  width: 252px;
  flex-shrink: 0;
  background: #fff;
  border-right: 1px solid #e2e8f0;
  position: sticky;
  top: 60px;
  height: calc(100vh - 60px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  @media (max-width: 900px) { display: none; }
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-track { background: transparent; }
  &::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
`;

const SideProfile = styled.div`
  padding: 24px 20px 20px;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  background: linear-gradient(160deg, #f8fafc 0%, #fff 100%);
`;

const RingWrap = styled.div`
  position: relative;
  width: 80px;
  height: 80px;
  margin-bottom: 14px;
`;

const RingCenter = styled.div`
  position: absolute;
  inset: 12px;
  border-radius: 50%;
  background: linear-gradient(135deg, #14b8a6, #3b82f6);
  color: #fff;
  font-weight: 900;
  font-size: 17px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const SideUserName = styled.div`
  font-size: 13.5px;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 5px;
`;

const SideUserBadge = styled.div`
  font-size: 11px;
  font-weight: 600;
  color: #0d9488;
  background: #f0fdfa;
  border: 1px solid #99f6e4;
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 12px;
`;

const SideProgress = styled.div`
  width: 100%;
  background: #f1f5f9;
  border-radius: 999px;
  height: 5px;
  overflow: hidden;
`;

const SideProgressBar = styled.div`
  height: 100%;
  width: ${({ $pct }) => $pct}%;
  background: linear-gradient(90deg, #14b8a6, #3b82f6);
  border-radius: 999px;
  transition: width 0.5s ease;
`;

const SideProgressLabel = styled.div`
  font-size: 11px;
  color: #64748b;
  margin-top: 6px;
  font-weight: 600;
`;

const NavGroup = styled.div`
  padding: 12px 0 4px;
`;

const NavGroupLabel = styled.div`
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: #cbd5e1;
  padding: 0 20px 6px;
`;

const MainNavBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 20px;
  border: none;
  background: ${({ $active }) => $active ? '#f0fdfa' : 'transparent'};
  color: ${({ $active }) => $active ? '#0d9488' : '#64748b'};
  font-size: 13px;
  font-weight: ${({ $active }) => $active ? '700' : '600'};
  text-align: left;
  cursor: pointer;
  border-left: 3px solid ${({ $active }) => $active ? '#0d9488' : 'transparent'};
  transition: all 0.12s;
  &:hover { background: #f8fafc; color: #0f172a; }
`;

const SectionDivider = styled.div`
  height: 1px;
  background: #f1f5f9;
  margin: 4px 0;
`;

const SectionNavBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 16px 8px 20px;
  border: none;
  background: ${({ $active, $color }) => $active ? `${$color}10` : 'transparent'};
  color: ${({ $active, $color }) => $active ? $color : '#64748b'};
  font-size: 12px;
  font-weight: ${({ $active }) => $active ? '700' : '600'};
  text-align: left;
  cursor: pointer;
  border-left: 3px solid ${({ $active, $color }) => $active ? $color : 'transparent'};
  transition: all 0.12s;
  &:hover { background: #f8fafc; color: #334155; }
`;

const SectionNavIconBox = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: ${({ $active, $color }) => $active ? $color : '#f1f5f9'};
  color: ${({ $active, $color }) => $active ? '#fff' : $color};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.12s;
`;

const SectionNavCheck = styled.div`
  margin-left: auto;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: ${({ $done }) => $done ? '#10b981' : '#e2e8f0'};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 0.2s;
`;

/* ─────────────────────────────────────────────
   CONTENT
───────────────────────────────────────────── */
const ContentArea = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  position: relative;
`;

const ContentScroll = styled.div`
  flex: 1;
  padding: 32px 40px 120px;
  max-width: 820px;
  width: 100%;
  margin: 0 auto;
  animation: ${fadeUp} 0.3s ease;
  @media (max-width: 768px) { padding: 16px 16px 120px; }
`;

/* ─── Mobile section tabs ─── */
const MobileSectionTabs = styled.div`
  display: none;
  @media (max-width: 900px) { display: flex; }
  gap: 8px;
  overflow-x: auto;
  padding: 14px 16px 0;
  &::-webkit-scrollbar { display: none; }
`;

const MobileSectionTab = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1.5px solid ${({ $active, $color }) => $active ? $color : '#e2e8f0'};
  background: ${({ $active, $color }) => $active ? `${$color}12` : '#fff'};
  color: ${({ $active, $color }) => $active ? $color : '#64748b'};
  font-size: 12px;
  font-weight: ${({ $active }) => $active ? '700' : '500'};
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: all 0.15s;
`;

/* ─── Progress banner ─── */
const ProgressBanner = styled.div`
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  border-radius: 20px;
  padding: 26px 28px;
  color: #fff;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 24px;
  animation: ${popIn} 0.3s ease;
  @media (max-width: 560px) { flex-direction: column; align-items: flex-start; gap: 16px; }
`;

const BannerRingWrap = styled.div`
  position: relative;
  flex-shrink: 0;
  width: 80px;
  height: 80px;
`;

const BannerRingLabel = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const BannerPct = styled.div`
  font-size: 18px;
  font-weight: 900;
  color: #fff;
  line-height: 1;
`;

const BannerPctSub = styled.div`
  font-size: 9px;
  color: rgba(255,255,255,0.45);
  margin-top: 1px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const BannerText = styled.div`
  flex: 1;
  min-width: 0;
`;

const BannerTitle = styled.div`
  font-size: 15px;
  font-weight: 800;
  color: #fff;
  margin-bottom: 6px;
`;

const BannerMsg = styled.div`
  font-size: 12.5px;
  font-weight: 600;
  color: rgba(226,232,240,0.9);
  margin-bottom: 14px;
  line-height: 1.5;
`;

const BannerDots = styled.div`
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
`;

const BannerDot = styled.div`
  height: 5px;
  flex: 1;
  min-width: 18px;
  max-width: 28px;
  border-radius: 999px;
  background: ${({ $done }) => $done ? '#14b8a6' : 'rgba(255,255,255,0.15)'};
  transition: background 0.3s;
`;

/* ─── Section card ─── */
const SectionCard = styled.div`
  background: #fff;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  animation: ${slideIn} 0.25s ease;
`;

const SectionCardHeader = styled.div`
  padding: 22px 28px 18px;
  border-bottom: 1px solid #f8fafc;
  display: flex;
  align-items: center;
  gap: 16px;
`;

const SectionCardIcon = styled.div`
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: ${({ $color }) => `${$color}15`};
  color: ${({ $color }) => $color};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const SectionCardTitleWrap = styled.div`
  flex: 1;
  min-width: 0;
`;

const SectionCardTitle = styled.h2`
  margin: 0 0 3px;
  font-size: 17px;
  font-weight: 900;
  color: #0f172a;
`;

const SectionCardSub = styled.div`
  font-size: 12.5px;
  color: #64748b;
  font-weight: 600;
`;

const SectionBadge = styled.div`
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  background: ${({ $required }) => $required ? '#fef3c7' : '#f0fdf4'};
  color: ${({ $required }) => $required ? '#d97706' : '#16a34a'};
  flex-shrink: 0;
`;

const SectionCardBody = styled.div`
  padding: 26px 28px;
`;

/* ─── Form elements ─── */
const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  @media (max-width: 560px) { grid-template-columns: 1fr; }
`;

const FullRow = styled.div`grid-column: 1 / -1;`;

const Label = styled.label`
  display: block;
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  margin-bottom: 7px;
  span { color: #ef4444; }
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 14px;
  border: 1.5px solid ${({ $err }) => $err ? '#fca5a5' : '#e2e8f0'};
  border-radius: 10px;
  font-size: 14px;
  color: #0f172a;
  background: ${({ $err }) => $err ? '#fff7f7' : '#fafafa'};
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
  box-sizing: border-box;
  &:focus { border-color: #14b8a6; box-shadow: 0 0 0 3px rgba(20,184,166,0.1); background: #fff; }
  &::placeholder { color: #cbd5e1; }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 12px 14px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  color: #0f172a;
  background: #fafafa;
  outline: none;
  resize: vertical;
  min-height: 100px;
  transition: border-color 0.15s, box-shadow 0.15s;
  box-sizing: border-box;
  &:focus { border-color: #14b8a6; box-shadow: 0 0 0 3px rgba(20,184,166,0.1); background: #fff; }
  &::placeholder { color: #cbd5e1; }
`;


const FileTile = styled.label`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 16px;
  border: 1.5px dashed #cbd5e1;
  border-radius: 12px;
  cursor: pointer;
  background: #fafafa;
  transition: border-color 0.15s, background 0.15s;
  &:hover { border-color: #14b8a6; background: #f0fdfa; }
`;

const FileInfo = styled.div`flex: 1;`;

const FileName = styled.div`
  font-size: 13px;
  font-weight: 700;
  color: ${({ $uploaded }) => $uploaded ? '#0f766e' : '#374151'};
`;

const FileHint = styled.div`font-size: 11px; color: #64748b; font-weight: 600; margin-top: 2px;`;
const HiddenInput = styled.input`display: none;`;

const DynList = styled.div`display: flex; flex-direction: column; gap: 10px;`;

const DynItem = styled.div`
  display: flex;
  gap: 8px;
  align-items: flex-start;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px;
`;

const DynFields = styled.div`
  flex: 1;
  display: grid;
  grid-template-columns: ${({ $cols }) => `repeat(${$cols || 1}, 1fr)`};
  gap: 8px;
  @media (max-width: 560px) { grid-template-columns: 1fr; }
`;

const RemoveBtn = styled.button`
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border: none;
  background: #fee2e2;
  color: #dc2626;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  &:hover { background: #fecaca; }
`;

const AddBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 9px 14px;
  border: 1.5px dashed #14b8a6;
  border-radius: 10px;
  background: #f0fdfa;
  color: #0f766e;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  width: fit-content;
  transition: background 0.15s;
  &:hover { background: #ccfbf1; }
`;

/* ─── Navigation arrows ─── */
const SectionNav = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #f1f5f9;
`;

const NavArrowBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
  color: #64748b;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  &:hover { border-color: #14b8a6; color: #0d9488; background: #f0fdfa; }
  &:disabled { opacity: 0.35; cursor: not-allowed; pointer-events: none; }
`;

/* ─── Save bar ─── */
const SaveBar = styled.div`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(15,23,42,0.97);
  backdrop-filter: blur(12px);
  padding: 14px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  z-index: 90;
  @media (max-width: 768px) { padding: 12px 16px; }
`;

const SaveBarLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
`;

const DirtyDot = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ $dirty }) => $dirty ? '#f59e0b' : '#10b981'};
  flex-shrink: 0;
  box-shadow: 0 0 6px ${({ $dirty }) => $dirty ? '#f59e0b80' : '#10b98180'};
  transition: all 0.3s;
`;

const DirtyLabel = styled.div`
  font-size: 13px;
  font-weight: 600;
  color: ${({ $dirty }) => $dirty ? '#fcd34d' : '#6ee7b7'};
  transition: color 0.3s;
  @media (max-width: 480px) { font-size: 11px; }
`;

const SaveBarRight = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const SectionCounter = styled.div`
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  @media (max-width: 560px) { display: none; }
`;

const SaveBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 22px;
  background: ${({ disabled }) => disabled ? '#1e293b' : 'linear-gradient(135deg, #0d9488, #3b82f6)'};
  color: ${({ disabled }) => disabled ? '#475569' : '#fff'};
  border: none;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 800;
  cursor: ${({ disabled }) => disabled ? 'not-allowed' : 'pointer'};
  transition: transform 0.15s, filter 0.15s, background 0.3s;
  white-space: nowrap;
  &:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.08); }
`;

const Spinner = styled.div`
  width: 15px;
  height: 15px;
  border: 2.5px solid rgba(255,255,255,0.25);
  border-top-color: #fff;
  border-radius: 50%;
  animation: ${spin} 0.6s linear infinite;
`;

/* ─── Consultation styles ─── */
const ConsultWrap = styled.div`animation: ${fadeUp} 0.3s ease;`;

const ConsultHero = styled.div`
  background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%);
  border-radius: 20px;
  padding: 28px 32px;
  color: #fff;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  @media (max-width: 560px) { flex-direction: column; }
`;

const ConsultTitle = styled.h2`margin: 0; font-size: 20px; font-weight: 900;`;
const ConsultSub = styled.p`margin: 6px 0 0; color: rgba(226,232,240,0.9); font-size: 13px; font-weight: 600;`;

const NewConsultBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 20px;
  background: linear-gradient(135deg, #14b8a6, #3b82f6);
  color: #fff;
  border: none;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.15s, filter 0.15s;
  &:hover { transform: translateY(-1px); filter: brightness(1.1); }
`;

const StepWrap = styled.div`
  background: #fff;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
  padding: 28px;
  animation: ${fadeUp} 0.3s ease;
`;

const StepHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 24px;
`;

const StepBack = styled.button`
  width: 36px; height: 36px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #64748b;
  flex-shrink: 0;
  &:hover { background: #f8fafc; }
`;

const StepTitle = styled.h3`margin: 0; font-size: 17px; font-weight: 900; color: #0f172a; flex: 1;`;

const StepPills = styled.div`display: flex; gap: 5px;`;
const StepPill = styled.div`
  width: 26px; height: 5px;
  border-radius: 999px;
  background: ${({ $active }) => $active ? '#14b8a6' : '#e2e8f0'};
  transition: background 0.2s;
`;

const SymptomsArea = styled.textarea`
  width: 100%;
  padding: 14px;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  font-size: 14px;
  color: #0f172a;
  background: #fafafa;
  outline: none;
  resize: vertical;
  min-height: 130px;
  box-sizing: border-box;
  &:focus { border-color: #14b8a6; box-shadow: 0 0 0 3px rgba(20,184,166,0.1); background: #fff; }
  &::placeholder { color: #cbd5e1; }
`;

const NextBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 22px;
  background: ${({ disabled }) => disabled ? '#f1f5f9' : 'linear-gradient(135deg, #0d9488, #3b82f6)'};
  color: ${({ disabled }) => disabled ? '#94a3b8' : '#fff'};
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 800;
  cursor: ${({ disabled }) => disabled ? 'not-allowed' : 'pointer'};
  transition: transform 0.15s, filter 0.15s;
  &:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.08); }
`;


const LocStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: #64748b;
  margin-bottom: 16px;
  font-weight: 500;
`;

const SpecialistsList = styled.div`display: flex; flex-direction: column; gap: 12px;`;

const SpecCard = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 18px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  transition: box-shadow 0.15s, transform 0.15s;
  &:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.06); transform: translateY(-1px); }
`;

const PhotoWrap = styled.div`position: relative; flex-shrink: 0;`;

const PhotoCircle = styled.div`
  width: 52px; height: 52px;
  border-radius: 50%;
  background: linear-gradient(135deg, #0d9488, #3b82f6);
  color: #fff;
  font-weight: 800;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  img { width: 100%; height: 100%; object-fit: cover; }
`;

const BlueBadge = styled.div`
  position: absolute;
  bottom: -3px; right: -3px;
  width: 24px; height: 24px;
  border-radius: 50%;
  background: #3b82f6;
  border: 2.5px solid #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 2px 6px rgba(59,130,246,0.4);
  z-index: 1;
`;

const SpecInfo = styled.div`flex: 1; min-width: 0;`;
const SpecName = styled.div`font-weight: 800; font-size: 14px; color: #0f172a;`;
const SpecRole = styled.div`
  display: inline-block;
  margin-top: 5px;
  padding: 2px 10px;
  background: #f0fdfa;
  border: 1.5px solid #99f6e4;
  border-radius: 20px;
  font-size: 11.5px;
  font-weight: 800;
  color: #0d9488;
  letter-spacing: 0.02em;
`;
const SpecDetail = styled.div`
  font-size: 12px; color: #475569; font-weight: 600; margin-top: 3px;
  display: flex; align-items: center; gap: 4px;
`;


const EmptyState = styled.div`
  text-align: center;
  padding: 48px 16px;
  color: #94a3b8;
`;

/* ─── Profile Modal ─── */
const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15,23,42,0.65);
  backdrop-filter: blur(4px);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  animation: ${fadeIn} 0.18s ease;
`;

const ModalCard = styled.div`
  background: #fff;
  border-radius: 24px;
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 24px 64px rgba(0,0,0,0.2);
  animation: ${popIn} 0.22s ease;
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
`;

const ModalHeader = styled.div`
  padding: 24px 24px 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
`;

const ModalCloseBtn = styled.button`
  width: 32px;
  height: 32px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  &:hover { background: #fee2e2; border-color: #fca5a5; color: #ef4444; }
`;

const ModalPhotoSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 24px 16px;
  text-align: center;
`;

const ModalPhotoCircle = styled.div`
  width: 84px;
  height: 84px;
  border-radius: 50%;
  background: linear-gradient(135deg, #0d9488, #3b82f6);
  color: #fff;
  font-weight: 900;
  font-size: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(13,148,136,0.25);
  img { width: 100%; height: 100%; object-fit: cover; }
`;

const ModalBlueBadge = styled.div`
  position: absolute;
  bottom: -2px; right: -2px;
  width: 30px; height: 30px;
  border-radius: 50%;
  background: #3b82f6;
  border: 3px solid #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 3px 8px rgba(59,130,246,0.45);
`;

const ModalName = styled.div`
  font-size: 19px;
  font-weight: 900;
  color: #0f172a;
  margin-bottom: 4px;
`;

const ModalSpecialty = styled.div`
  font-size: 13px;
  font-weight: 800;
  color: #0d9488;
  background: #f0fdfa;
  border: 1.5px solid #5eead4;
  padding: 5px 16px;
  border-radius: 999px;
  margin-bottom: 4px;
  letter-spacing: 0.02em;
`;

const ModalBody = styled.div`
  padding: 0 24px 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ModalInfoRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 14px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #f1f5f9;
`;

const ModalInfoIcon = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: ${({ $color }) => `${$color}15`};
  color: ${({ $color }) => $color};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const ModalInfoText = styled.div`
  flex: 1;
`;

const ModalInfoLabel = styled.div`
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: #94a3b8;
  margin-bottom: 2px;
`;

const ModalInfoValue = styled.div`
  font-size: 13.5px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.4;
`;

const ModalContactBtn = styled.button`
  width: 100%;
  padding: 14px;
  background: ${p => p.disabled ? "linear-gradient(135deg, #6ee7e7, #93c5fd)" : "linear-gradient(135deg, #0d9488, #3b82f6)"};
  color: #fff;
  border: none;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 800;
  cursor: ${p => p.disabled ? "default" : "pointer"};
  opacity: ${p => p.disabled ? 0.75 : 1};
  transition: transform 0.15s, filter 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 4px;
  &:hover { transform: ${p => p.disabled ? "none" : "translateY(-1px)"}; filter: ${p => p.disabled ? "none" : "brightness(1.08)"}; }
`;

const ViewProfileBtn = styled.button`
  padding: 8px 16px;
  background: #f0fdfa;
  color: #0d9488;
  border: 1.5px solid #99f6e4;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: all 0.15s;
  &:hover { background: #ccfbf1; border-color: #14b8a6; }
  @media (max-width: 480px) { font-size: 11px; padding: 7px 12px; }
`;

const LocNotice = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 12px;
  font-size: 12.5px;
  font-weight: 600;
  color: #92400e;
  margin-bottom: 16px;
`;

/* ─── History / Requests ─── */
const HistoryWrap = styled.div`display:flex;flex-direction:column;gap:12px;`;
const RequestItem = styled.div`
  background: #fff;
  border: 1.5px solid ${p =>
    p.$status === "accepted"  ? "#86efac" :
    p.$status === "refused"   ? "#fca5a5" :
    p.$status === "cancelled" ? "#e2e8f0" : "#bae6fd"};
  border-radius: 14px;
  padding: 16px 18px;
  display: flex;
  align-items: flex-start;
  gap: 14px;
`;
const RequestStatusDot = styled.div`
  width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; margin-top: 5px;
  background: ${p =>
    p.$status === "accepted"  ? "#22c55e" :
    p.$status === "refused"   ? "#ef4444" :
    p.$status === "cancelled" ? "#94a3b8" : "#38bdf8"};
`;
const RequestBody = styled.div`flex:1;min-width:0;`;
const RequestLabel = styled.div`font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;
  color:${p =>
    p.$status === "accepted"  ? "#16a34a" :
    p.$status === "refused"   ? "#dc2626" :
    p.$status === "cancelled" ? "#94a3b8" : "#0284c7"};
  margin-bottom:4px;`;
const RequestSymptoms = styled.div`font-size:13px;font-weight:600;color:#334155;
  overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;`;
const RequestDate = styled.div`font-size:11px;font-weight:600;color:#94a3b8;margin-top:6px;`;
const RequestActions = styled.div`display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;`;
const CancelBtn = styled.button`
  padding:6px 14px;background:transparent;border:1.5px solid #ef4444;border-radius:8px;
  font-size:12px;font-weight:700;color:#ef4444;cursor:pointer;display:flex;align-items:center;gap:5px;
  &:hover{background:#fef2f2;}
  &:disabled{opacity:.5;cursor:default;}
`;
const ChatOpenBtn = styled.button`
  padding:6px 14px;background:#0ea5e9;border:none;border-radius:8px;
  font-size:12px;font-weight:700;color:#fff;cursor:pointer;display:flex;align-items:center;gap:5px;
  &:hover{filter:brightness(1.1);}
`;

const VideoCallBtn = styled.button`
  padding:6px 14px;background:#10b981;border:none;border-radius:8px;
  font-size:12px;font-weight:700;color:#fff;cursor:pointer;display:flex;align-items:center;gap:5px;
  &:hover{filter:brightness(1.1);}
  &:disabled{opacity:.5;cursor:not-allowed;}
`;

/* ─── Prescriptions ─── */
const PrescWrap = styled.div`display:flex;flex-direction:column;gap:16px;`;

const PrescSectionTitle = styled.div`
  font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:.7px;
  margin:4px 0 -4px;
`;

const PrescCard = styled.div`
  background:#fff;border-radius:18px;border:1.5px solid #e2e8f0;
  overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.05);
`;

const PrescCardTop = styled.div`
  background:linear-gradient(135deg,#0f172a,#1e3a5f);
  padding:16px 20px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;
`;

const PrescCardInfo = styled.div`flex:1;`;
const PrescCardLabel = styled.div`font-size:10px;font-weight:700;color:rgba(148,163,184,.8);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px;`;
const PrescCardName = styled.div`font-size:16px;font-weight:900;color:#fff;margin-bottom:2px;`;
const PrescCardSub = styled.div`font-size:12px;font-weight:600;color:rgba(226,232,240,.7);`;

const PrescQrBox = styled.div`
  background:rgba(255,255,255,.07);border-radius:12px;padding:8px;
  display:flex;flex-direction:column;align-items:center;gap:4px;flex-shrink:0;
`;
const PrescQrLabel = styled.div`font-size:9px;font-weight:700;color:rgba(148,163,184,.7);text-transform:uppercase;letter-spacing:.4px;text-align:center;`;

const PrescCardBody = styled.div`padding:16px 20px;`;
const PrescProfRow = styled.div`
  display:flex;gap:12px;flex-wrap:wrap;padding:10px 12px;
  background:#f8fafc;border-radius:10px;border:1px solid #f1f5f9;margin-bottom:14px;
`;
const PrescProfItem = styled.div`font-size:12px;font-weight:600;color:#475569;`;
const PrescProfLbl = styled.span`font-weight:700;color:#94a3b8;font-size:11px;text-transform:uppercase;margin-right:4px;`;

const PrescMedList = styled.div`display:flex;flex-direction:column;gap:6px;margin-bottom:12px;`;
const PrescMedItem = styled.div`
  display:flex;align-items:center;gap:8px;flex-wrap:wrap;
  padding:10px 12px;background:#f8fafc;border:1px solid #f1f5f9;border-radius:10px;
`;
const PrescMedName = styled.div`font-size:13.5px;font-weight:800;color:#1e293b;flex:1;min-width:100px;`;
const PrescMedSub = styled.div`font-size:11.5px;font-weight:600;color:#64748b;margin-top:1px;`;
const PrescMedBadge = styled.div`
  padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap;flex-shrink:0;
`;

const PrescNotes = styled.div`
  font-size:12.5px;font-weight:600;color:#475569;background:#fafafa;
  border:1px solid #f1f5f9;border-radius:10px;padding:10px 12px;margin-bottom:12px;line-height:1.5;
`;

const PrescCardFoot = styled.div`
  padding:12px 20px;border-top:1px solid #f1f5f9;
  display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;
`;

const PrescDateBadge = styled.div`font-size:11.5px;font-weight:600;color:#94a3b8;display:flex;align-items:center;gap:5px;`;

const DownloadPdfBtn = styled.button`
  display:flex;align-items:center;gap:6px;padding:8px 16px;
  background:linear-gradient(135deg,#0f766e,#14b8a6);color:#fff;
  border:none;border-radius:10px;font-size:12.5px;font-weight:800;cursor:pointer;
  transition:filter .15s,transform .15s;
  &:hover:not(:disabled){filter:brightness(1.08);transform:translateY(-1px);}
  &:disabled{opacity:.5;cursor:not-allowed;}
`;

const PrescHistCard = styled.div`
  background:#fff;border-radius:14px;border:1.5px solid #e2e8f0;
  padding:14px 18px;display:flex;align-items:center;gap:14px;
  box-shadow:0 1px 3px rgba(0,0,0,.03);
`;
const PrescHistIcon = styled.div`
  width:38px;height:38px;border-radius:10px;
  background:#f0fdf4;border:1px solid #bbf7d0;
  display:flex;align-items:center;justify-content:center;flex-shrink:0;
`;
const PrescHistBody = styled.div`flex:1;min-width:0;`;
const PrescHistName = styled.div`font-size:13.5px;font-weight:800;color:#1e293b;`;
const PrescHistSub = styled.div`font-size:12px;font-weight:600;color:#64748b;margin-top:2px;`;
const PrescHistDate = styled.div`font-size:11px;font-weight:600;color:#94a3b8;margin-top:2px;`;

/* ─── Chat panel ─── */
const ChatOverlay = styled.div`
  position:fixed;inset:0;z-index:500;display:flex;align-items:center;justify-content:center;
  background:rgba(15,23,42,.6);backdrop-filter:blur(4px);
`;
const ChatCard = styled.div`
  width:min(520px,96vw);height:min(600px,90vh);background:#fff;border-radius:20px;
  display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 80px rgba(0,0,0,.25);
`;
const ChatHeader = styled.div`
  padding:16px 20px;background:linear-gradient(135deg,#0284c7,#0ea5e9);
  display:flex;align-items:center;gap:12px;
`;
const ChatTitle = styled.div`font-size:15px;font-weight:800;color:#fff;flex:1;`;
const ChatBody = styled.div`flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:8px;`;
const ChatBubble = styled.div`
  max-width:72%;padding:10px 14px;border-radius:${p=>p.$mine?"16px 16px 4px 16px":"16px 16px 16px 4px"};
  background:${p=>p.$mine?"linear-gradient(135deg,#0284c7,#0ea5e9)":"#f1f5f9"};
  color:${p=>p.$mine?"#fff":"#1e293b"};font-size:13.5px;font-weight:600;
  align-self:${p=>p.$mine?"flex-end":"flex-start"};
  word-break:break-word;
`;
const ChatTime = styled.div`
  font-size:10px;font-weight:600;color:#94a3b8;
  align-self:${p=>p.$mine?"flex-end":"flex-start"};margin-top:-4px;
`;
const ChatFooter = styled.div`
  padding:12px 16px;border-top:1px solid #e2e8f0;display:flex;gap:10px;align-items:center;
`;
const ChatInput = styled.input`
  flex:1;padding:10px 14px;border:1.5px solid #e2e8f0;border-radius:12px;
  font-size:13.5px;font-weight:600;color:#1e293b;outline:none;
  &:focus{border-color:#0ea5e9;}
`;
const ChatSendBtn = styled.button`
  width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#0284c7,#0ea5e9);
  border:none;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;
  flex-shrink:0;
  &:disabled{opacity:.5;cursor:default;}
  &:hover:not(:disabled){filter:brightness(1.1);}
`;

/* ─────────────────────────────────────────────
   CIRCULAR PROGRESS SVG
───────────────────────────────────────────── */
function CircleProgress({ pct, size = 80, strokeW = 6, color = "#14b8a6" }) {
  const r = (size - strokeW) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)", display: "block" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={strokeW} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={strokeW}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.6s ease" }}
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const initials = (name) =>
  name ? name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase() : "?";

const isSectionDone = (section, form) => {
  if (section.required)
    return REQUIRED_TEXT_FIELDS.every((f) => String(form[f] || "").trim().length >= 2);
  return section.fields.some((f) => {
    const v = form[f];
    if (Array.isArray(v)) return v.length > 0;
    return String(v || "").trim().length > 0;
  });
};

const computePct = (form) => {
  const done = SECTIONS.filter((s) => isSectionDone(s, form)).length;
  return Math.round((done / SECTIONS.length) * 100);
};

const pctMessage = (pct) => {
  if (pct === 100) return "Dossier complet — votre médecin a toutes vos informations.";
  if (pct >= 75) return "Excellent ! Encore quelques sections et votre dossier sera parfait.";
  if (pct >= 50) return "Vous êtes à mi-chemin, continuez !";
  if (pct >= 25) return "Bon départ ! Complétez votre dossier pour un meilleur suivi.";
  return "Commencez par remplir votre identité pour débloquer votre suivi médical.";
};

/* ─────────────────────────────────────────────
   COMPOSANT PRINCIPAL
───────────────────────────────────────────── */
export default function PatientDashboard() {
  const navigate = useNavigate();
  const [auth]   = useState(() => getStoredAuth());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab]       = useState("info");
  const [activeSection, setActiveSection] = useState("identity");
  const [form, setForm] = useState(() => {
    const stored = getStoredAuth();
    return { ...INITIAL_FORM, fullName: stored?.profile?.fullName ?? "", phone: stored?.profile?.phoneNumber ?? "" };
  });
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [isDirty, setIsDirty]     = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  // Consultation
  const [consultStep, setConsultStep]               = useState(0);
  const [symptoms, setSymptoms]                     = useState("");
  const [locStatus, setLocStatus]                   = useState("idle");
  const [location, setLocation]                     = useState(null);
  const [specialists, setSpecialists]               = useState([]);
  const [loadingSpecialists, setLoadingSpecialists] = useState(false);
  const [selectedSpecialist, setSelectedSpecialist] = useState(null);
  const [contactSending, setContactSending]         = useState(false);
  const [contactResult, setContactResult]           = useState(null);

  // Consultation history (Mes demandes)
  const [history, setHistory]                       = useState([]);
  const [loadingHistory, setLoadingHistory]         = useState(false);
  const [cancelingId, setCancelingId]               = useState(null);

  // Chat
  const [chatConsultId, setChatConsultId]           = useState(null); // open chat for this consultation id
  const [chatMessages, setChatMessages]             = useState([]);
  const [chatInput, setChatInput]                   = useState("");
  const [chatSending, setChatSending]               = useState(false);
  const chatBottomRef                               = useRef(null);
  const chatPollRef                                 = useRef(null);

  // File refs
  const identityRef    = useRef(null);
  const referralRef    = useRef(null);
  const consentRef     = useRef(null);
  const medicalFileRef = useRef(null);
  const [pendingFiles, setPendingFiles]       = useState({});
  const [medicalFileLabel, setMedicalFileLabel] = useState("");

  /* ── Load profile ── */
  useEffect(() => {
    apiRequest("/patients/profile", { auth: true })
      .then((res) => {
        if (res.data) {
          setForm((prev) => ({
            ...prev,
            fullName:                res.data.fullName                ?? prev.fullName,
            dateOfBirth:             res.data.dateOfBirth             ?? prev.dateOfBirth,
            address:                 res.data.address                 ?? prev.address,
            phone:                   res.data.phone                   ?? prev.phone,
            heightCm:                res.data.heightCm != null ? String(res.data.heightCm) : prev.heightCm,
            weightKg:                res.data.weightKg != null ? String(res.data.weightKg) : prev.weightKg,
            identityDocumentUrl:     res.data.identityDocumentUrl     ?? prev.identityDocumentUrl,
            emergencyContacts:       res.data.emergencyContacts       ?? prev.emergencyContacts,
            pastIllnesses:           res.data.pastIllnesses           ?? prev.pastIllnesses,
            previousHospitalizations:res.data.previousHospitalizations?? prev.previousHospitalizations,
            surgeries:               res.data.surgeries               ?? prev.surgeries,
            familyIllnesses:         res.data.familyIllnesses         ?? prev.familyIllnesses,
            currentMedications:      res.data.currentMedications      ?? prev.currentMedications,
            supplements:             res.data.supplements             ?? prev.supplements,
            drugAllergies:           res.data.drugAllergies           ?? prev.drugAllergies,
            foodAllergies:           res.data.foodAllergies           ?? prev.foodAllergies,
            knownReactions:          res.data.knownReactions          ?? prev.knownReactions,
            medicalFiles:            res.data.medicalFiles            ?? prev.medicalFiles,
            vaccinations:            res.data.vaccinations            ?? prev.vaccinations,
            currentSymptoms:         res.data.currentSymptoms         ?? prev.currentSymptoms,
            symptomsSince:           res.data.symptomsSince           ?? prev.symptomsSince,
            symptomsSeverity:        res.data.symptomsSeverity        ?? prev.symptomsSeverity,
            insuranceInfo:           res.data.insuranceInfo           ?? prev.insuranceInfo,
            referralLetterUrl:       res.data.referralLetterUrl       ?? prev.referralLetterUrl,
            consentDocumentUrl:      res.data.consentDocumentUrl      ?? prev.consentDocumentUrl,
          }));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  /* ── Field change ── */
  const setField = useCallback((key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
    setJustSaved(false);
  }, []);

  const markFileDirty = () => { setIsDirty(true); setJustSaved(false); };

  /* ── Save all ── */
  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = new FormData();
      const jsonFields = ["emergencyContacts", "currentMedications", "vaccinations", "medicalFiles"];
      Object.entries(form).forEach(([k, v]) => {
        if (jsonFields.includes(k)) payload.append(k, JSON.stringify(v));
        else if (v !== null && v !== undefined) payload.append(k, String(v));
      });
      if (pendingFiles.identityDocument) payload.append("identityDocument", pendingFiles.identityDocument);
      if (pendingFiles.referralLetter)   payload.append("referralLetter",   pendingFiles.referralLetter);
      if (pendingFiles.consentDocument)  payload.append("consentDocument",  pendingFiles.consentDocument);
      if (pendingFiles.medicalFile) {
        payload.append("medicalFile",      pendingFiles.medicalFile);
        payload.append("medicalFileLabel", medicalFileLabel || "Document");
      }

      const res = await apiRequest("/patients/profile", { method: "POST", body: payload, auth: true });
      if (res.data) {
        setForm((prev) => ({
          ...prev,
          identityDocumentUrl: res.data.identityDocumentUrl ?? prev.identityDocumentUrl,
          medicalFiles:        res.data.medicalFiles        ?? prev.medicalFiles,
          referralLetterUrl:   res.data.referralLetterUrl   ?? prev.referralLetterUrl,
          consentDocumentUrl:  res.data.consentDocumentUrl  ?? prev.consentDocumentUrl,
        }));
      }
      setPendingFiles({});
      setMedicalFileLabel("");
      setIsDirty(false);
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 3000);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  /* ── Specialists ── */
  const fetchSpecialists = async () => {
    setLoadingSpecialists(true);
    try {
      const res = await apiRequest("/patients/specialists", { auth: true });
      setSpecialists(res.data ?? []);
    } catch { setSpecialists([]); }
    finally { setLoadingSpecialists(false); }
  };

  // Called when user clicks "Trouver un spécialiste" on step 1
  const handleStartSearch = () => {
    setConsultStep(2);
    fetchSpecialists();
    // Request location immediately — triggers browser permission dialog
    if (navigator.geolocation) {
      setLocStatus("loading");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocStatus("done");
        },
        () => setLocStatus("denied"),
      );
    } else {
      setLocStatus("unavailable");
    }
  };

  /* ── Prescriptions ── */
  const [prescriptions,       setPrescriptions]       = useState([]);
  const [loadingPrescriptions,setLoadingPrescriptions]= useState(false);
  const [prescQrCodes,        setPrescQrCodes]        = useState({});
  const [downloadingPrescId,  setDownloadingPrescId]  = useState(null);

  const fetchPrescriptions = useCallback(async () => {
    setLoadingPrescriptions(true);
    try {
      const res = await apiRequest("/patients/prescriptions", { auth: true });
      const presc = res.data ?? [];
      console.log("[prescriptions] fetched:", presc.length, presc);
      setPrescriptions(presc);
      const qrMap = {};
      for (const p of presc) {
        if (!p.dispensed) {
          const url = `${window.location.origin}/pharmacie/verifier/${p.id}?token=${p.verifyToken}`;
          try { qrMap[p.id] = await QRCode.toDataURL(url, { width: 200, margin: 1 }); } catch { /* skip */ }
        }
      }
      setPrescQrCodes(qrMap);
    } catch (err) {
      console.error("[prescriptions] fetch error:", err);
    } finally { setLoadingPrescriptions(false); }
  }, []);

  /* ── Consultation history ── */
  const fetchHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await apiRequest("/patients/consultation-history", { auth: true });
      setHistory(res.data ?? []);
    } catch { /* silent */ }
    finally { setLoadingHistory(false); }
  }, []);

  useEffect(() => {
    if (activeSection === "requests") fetchHistory();
  }, [activeSection, fetchHistory]);

  const handleCancelRequest = async (id) => {
    setCancelingId(id);
    try {
      await apiRequest(`/patients/consultation-requests/${id}/cancel`, { method: "PATCH", auth: true });
      setHistory((prev) => prev.map((r) => r.id === id ? { ...r, status: "cancelled" } : r));
    } catch { /* silent */ }
    finally { setCancelingId(null); }
  };

  /* ── Chat ── */
  const openChat = useCallback(async (consultationId) => {
    setChatConsultId(consultationId);
    setChatMessages([]);
    try {
      const res = await apiRequest(`/patients/consultations/${consultationId}/messages`, { auth: true });
      setChatMessages(res.data ?? []);
    } catch { /* silent */ }
  }, []);

  const closeChat = useCallback(() => {
    setChatConsultId(null);
    setChatMessages([]);
    if (chatPollRef.current) { clearInterval(chatPollRef.current); chatPollRef.current = null; }
  }, []);

  // Poll for new messages every 4s while chat is open
  useEffect(() => {
    if (!chatConsultId) return;
    chatPollRef.current = setInterval(async () => {
      try {
        const res = await apiRequest(`/patients/consultations/${chatConsultId}/messages`, { auth: true });
        setChatMessages(res.data ?? []);
      } catch { /* silent */ }
    }, 4000);
    return () => { if (chatPollRef.current) clearInterval(chatPollRef.current); };
  }, [chatConsultId]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleSendMessage = async () => {
    if (!chatInput.trim() || chatSending) return;
    const text = chatInput.trim();
    setChatInput("");
    setChatSending(true);
    try {
      const res = await apiRequest(`/patients/consultations/${chatConsultId}/messages`, {
        method: "POST",
        body: { content: text },
        auth: true,
      });
      setChatMessages((prev) => [...prev, res.data]);
    } catch { setChatInput(text); }
    finally { setChatSending(false); }
  };

  const pct = computePct(form);
  const doneSections = SECTIONS.filter((s) => isSectionDone(s, form)).length;
  const currentSectionIdx = SECTIONS.findIndex((s) => s.id === activeSection);
  const currentSection = SECTIONS[currentSectionIdx];

  /* ─── SECTION FORMS ─── */
  const renderIdentity = () => (
    <FieldGrid>
      <div>
        <Label>Nom complet <span>*</span></Label>
        <Input value={form.fullName} $err={!form.fullName} onChange={(e) => setField("fullName", e.target.value)} placeholder="Prénom et nom" />
      </div>
      <div>
        <Label>Date de naissance <span>*</span></Label>
        <Input type="date" value={form.dateOfBirth} $err={!form.dateOfBirth} onChange={(e) => setField("dateOfBirth", e.target.value)} />
      </div>
      <FullRow>
        <Label>Adresse complète <span>*</span></Label>
        <Input value={form.address} $err={!form.address} onChange={(e) => setField("address", e.target.value)} placeholder="Quartier, ville, pays" />
      </FullRow>
      <div>
        <Label>Téléphone <span>*</span></Label>
        <Input value={form.phone} $err={!form.phone} onChange={(e) => setField("phone", e.target.value)} placeholder="+229 00 00 00 00" />
      </div>
      <div>
        <Label>Taille (cm)</Label>
        <Input
          type="number" min="50" max="250"
          value={form.heightCm}
          onChange={(e) => setField("heightCm", e.target.value)}
          placeholder="Ex : 175"
        />
      </div>
      <div>
        <Label>Poids (kg)</Label>
        <Input
          type="number" min="1" max="500"
          value={form.weightKg}
          onChange={(e) => setField("weightKg", e.target.value)}
          placeholder="Ex : 70"
        />
      </div>
      <div>
        <Label>Pièce d'identité</Label>
        <FileTile onClick={() => identityRef.current?.click()}>
          <Upload size={16} color="#14b8a6" />
          <FileInfo>
            <FileName $uploaded={!!(pendingFiles.identityDocument || form.identityDocumentUrl)}>
              {pendingFiles.identityDocument ? pendingFiles.identityDocument.name : form.identityDocumentUrl ? "Document enregistré" : "CIN ou passeport"}
            </FileName>
            <FileHint>PDF ou image — max 10 Mo</FileHint>
          </FileInfo>
          <HiddenInput ref={identityRef} type="file" accept=".pdf,image/*"
            onChange={(e) => { setPendingFiles((p) => ({ ...p, identityDocument: e.target.files?.[0] })); markFileDirty(); }} />
        </FileTile>
      </div>
      <FullRow>
        <Label>Contacts d'urgence <span>*</span></Label>
        <DynList>
          {form.emergencyContacts.map((c, i) => (
            <DynItem key={i}>
              <DynFields $cols={3}>
                <Input value={c.name} placeholder="Nom" onChange={(e) => { const ec=[...form.emergencyContacts]; ec[i]={...ec[i],name:e.target.value}; setField("emergencyContacts",ec); }} />
                <Input value={c.relationship} placeholder="Lien (ex: mère)" onChange={(e) => { const ec=[...form.emergencyContacts]; ec[i]={...ec[i],relationship:e.target.value}; setField("emergencyContacts",ec); }} />
                <Input value={c.phone} placeholder="Téléphone" onChange={(e) => { const ec=[...form.emergencyContacts]; ec[i]={...ec[i],phone:e.target.value}; setField("emergencyContacts",ec); }} />
              </DynFields>
              <RemoveBtn type="button" onClick={() => setField("emergencyContacts", form.emergencyContacts.filter((_,j)=>j!==i))}><Trash2 size={13}/></RemoveBtn>
            </DynItem>
          ))}
          <AddBtn type="button" onClick={() => setField("emergencyContacts",[...form.emergencyContacts,{name:"",relationship:"",phone:""}])}>
            <Plus size={13}/> Ajouter un contact
          </AddBtn>
        </DynList>
      </FullRow>
    </FieldGrid>
  );

  const renderHistory = () => (
    <FieldGrid>
      <FullRow><Label>Maladies passées</Label><Textarea value={form.pastIllnesses} onChange={(e)=>setField("pastIllnesses",e.target.value)} placeholder="Ex: diabète (2018), hypertension…"/></FullRow>
      <FullRow><Label>Hospitalisations précédentes</Label><Textarea value={form.previousHospitalizations} onChange={(e)=>setField("previousHospitalizations",e.target.value)} placeholder="Hôpital, année, motif…"/></FullRow>
      <FullRow><Label>Opérations chirurgicales</Label><Textarea value={form.surgeries} onChange={(e)=>setField("surgeries",e.target.value)} placeholder="Type d'opération, date…"/></FullRow>
      <FullRow><Label>Maladies familiales</Label><Textarea value={form.familyIllnesses} onChange={(e)=>setField("familyIllnesses",e.target.value)} placeholder="Parents, frères, sœurs…"/></FullRow>
    </FieldGrid>
  );

  const renderTreatments = () => (
    <FieldGrid>
      <FullRow>
        <Label>Médicaments actuels</Label>
        <DynList>
          {form.currentMedications.map((m,i) => (
            <DynItem key={i}>
              <DynFields $cols={3}>
                <Input value={m.name} placeholder="Médicament" onChange={(e)=>{const meds=[...form.currentMedications];meds[i]={...meds[i],name:e.target.value};setField("currentMedications",meds);}}/>
                <Input value={m.dosage} placeholder="Dose (ex: 500mg)" onChange={(e)=>{const meds=[...form.currentMedications];meds[i]={...meds[i],dosage:e.target.value};setField("currentMedications",meds);}}/>
                <Input value={m.frequency} placeholder="Fréquence (ex: 2x/j)" onChange={(e)=>{const meds=[...form.currentMedications];meds[i]={...meds[i],frequency:e.target.value};setField("currentMedications",meds);}}/>
              </DynFields>
              <RemoveBtn type="button" onClick={()=>setField("currentMedications",form.currentMedications.filter((_,j)=>j!==i))}><Trash2 size={13}/></RemoveBtn>
            </DynItem>
          ))}
          <AddBtn type="button" onClick={()=>setField("currentMedications",[...form.currentMedications,{name:"",dosage:"",frequency:""}])}>
            <Plus size={13}/> Ajouter un médicament
          </AddBtn>
        </DynList>
      </FullRow>
      <FullRow><Label>Compléments / plantes médicinales</Label><Textarea value={form.supplements} onChange={(e)=>setField("supplements",e.target.value)} placeholder="Vitamines, plantes, remèdes traditionnels…"/></FullRow>
    </FieldGrid>
  );

  const renderAllergies = () => (
    <FieldGrid>
      <FullRow><Label>Allergies médicamenteuses</Label><Textarea value={form.drugAllergies} onChange={(e)=>setField("drugAllergies",e.target.value)} placeholder="Ex: pénicilline, aspirine…"/></FullRow>
      <FullRow><Label>Allergies alimentaires</Label><Textarea value={form.foodAllergies} onChange={(e)=>setField("foodAllergies",e.target.value)} placeholder="Ex: arachides, lactose, gluten…"/></FullRow>
      <FullRow><Label>Réactions connues</Label><Textarea value={form.knownReactions} onChange={(e)=>setField("knownReactions",e.target.value)} placeholder="Éruption, choc anaphylactique, gonflement…"/></FullRow>
    </FieldGrid>
  );

  const renderResults = () => (
    <FieldGrid>
      <FullRow>
        <Label>Ajouter un document médical</Label>
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          <Input value={medicalFileLabel} onChange={(e)=>setMedicalFileLabel(e.target.value)} placeholder="Type (ex: Analyse de sang)" style={{flex:1}}/>
          <FileTile style={{flex:"0 0 auto",padding:"10px 14px"}} onClick={()=>medicalFileRef.current?.click()}>
            <Upload size={15} color="#14b8a6"/>
            <FileName $uploaded={!!pendingFiles.medicalFile}>{pendingFiles.medicalFile?pendingFiles.medicalFile.name:"Choisir"}</FileName>
            <HiddenInput ref={medicalFileRef} type="file" accept=".pdf,image/*" onChange={(e)=>{setPendingFiles(p=>({...p,medicalFile:e.target.files?.[0]}));markFileDirty();}}/>
          </FileTile>
        </div>
        {form.medicalFiles.length > 0 && (
          <DynList>
            {form.medicalFiles.map((f,i)=>(
              <DynItem key={i} style={{alignItems:"center"}}>
                <FileText size={15} color="#10b981" style={{flexShrink:0}}/>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700,fontSize:13}}>{f.label}</div>
                  <a href={f.url} target="_blank" rel="noreferrer" style={{fontSize:12,color:"#14b8a6"}}>Voir le document</a>
                </div>
                <RemoveBtn type="button" onClick={()=>setField("medicalFiles",form.medicalFiles.filter((_,j)=>j!==i))}><Trash2 size={13}/></RemoveBtn>
              </DynItem>
            ))}
          </DynList>
        )}
      </FullRow>
    </FieldGrid>
  );

  const renderVaccination = () => (
    <FieldGrid>
      <FullRow>
        <Label>Vaccins reçus</Label>
        <DynList>
          {form.vaccinations.map((v,i)=>(
            <DynItem key={i}>
              <DynFields $cols={2}>
                <Input value={v.name} placeholder="Nom du vaccin (ex: BCG)" onChange={(e)=>{const vacs=[...form.vaccinations];vacs[i]={...vacs[i],name:e.target.value};setField("vaccinations",vacs);}}/>
                <Input type="date" value={v.date} onChange={(e)=>{const vacs=[...form.vaccinations];vacs[i]={...vacs[i],date:e.target.value};setField("vaccinations",vacs);}}/>
              </DynFields>
              <RemoveBtn type="button" onClick={()=>setField("vaccinations",form.vaccinations.filter((_,j)=>j!==i))}><Trash2 size={13}/></RemoveBtn>
            </DynItem>
          ))}
          <AddBtn type="button" onClick={()=>setField("vaccinations",[...form.vaccinations,{name:"",date:""}])}>
            <Plus size={13}/> Ajouter un vaccin
          </AddBtn>
        </DynList>
      </FullRow>
    </FieldGrid>
  );

  const renderDocuments = () => (
    <FieldGrid>
      <FullRow><Label>Assurance santé / Mutuelle</Label><Textarea value={form.insuranceInfo} onChange={(e)=>setField("insuranceInfo",e.target.value)} placeholder="Nom compagnie, numéro de police…"/></FullRow>
      <div>
        <Label>Lettre d'orientation</Label>
        <FileTile onClick={()=>referralRef.current?.click()}>
          <Upload size={16} color="#6366f1"/>
          <FileInfo>
            <FileName $uploaded={!!(pendingFiles.referralLetter||form.referralLetterUrl)}>
              {pendingFiles.referralLetter?pendingFiles.referralLetter.name:form.referralLetterUrl?"Document enregistré":"Choisir un fichier"}
            </FileName>
            <FileHint>PDF ou image</FileHint>
          </FileInfo>
          <HiddenInput ref={referralRef} type="file" accept=".pdf,image/*" onChange={(e)=>{setPendingFiles(p=>({...p,referralLetter:e.target.files?.[0]}));markFileDirty();}}/>
        </FileTile>
      </div>
      <div>
        <Label>Consentement signé</Label>
        <FileTile onClick={()=>consentRef.current?.click()}>
          <Upload size={16} color="#6366f1"/>
          <FileInfo>
            <FileName $uploaded={!!(pendingFiles.consentDocument||form.consentDocumentUrl)}>
              {pendingFiles.consentDocument?pendingFiles.consentDocument.name:form.consentDocumentUrl?"Document enregistré":"Choisir un fichier"}
            </FileName>
            <FileHint>PDF ou image</FileHint>
          </FileInfo>
          <HiddenInput ref={consentRef} type="file" accept=".pdf,image/*" onChange={(e)=>{setPendingFiles(p=>({...p,consentDocument:e.target.files?.[0]}));markFileDirty();}}/>
        </FileTile>
      </div>
    </FieldGrid>
  );

  /* ─── CONSULTATION HISTORY ─── */
  const statusLabel = (s) => ({
    pending:   "En attente d'acceptation",
    accepted:  "Acceptée",
    refused:   "Demande rejetée",
    cancelled: "Annulée",
  }[s] || s);

  /* ── Download prescription PDF ── */
  const handleDownloadPrescriptionPdf = async (presc) => {
    setDownloadingPrescId(presc.id);
    try {
      const qrDataUrl = prescQrCodes[presc.id];
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const W = doc.internal.pageSize.getWidth();
      const M = 18;

      const fmtDate = (iso) => {
        if (!iso) return "";
        try { return new Date(iso).toLocaleDateString("fr-FR", { day:"2-digit", month:"long", year:"numeric" }); }
        catch { return iso; }
      };

      // Header bar
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, W, 46, "F");
      doc.setFillColor(20, 184, 166);
      doc.circle(W - 12, 12, 28, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(255, 255, 255);
      doc.text("SERO", M, 20);
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184);
      doc.text("Ordonnance numérique sécurisée", M, 28);
      doc.setFontSize(8);
      doc.text(`Émise le ${fmtDate(presc.issuedAt || presc.createdAt)}`, M, 36);

      // QR code top-right
      if (qrDataUrl) {
        doc.addImage(qrDataUrl, "PNG", W - M - 52, 52, 52, 52);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        doc.text("Vérifiable", W - M - 26, 108, { align: "center" });
        doc.text("en pharmacie", W - M - 26, 113, { align: "center" });
      }

      let y = 58;

      // Doctor block
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(M, y, W - M * 2 - 60, 30, 2.5, 2.5, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text("PRESCRIT PAR", M + 4, y + 7);
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text(`Dr. ${presc.professionalName}`, M + 4, y + 15);
      if (presc.professionalSpecialty) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text(presc.professionalSpecialty, M + 4, y + 22);
      }
      if (presc.professionalOrderNumber) {
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`N° Ordre: ${presc.professionalOrderNumber}`, M + 4, y + 28);
      }
      y += 38;

      // Patient block
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text("PATIENT", M, y);
      y += 5;
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text(presc.patientName, M, y);
      y += 6;
      if (presc.patientDob) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(100, 116, 139);
        doc.text(`Né(e) le ${fmtDate(presc.patientDob)}`, M, y);
        y += 6;
      }
      y += 6;

      // Divider
      doc.setDrawColor(225, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(M, y, W - M, y);
      y += 7;

      // Medications
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text("MÉDICAMENTS PRESCRITS", M, y);
      y += 6;

      for (const med of (presc.medications ?? [])) {
        const hasInstr = !!med.instructions;
        const boxH = hasInstr ? 18 : 14;
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(M, y, W - M * 2, boxH, 2, 2, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(30, 41, 59);
        doc.text(med.name, M + 4, y + 7);
        const detail = [med.dosage, med.duration].filter(Boolean).join(" — ");
        if (detail) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(9);
          doc.setTextColor(100, 116, 139);
          doc.text(detail, M + 4, y + 13);
        }
        if (med.instructions) {
          doc.setFontSize(8.5);
          doc.setTextColor(148, 163, 184);
          doc.text(med.instructions, M + 4, y + 17);
        }
        y += boxH + 4;
      }

      // Notes
      if (presc.notes) {
        y += 2;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text("NOTES", M, y);
        y += 5;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(71, 85, 105);
        const lines = doc.splitTextToSize(presc.notes, W - M * 2);
        lines.forEach((l) => { doc.text(l, M, y); y += 5.5; });
      }

      // Footer
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 282, W, 15, "F");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text("SERO — Document médical sécurisé", M, 291);
      doc.text(`ID: ${presc.id.slice(0, 8)}…`, W - M, 291, { align: "right" });

      const safeName = (presc.patientName || "patient").replace(/\s+/g, "-");
      const safeDate = fmtDate(presc.issuedAt || presc.createdAt).replace(/\s/g, "-");
      doc.save(`ordonnance-${safeName}-${safeDate}.pdf`);
    } finally {
      setDownloadingPrescId(null);
    }
  };

  /* ── Render prescriptions tab ── */
  const renderPrescriptions = () => {
    if (loadingPrescriptions) return (
      <div style={{ display: "flex", justifyContent: "center", padding: "40px 0" }}>
        <Spinner style={{ width: 28, height: 28 }}/>
      </div>
    );

    const active  = prescriptions.filter((p) => !p.dispensed);
    const history = prescriptions.filter((p) => p.dispensed);

    if (prescriptions.length === 0) return (
      <div style={{ textAlign: "center", padding: "50px 20px", color: "#94a3b8" }}>
        <ScrollText size={36} style={{ marginBottom: 12, opacity: .35 }}/>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#334155" }}>Aucune ordonnance reçue</div>
        <div style={{ fontSize: 13, marginTop: 4 }}>Vos ordonnances émises par votre médecin apparaîtront ici.</div>
      </div>
    );

    return (
      <PrescWrap>
        {active.length > 0 && (
          <>
            <PrescSectionTitle>Ordonnances actives ({active.length})</PrescSectionTitle>
            {active.map((presc) => {
              const qr = prescQrCodes[presc.id];
              return (
                <PrescCard key={presc.id}>
                  <PrescCardTop>
                    <PrescCardInfo>
                      <PrescCardLabel>Ordonnance médicale — SERO</PrescCardLabel>
                      <PrescCardName>Dr. {presc.professionalName}</PrescCardName>
                      {presc.professionalSpecialty && <PrescCardSub>{presc.professionalSpecialty}</PrescCardSub>}
                    </PrescCardInfo>
                    {qr && (
                      <PrescQrBox>
                        <img src={qr} alt="QR ordonnance" style={{ width: 96, height: 96, display: "block" }}/>
                        <PrescQrLabel>À présenter<br/>en pharmacie</PrescQrLabel>
                      </PrescQrBox>
                    )}
                  </PrescCardTop>

                  <PrescCardBody>
                    <PrescProfRow>
                      {presc.professionalOrderNumber && <PrescProfItem><PrescProfLbl>N° Ordre</PrescProfLbl>{presc.professionalOrderNumber}</PrescProfItem>}
                      {presc.professionalWorkplace   && <PrescProfItem><PrescProfLbl>Établissement</PrescProfLbl>{presc.professionalWorkplace}</PrescProfItem>}
                    </PrescProfRow>

                    <div style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".6px", marginBottom: 8 }}>
                      Médicaments prescrits
                    </div>
                    <PrescMedList>
                      {(presc.medications ?? []).map((med, i) => (
                        <PrescMedItem key={i}>
                          <Pill size={16} color="#6366f1" style={{ flexShrink: 0 }}/>
                          <div style={{ flex: 1 }}>
                            <PrescMedName>{med.name}</PrescMedName>
                            {med.instructions && <PrescMedSub>{med.instructions}</PrescMedSub>}
                          </div>
                          {med.dosage   && <PrescMedBadge style={{ background: "#eff6ff", border: "1px solid #bfdbfe", color: "#1d4ed8" }}>{med.dosage}</PrescMedBadge>}
                          {med.duration && <PrescMedBadge style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#166534" }}>{med.duration}</PrescMedBadge>}
                        </PrescMedItem>
                      ))}
                    </PrescMedList>

                    {presc.notes && (
                      <>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".6px", marginBottom: 6 }}>Notes</div>
                        <PrescNotes>{presc.notes}</PrescNotes>
                      </>
                    )}
                  </PrescCardBody>

                  <PrescCardFoot>
                    <PrescDateBadge>
                      <Calendar size={12}/>
                      {new Date(presc.issuedAt || presc.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}
                    </PrescDateBadge>
                    <DownloadPdfBtn
                      disabled={downloadingPrescId === presc.id}
                      onClick={() => handleDownloadPrescriptionPdf(presc)}
                    >
                      {downloadingPrescId === presc.id
                        ? <><Spinner style={{ width: 12, height: 12 }}/> Génération…</>
                        : <><Download size={14}/> Télécharger PDF</>
                      }
                    </DownloadPdfBtn>
                  </PrescCardFoot>
                </PrescCard>
              );
            })}
          </>
        )}

        {history.length > 0 && (
          <>
            <PrescSectionTitle style={{ marginTop: active.length > 0 ? 8 : 0 }}>
              Historique — Délivrées ({history.length})
            </PrescSectionTitle>
            {history.map((presc) => (
              <PrescHistCard key={presc.id}>
                <PrescHistIcon>
                  <CheckCircle2 size={18} color="#16a34a"/>
                </PrescHistIcon>
                <PrescHistBody>
                  <PrescHistName>Dr. {presc.professionalName}</PrescHistName>
                  <PrescHistSub>
                    {(presc.medications ?? []).map((m) => m.name).join(", ") || "Ordonnance"}
                  </PrescHistSub>
                  <PrescHistDate>
                    <Calendar size={10} style={{ verticalAlign: "middle", marginRight: 3 }}/>
                    {new Date(presc.issuedAt || presc.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}
                  </PrescHistDate>
                </PrescHistBody>
                <DownloadPdfBtn
                  disabled={downloadingPrescId === presc.id}
                  onClick={() => handleDownloadPrescriptionPdf(presc)}
                  style={{ padding: "7px 12px", fontSize: 12 }}
                >
                  {downloadingPrescId === presc.id
                    ? <Spinner style={{ width: 11, height: 11 }}/>
                    : <Download size={13}/>
                  }
                </DownloadPdfBtn>
              </PrescHistCard>
            ))}
          </>
        )}
      </PrescWrap>
    );
  };

  const renderRequests = () => {
    if (loadingHistory) return (
      <div style={{display:"flex",justifyContent:"center",padding:"40px 0"}}>
        <Spinner style={{width:28,height:28}}/>
      </div>
    );
    if (history.length === 0) return (
      <div style={{textAlign:"center",padding:"40px 0",color:"#94a3b8"}}>
        <ClipboardList size={32} style={{marginBottom:10,opacity:.4}}/>
        <div style={{fontSize:14,fontWeight:700}}>Aucune demande pour le moment</div>
        <div style={{fontSize:13,marginTop:4}}>Vos demandes de consultation apparaîtront ici.</div>
      </div>
    );
    return (
      <HistoryWrap>
        {history.map((req) => (
          <RequestItem key={req.id} $status={req.status}>
            <RequestStatusDot $status={req.status}/>
            <RequestBody>
              <RequestLabel $status={req.status}>{statusLabel(req.status)}</RequestLabel>
              <RequestSymptoms>{req.symptoms}</RequestSymptoms>
              <RequestDate>
                {req.status === "accepted" || req.status === "refused"
                  ? `Mis à jour : ${new Date(req.updatedAt).toLocaleDateString("fr-FR", { day:"2-digit", month:"long", year:"numeric" })}`
                  : `Envoyée le ${new Date(req.createdAt).toLocaleDateString("fr-FR", { day:"2-digit", month:"long", year:"numeric" })}`
                }
              </RequestDate>
              <RequestActions>
                {req.status === "pending" && (
                  <CancelBtn
                    disabled={cancelingId === req.id}
                    onClick={() => handleCancelRequest(req.id)}
                  >
                    {cancelingId === req.id
                      ? <><Spinner style={{width:10,height:10}}/> Annulation…</>
                      : <><XCircle size={12}/> Annuler la demande</>
                    }
                  </CancelBtn>
                )}
                {req.status === "accepted" && (
                  <ChatOpenBtn onClick={() => openChat(req.id)}>
                    <MessageSquare size={12}/> Chat
                  </ChatOpenBtn>
                )}
                {req.status === "accepted" && (
                  <VideoCallBtn
                    disabled={["ringing-out","connecting","active"].includes(webrtc.callState)}
                    onClick={() => webrtc.initiateCall(req.id, req.professionalId, "Votre médecin")}
                  >
                    <Phone size={12}/> Appel vidéo
                  </VideoCallBtn>
                )}
              </RequestActions>
            </RequestBody>
            {req.status === "accepted" && (
              <ChevronRight size={16} color="#94a3b8" style={{flexShrink:0,marginTop:4,cursor:"pointer"}} onClick={() => openChat(req.id)}/>
            )}
          </RequestItem>
        ))}
      </HistoryWrap>
    );
  };

  /* ─── CHAT PANEL ─── */
  const myId = getStoredAuth()?.user?.id;
  const renderChat = () => {
    if (!chatConsultId) return null;
    return (
      <ChatOverlay onClick={closeChat}>
        <ChatCard onClick={(e) => e.stopPropagation()}>
          <ChatHeader>
            <MessageSquare size={18} color="rgba(255,255,255,.9)"/>
            <ChatTitle>Chat avec votre spécialiste</ChatTitle>
            <button onClick={closeChat} style={{background:"none",border:"none",cursor:"pointer",color:"rgba(255,255,255,.8)",display:"flex",alignItems:"center"}}>
              <X size={18}/>
            </button>
          </ChatHeader>
          <ChatBody>
            {chatMessages.length === 0 && (
              <div style={{textAlign:"center",color:"#94a3b8",fontSize:13,fontWeight:600,margin:"auto",padding:"24px 0"}}>
                <MessageSquare size={28} style={{marginBottom:8,opacity:.4}}/>
                <div>Aucun message pour l'instant.</div>
                <div style={{fontSize:12,marginTop:4}}>Commencez la conversation.</div>
              </div>
            )}
            {chatMessages.map((m) => {
              const mine = m.senderId === myId;
              return (
                <React.Fragment key={m.id}>
                  <ChatBubble $mine={mine}>{m.content}</ChatBubble>
                  <ChatTime $mine={mine}>
                    {new Date(m.createdAt).toLocaleTimeString("fr-FR", { hour:"2-digit", minute:"2-digit" })}
                  </ChatTime>
                </React.Fragment>
              );
            })}
            <div ref={chatBottomRef}/>
          </ChatBody>
          <ChatFooter>
            <ChatInput
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
              placeholder="Écrivez un message…"
              autoFocus
            />
            <ChatSendBtn disabled={!chatInput.trim() || chatSending} onClick={handleSendMessage}>
              <Send size={16}/>
            </ChatSendBtn>
          </ChatFooter>
        </ChatCard>
      </ChatOverlay>
    );
  };

  const RENDER_MAP = { identity: renderIdentity, history: renderHistory, treatments: renderTreatments, allergies: renderAllergies, results: renderResults, vaccination: renderVaccination, documents: renderDocuments, requests: renderRequests };

  /* ─── SPECIALIST MODAL ─── */
  const renderSpecialistModal = () => {
    if (!selectedSpecialist) return null;
    const sp = selectedSpecialist;
    const name = sp.officialFullName || "Dr. Inconnu";
    return (
      <ModalOverlay onClick={() => { setSelectedSpecialist(null); setContactResult(null); }}>
        <ModalCard onClick={(e) => e.stopPropagation()}>
          <ModalHeader>
            <div/>
            <ModalCloseBtn onClick={() => { setSelectedSpecialist(null); setContactResult(null); }}>
              <X size={14}/>
            </ModalCloseBtn>
          </ModalHeader>
          <ModalPhotoSection>
            <div style={{position:"relative",display:"inline-block",marginBottom:16}}>
              <ModalPhotoCircle>
                {sp.professionalPhotoUrl
                  ? <img src={sp.professionalPhotoUrl} alt={name} onError={(e)=>{e.target.style.display="none";}}/>
                  : initials(name)}
              </ModalPhotoCircle>
              <ModalBlueBadge><BadgeCheck size={16}/></ModalBlueBadge>
            </div>
            <ModalName>{name}</ModalName>
            <ModalSpecialty>{sp.jobTitle || "Professionnel de santé"}</ModalSpecialty>
          </ModalPhotoSection>
          <ModalBody>
            {sp.hospitalName && (
              <ModalInfoRow>
                <ModalInfoIcon $color="#3b82f6"><Heart size={15}/></ModalInfoIcon>
                <ModalInfoText>
                  <ModalInfoLabel>Établissement</ModalInfoLabel>
                  <ModalInfoValue>{sp.hospitalName}</ModalInfoValue>
                </ModalInfoText>
              </ModalInfoRow>
            )}
            {sp.workplaceAddress && (
              <ModalInfoRow>
                <ModalInfoIcon $color="#10b981"><MapPin size={15}/></ModalInfoIcon>
                <ModalInfoText>
                  <ModalInfoLabel>Adresse</ModalInfoLabel>
                  <ModalInfoValue>{sp.workplaceAddress}</ModalInfoValue>
                </ModalInfoText>
              </ModalInfoRow>
            )}
            {locStatus === "done" && (
              <ModalInfoRow>
                <ModalInfoIcon $color="#14b8a6"><Navigation size={15}/></ModalInfoIcon>
                <ModalInfoText>
                  <ModalInfoLabel>Localisation</ModalInfoLabel>
                  <ModalInfoValue>Spécialiste référencé dans notre réseau</ModalInfoValue>
                </ModalInfoText>
              </ModalInfoRow>
            )}
            {contactResult === "success" && (
              <div style={{background:"#f0fdf4",border:"1px solid #86efac",borderRadius:10,padding:"12px 14px",marginBottom:12,color:"#166534",fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:8}}>
                <CheckCircle2 size={15} color="#16a34a"/> Demande envoyée ! Le spécialiste vous contactera bientôt.
              </div>
            )}
            {contactResult === "error" && (
              <div style={{background:"#fef2f2",border:"1px solid #fca5a5",borderRadius:10,padding:"12px 14px",marginBottom:12,color:"#991b1b",fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:8}}>
                <AlertTriangle size={15} color="#dc2626"/> Erreur lors de l'envoi. Réessayez.
              </div>
            )}
            <ModalContactBtn
              disabled={contactSending || contactResult === "success"}
              onClick={async () => {
                if (!symptoms.trim()) return;
                setContactSending(true);
                setContactResult(null);
                try {
                  await apiRequest("/patients/consultation-request", {
                    method: "POST",
                    body: { professionalId: sp.userId, symptoms, lat: location?.lat, lng: location?.lng },
                    auth: true,
                  });
                  setContactResult("success");
                } catch {
                  setContactResult("error");
                } finally {
                  setContactSending(false);
                }
              }}
            >
              {contactSending
                ? <><Spinner style={{width:14,height:14,borderColor:"rgba(255,255,255,.3)",borderTopColor:"#fff"}}/> Envoi…</>
                : contactResult === "success"
                  ? <><CheckCircle2 size={16}/> Demande envoyée</>
                  : <><Stethoscope size={16}/> Contacter ce spécialiste</>
              }
            </ModalContactBtn>
          </ModalBody>
        </ModalCard>
      </ModalOverlay>
    );
  };

  /* ─── CONSULTATION ─── */
  const renderConsultation = () => {
    if (consultStep === 0) return (
      <ConsultWrap>
        <ConsultHero>
          <div>
            <ConsultTitle>Mes consultations</ConsultTitle>
            <ConsultSub>Décrivez vos symptômes et trouvez un spécialiste près de vous.</ConsultSub>
          </div>
          <NewConsultBtn onClick={() => setConsultStep(1)}><Plus size={15}/> Demander une consultation</NewConsultBtn>
        </ConsultHero>
        <EmptyState>
          <Calendar size={38} style={{margin:"0 auto 12px",opacity:0.25}}/>
          <div style={{fontWeight:700,fontSize:15,color:"#334155"}}>Aucune consultation pour le moment</div>
          <div style={{fontSize:13,fontWeight:600,marginTop:6,color:"#475569"}}>Cliquez sur le bouton ci-dessus pour démarrer.</div>
        </EmptyState>
      </ConsultWrap>
    );

    if (consultStep === 1) return (
      <StepWrap>
        <StepHeader>
          <StepBack onClick={()=>setConsultStep(0)}><ArrowLeft size={15}/></StepBack>
          <StepTitle>Comment vous sentez-vous ?</StepTitle>
          <StepPills><StepPill $active/><StepPill/></StepPills>
        </StepHeader>
        <LocNotice>
          <Navigation size={15} color="#d97706"/>
          <span>En continuant, SERO demandera l'accès à votre localisation pour vous proposer les spécialistes les plus proches.</span>
        </LocNotice>
        <Label style={{marginBottom:10,fontSize:13}}>Décrivez vos symptômes en quelques mots</Label>
        <SymptomsArea value={symptoms} onChange={(e)=>setSymptoms(e.target.value)} placeholder="Ex: douleurs à la poitrine depuis 2 jours, accompagnées d'essoufflement…"/>
        <div style={{marginTop:20}}>
          <NextBtn disabled={!symptoms.trim()} onClick={handleStartSearch}>
            Trouver un spécialiste <ArrowRight size={15}/>
          </NextBtn>
        </div>
      </StepWrap>
    );

    return (
      <StepWrap>
        <StepHeader>
          <StepBack onClick={()=>setConsultStep(1)}><ArrowLeft size={15}/></StepBack>
          <StepTitle>Spécialistes disponibles</StepTitle>
          <StepPills><StepPill $active/><StepPill $active/></StepPills>
        </StepHeader>

        {/* Location status bar */}
        {locStatus === "loading" && (
          <LocStatus style={{marginBottom:16}}>
            <Spinner style={{borderColor:"#e2e8f0",borderTopColor:"#14b8a6",width:14,height:14,flexShrink:0}}/>
            Détection de votre position en cours…
          </LocStatus>
        )}
        {locStatus === "done" && (
          <LocStatus style={{marginBottom:16}}>
            <CheckCircle2 size={13} color="#10b981"/> Position détectée — spécialistes de notre réseau affichés.
          </LocStatus>
        )}
        {(locStatus === "denied" || locStatus === "unavailable") && (
          <LocStatus style={{marginBottom:16}}>
            <AlertTriangle size={13} color="#f59e0b"/> Localisation non disponible — tous les spécialistes sont affichés.
          </LocStatus>
        )}

        {loadingSpecialists ? (
          <EmptyState>
            <div style={{display:"flex",justifyContent:"center",marginBottom:12}}>
              <Spinner style={{borderColor:"#e2e8f0",borderTopColor:"#14b8a6",width:28,height:28}}/>
            </div>
            <div style={{fontSize:13,fontWeight:600,color:"#475569"}}>Chargement des spécialistes…</div>
          </EmptyState>
        ) : specialists.length === 0 ? (
          <EmptyState>
            <Search size={34} style={{margin:"0 auto 12px",opacity:0.25}}/>
            <div style={{fontWeight:700,color:"#334155"}}>Aucun spécialiste trouvé</div>
            <div style={{fontSize:13,fontWeight:600,marginTop:4,color:"#475569"}}>Notre réseau s'agrandit bientôt.</div>
          </EmptyState>
        ) : (
          <>
            <div style={{fontSize:12.5,fontWeight:700,color:"#475569",marginBottom:12}}>
              {specialists.length} spécialiste{specialists.length>1?"s":""} dans notre réseau
            </div>
            <SpecialistsList>
              {specialists.map((sp) => {
                const name = sp.officialFullName || "Dr. Inconnu";
                return (
                  <SpecCard key={sp.userId}>
                    <PhotoWrap>
                      <PhotoCircle>
                        {sp.professionalPhotoUrl
                          ? <img src={sp.professionalPhotoUrl} alt={name} onError={(e)=>{e.target.style.display="none";}}/>
                          : initials(name)}
                      </PhotoCircle>
                      <BlueBadge><BadgeCheck size={13}/></BlueBadge>
                    </PhotoWrap>
                    <SpecInfo>
                      <SpecName>{name}</SpecName>
                      <SpecRole>{sp.jobTitle||"Professionnel de santé"}</SpecRole>
                      <SpecDetail><Heart size={11}/> {sp.hospitalName||"Établissement non renseigné"}</SpecDetail>
                      <SpecDetail><MapPin size={11}/> {sp.workplaceAddress||"Adresse non renseignée"}</SpecDetail>
                    </SpecInfo>
                    <ViewProfileBtn onClick={() => { setSelectedSpecialist(sp); setContactResult(null); setContactSending(false); }}>
                      Voir le profil
                    </ViewProfileBtn>
                  </SpecCard>
                );
              })}
            </SpecialistsList>
          </>
        )}
      </StepWrap>
    );
  };

  /* ── WebRTC — must be before any early return ── */
  const patientId = auth?.user?.id;
  const userName  = auth?.profile?.fullName || auth?.user?.email || "Patient";
  const webrtc    = useWebRTC({ userId: patientId, userName });

  /* ─── LOADING ─── */
  if (loading) {
    return (
      <Shell>
        <TopBar>
          <Logo><img src="https://zupimages.net/up/25/31/8it1.png" alt="SERO"/> SE<span>RO</span></Logo>
        </TopBar>
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",flex:1}}>
          <Spinner style={{borderColor:"#e2e8f0",borderTopColor:"#14b8a6",width:36,height:36}}/>
        </div>
      </Shell>
    );
  }

  return (
    <>
    {/* ── WebRTC overlays ── */}
    <CallUI {...webrtc}/>
    {renderSpecialistModal()}
    {renderChat()}
    <Shell>
      {/* ── TOP BAR ── */}
      <TopBar>
        <Logo>
          <img src="https://zupimages.net/up/25/31/8it1.png" alt="SERO"/>
          SE<span>RO</span>
        </Logo>
        <TopRight>
          <HamburgerBtn onClick={() => setMobileMenuOpen(true)} aria-label="Menu">
            <Menu size={18}/>
          </HamburgerBtn>
          <TopAvatar>{initials(userName)}</TopAvatar>
          <TopUserName>{userName}</TopUserName>
          <LogoutBtn onClick={() => { clearAuth(); navigate("/connexion"); }}>
            <LogOut size={13}/> Déconnexion
          </LogoutBtn>
        </TopRight>
      </TopBar>

      {/* ── MOBILE DRAWER ── */}
      {mobileMenuOpen && (
        <DrawerOverlay onClick={() => setMobileMenuOpen(false)}>
          <DrawerPanel onClick={(e) => e.stopPropagation()}>
            <DrawerTopBar>
              <DrawerLogo>SE<span>RO</span></DrawerLogo>
              <DrawerCloseBtn onClick={() => setMobileMenuOpen(false)}><X size={14}/></DrawerCloseBtn>
            </DrawerTopBar>

            {/* Profile */}
            <SideProfile>
              <RingWrap>
                <CircleProgress pct={pct} size={80} strokeW={6}/>
                <RingCenter>{initials(userName)}</RingCenter>
              </RingWrap>
              <SideUserName>{userName}</SideUserName>
              <SideUserBadge>Patient SERO</SideUserBadge>
              <SideProgress><SideProgressBar $pct={pct}/></SideProgress>
              <SideProgressLabel>{doneSections}/{SECTIONS.length} sections complétées</SideProgressLabel>
            </SideProfile>

            {/* Main nav */}
            <NavGroup>
              <NavGroupLabel>Navigation</NavGroupLabel>
              <MainNavBtn $active={activeTab==="info"} onClick={()=>{ setActiveTab("info"); setMobileMenuOpen(false); }}>
                <Heart size={14}/> Mon dossier médical
              </MainNavBtn>
              <MainNavBtn $active={activeTab==="consultations"} onClick={()=>{ setActiveTab("consultations"); setMobileMenuOpen(false); }}>
                <Stethoscope size={14}/> Mes consultations
              </MainNavBtn>
              <MainNavBtn $active={activeTab==="requests"} onClick={()=>{ setActiveTab("requests"); fetchHistory(); setMobileMenuOpen(false); }}>
                <ClipboardList size={14}/> Mes demandes
              </MainNavBtn>
              <MainNavBtn $active={activeTab==="prescriptions"} onClick={()=>{ setActiveTab("prescriptions"); fetchPrescriptions(); setMobileMenuOpen(false); }}>
                <ScrollText size={14}/> Mes ordonnances
              </MainNavBtn>
            </NavGroup>

            {/* Section nav (only when on dossier tab) */}
            {activeTab === "info" && (
              <>
                <SectionDivider/>
                <NavGroup>
                  <NavGroupLabel>Sections du dossier</NavGroupLabel>
                  {SECTIONS.map((s) => {
                    const done = isSectionDone(s, form);
                    const isActive = activeSection === s.id;
                    return (
                      <SectionNavBtn key={s.id} $active={isActive} $color={s.color} onClick={()=>{ setActiveSection(s.id); setMobileMenuOpen(false); }}>
                        <SectionNavIconBox $active={isActive} $color={s.color}><s.Icon size={12}/></SectionNavIconBox>
                        <span style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.label}</span>
                        <SectionNavCheck $done={done}>{done && <CheckCircle2 size={10} color="#fff"/>}</SectionNavCheck>
                      </SectionNavBtn>
                    );
                  })}
                </NavGroup>
              </>
            )}
          </DrawerPanel>
        </DrawerOverlay>
      )}

      <MainLayout>
        {/* ── SIDEBAR ── */}
        <Sidebar>
          <SideProfile>
            <RingWrap>
              <CircleProgress pct={pct} size={80} strokeW={6}/>
              <RingCenter>{initials(userName)}</RingCenter>
            </RingWrap>
            <SideUserName>{userName}</SideUserName>
            <SideUserBadge>Patient SERO</SideUserBadge>
            <SideProgress>
              <SideProgressBar $pct={pct}/>
            </SideProgress>
            <SideProgressLabel>{doneSections}/{SECTIONS.length} sections complétées</SideProgressLabel>
          </SideProfile>

          <NavGroup>
            <NavGroupLabel>Navigation</NavGroupLabel>
            <MainNavBtn $active={activeTab==="info"} onClick={()=>setActiveTab("info")}>
              <Heart size={14}/> Mon dossier médical
            </MainNavBtn>
            <MainNavBtn $active={activeTab==="consultations"} onClick={()=>setActiveTab("consultations")}>
              <Stethoscope size={14}/> Mes consultations
            </MainNavBtn>
            <MainNavBtn $active={activeTab==="requests"} onClick={()=>{ setActiveTab("requests"); fetchHistory(); }}>
              <ClipboardList size={14}/> Mes demandes
            </MainNavBtn>
            <MainNavBtn $active={activeTab==="prescriptions"} onClick={()=>{ setActiveTab("prescriptions"); fetchPrescriptions(); }}>
              <ScrollText size={14}/> Mes ordonnances
            </MainNavBtn>
          </NavGroup>

          {activeTab === "info" && (
            <>
              <SectionDivider/>
              <NavGroup>
                <NavGroupLabel>Sections du dossier</NavGroupLabel>
                {SECTIONS.map((s) => {
                  const done = isSectionDone(s, form);
                  const isActive = activeSection === s.id;
                  return (
                    <SectionNavBtn key={s.id} $active={isActive} $color={s.color} onClick={()=>setActiveSection(s.id)}>
                      <SectionNavIconBox $active={isActive} $color={s.color}>
                        <s.Icon size={12}/>
                      </SectionNavIconBox>
                      <span style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.label}</span>
                      <SectionNavCheck $done={done}>
                        {done && <CheckCircle2 size={10} color="#fff"/>}
                      </SectionNavCheck>
                    </SectionNavBtn>
                  );
                })}
              </NavGroup>
            </>
          )}
        </Sidebar>

        {/* ── CONTENT ── */}
        <ContentArea>
          {activeTab === "info" && (
            <MobileSectionTabs>
              {SECTIONS.map((s) => (
                <MobileSectionTab key={s.id} $active={activeSection===s.id} $color={s.color} onClick={()=>setActiveSection(s.id)}>
                  <s.Icon size={12}/> {s.label}
                </MobileSectionTab>
              ))}
            </MobileSectionTabs>
          )}

          <ContentScroll>
            {activeTab === "requests" ? (
              <div style={{padding:"28px 24px"}}>
                <div style={{marginBottom:20}}>
                  <div style={{fontSize:18,fontWeight:800,color:"#0f172a",marginBottom:4}}>Mes demandes de consultation</div>
                  <div style={{fontSize:13,fontWeight:600,color:"#64748b"}}>Historique de toutes vos demandes envoyées aux spécialistes.</div>
                </div>
                {renderRequests()}
              </div>
            ) : activeTab === "prescriptions" ? (
              <div style={{padding:"28px 24px"}}>
                <div style={{marginBottom:20}}>
                  <div style={{fontSize:18,fontWeight:800,color:"#0f172a",marginBottom:4}}>Mes ordonnances</div>
                  <div style={{fontSize:13,fontWeight:600,color:"#64748b"}}>Ordonnances actives à présenter en pharmacie, et historique des délivrées.</div>
                </div>
                {renderPrescriptions()}
              </div>
            ) : activeTab === "info" ? (
              <>
                {/* Progress banner */}
                <ProgressBanner>
                  <BannerRingWrap>
                    <CircleProgress pct={pct} size={80} strokeW={6} color="#14b8a6"/>
                    <BannerRingLabel>
                      <BannerPct>{pct}%</BannerPct>
                      <BannerPctSub>complet</BannerPctSub>
                    </BannerRingLabel>
                  </BannerRingWrap>
                  <BannerText>
                    <BannerTitle>{doneSections}/{SECTIONS.length} sections complétées</BannerTitle>
                    <BannerMsg>{pctMessage(pct)}</BannerMsg>
                    <BannerDots>
                      {SECTIONS.map((s) => <BannerDot key={s.id} $done={isSectionDone(s, form)}/>)}
                    </BannerDots>
                  </BannerText>
                </ProgressBanner>

                {/* Section card */}
                {currentSection && (
                  <SectionCard key={activeSection}>
                    <SectionCardHeader>
                      <SectionCardIcon $color={currentSection.color}>
                        <currentSection.Icon size={22}/>
                      </SectionCardIcon>
                      <SectionCardTitleWrap>
                        <SectionCardTitle>{currentSection.label}</SectionCardTitle>
                        <SectionCardSub>{currentSection.sub}</SectionCardSub>
                      </SectionCardTitleWrap>
                      <SectionBadge $required={currentSection.required}>
                        {currentSection.required ? "REQUIS" : "Optionnel"}
                      </SectionBadge>
                    </SectionCardHeader>

                    <SectionCardBody>
                      {RENDER_MAP[activeSection]?.()}

                      <SectionNav>
                        <NavArrowBtn
                          type="button"
                          disabled={currentSectionIdx === 0}
                          onClick={() => setActiveSection(SECTIONS[currentSectionIdx - 1].id)}
                        >
                          <ArrowLeft size={14}/> Précédent
                        </NavArrowBtn>
                        <span style={{fontSize:12,color:"#94a3b8",fontWeight:600}}>
                          {currentSection.num} / {SECTIONS.length}
                        </span>
                        <NavArrowBtn
                          type="button"
                          disabled={currentSectionIdx === SECTIONS.length - 1}
                          onClick={() => setActiveSection(SECTIONS[currentSectionIdx + 1].id)}
                        >
                          Suivant <ArrowRight size={14}/>
                        </NavArrowBtn>
                      </SectionNav>
                    </SectionCardBody>
                  </SectionCard>
                )}
              </>
            ) : (
              renderConsultation()
            )}
          </ContentScroll>

          {/* ── SAVE BAR ── */}
          {activeTab === "info" && (
            <SaveBar>
              <SaveBarLeft>
                <DirtyDot $dirty={isDirty}/>
                <DirtyLabel $dirty={isDirty}>
                  {saving
                    ? "Sauvegarde en cours…"
                    : isDirty
                    ? "Modifications non sauvegardées"
                    : justSaved
                    ? "Dossier sauvegardé avec succès"
                    : "Dossier à jour"}
                </DirtyLabel>
              </SaveBarLeft>
              <SaveBarRight>
                <SectionCounter>{doneSections}/{SECTIONS.length} sections complètes</SectionCounter>
                <SaveBtn disabled={saving || (!isDirty && !Object.keys(pendingFiles).length)} onClick={handleSave}>
                  {saving ? <Spinner/> : <CheckCircle2 size={14}/>}
                  {saving ? "Sauvegarde…" : "Sauvegarder le dossier"}
                </SaveBtn>
              </SaveBarRight>
            </SaveBar>
          )}
        </ContentArea>
      </MainLayout>
    </Shell>
    </>
  );
}
