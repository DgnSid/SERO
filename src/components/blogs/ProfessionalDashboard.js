import jsPDF from "jspdf";
import QRCode from "qrcode";
import React, { useCallback, useEffect, useState } from "react";
import styled, { keyframes } from "styled-components";
import CallUI from "./CallUI";
import { useWebRTC } from "../../hooks/useWebRTC";
import {
  Activity,
  AlertTriangle,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Download,
  FileText,
  Folder,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Phone,
  Pill,
  Plus,
  ScrollText,
  Send,
  Stethoscope,
  Syringe,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { apiRequest } from "../../utils/api";
import { clearAuth, getStoredAuth } from "../../utils/auth";

/* ─────────────────────────────────────────────
   ANIMATIONS
───────────────────────────────────────────── */
const fadeUp  = keyframes`from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}`;
const fadeIn  = keyframes`from{opacity:0}to{opacity:1}`;
const spin    = keyframes`to{transform:rotate(360deg)}`;
const popIn   = keyframes`0%{transform:scale(0.94);opacity:0}100%{transform:scale(1);opacity:1}`;
const slideR  = keyframes`from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:translateX(0)}`;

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

const TopRight = styled.div`display: flex; align-items: center; gap: 12px;`;

const TopAvatar = styled.div`
  width: 34px; height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, #8b5cf6, #3b82f6);
  color: #fff;
  font-weight: 800;
  font-size: 12px;
  display: flex; align-items: center; justify-content: center;
`;

const TopName = styled.span`
  font-size: 13px; font-weight: 600; color: #94a3b8;
  @media (max-width: 560px) { display: none; }
`;

const LogoutBtn = styled.button`
  display: flex; align-items: center; gap: 6px;
  padding: 7px 14px;
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 8px;
  background: rgba(255,255,255,0.05);
  color: #94a3b8;
  font-size: 12px; font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  &:hover { background: rgba(239,68,68,0.15); border-color: rgba(239,68,68,0.3); color: #f87171; }
`;

const MainLayout = styled.div`display: flex; flex: 1;`;

const ProHamburgerBtn = styled.button`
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

const ProDrawerOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 300;
  background: rgba(15,23,42,.55);
  backdrop-filter: blur(3px);
  animation: ${fadeIn} .2s ease;
`;

const ProDrawerPanel = styled.div`
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 280px;
  background: #fff;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  box-shadow: 4px 0 24px rgba(0,0,0,.18);
  animation: ${slideR} .22s ease;
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
`;

const ProDrawerTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px 14px;
  border-bottom: 1px solid #f1f5f9;
  flex-shrink: 0;
`;

const ProDrawerLogo = styled.div`
  font-weight: 900; font-size: 18px; color: #0f172a; letter-spacing: -0.4px;
  span { color: #14b8a6; }
`;

const ProDrawerClose = styled.button`
  width: 32px; height: 32px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #64748b;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  &:hover { background: #fee2e2; border-color: #fca5a5; color: #ef4444; }
`;

/* ─────────────────────────────────────────────
   SIDEBAR
───────────────────────────────────────────── */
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
  &::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
`;

const SideProfile = styled.div`
  padding: 24px 20px;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  background: linear-gradient(160deg, #f8fafc 0%, #fff 100%);
`;

const SideAvatar = styled.div`
  width: 62px; height: 62px;
  border-radius: 50%;
  background: linear-gradient(135deg, #8b5cf6, #3b82f6);
  color: #fff;
  font-weight: 900;
  font-size: 20px;
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 12px;
  box-shadow: 0 4px 14px rgba(139,92,246,0.3);
`;

const SideName = styled.div`font-size: 13.5px; font-weight: 800; color: #0f172a; margin-bottom: 4px;`;

const SideBadge = styled.div`
  font-size: 11px; font-weight: 600;
  color: #7c3aed;
  background: #f5f3ff;
  border: 1px solid #ddd6fe;
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 8px;
`;

const SideJobTitle = styled.div`
  font-size: 11.5px; font-weight: 600; color: #64748b;
`;

const NavGroup = styled.div`padding: 12px 0 4px;`;

const NavGroupLabel = styled.div`
  font-size: 10px; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.8px;
  color: #cbd5e1;
  padding: 0 20px 6px;
`;

const NavBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 11px 20px;
  border: none;
  background: ${({ $active }) => $active ? '#f5f3ff' : 'transparent'};
  color: ${({ $active }) => $active ? '#7c3aed' : '#475569'};
  font-size: 13px;
  font-weight: ${({ $active }) => $active ? '700' : '600'};
  text-align: left;
  cursor: pointer;
  border-left: 3px solid ${({ $active }) => $active ? '#8b5cf6' : 'transparent'};
  transition: all 0.12s;
  position: relative;
  &:hover { background: #f8fafc; color: #0f172a; }
`;

const NavBadge = styled.div`
  margin-left: auto;
  background: ${({ $urgent }) => $urgent ? '#ef4444' : '#e2e8f0'};
  color: ${({ $urgent }) => $urgent ? '#fff' : '#64748b'};
  font-size: 10px;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 999px;
  min-width: 20px;
  text-align: center;
`;

/* ─────────────────────────────────────────────
   CONTENT
───────────────────────────────────────────── */
const ContentArea = styled.div`flex: 1; min-width: 0;`;

const ContentScroll = styled.div`
  padding: 32px 40px;
  max-width: 900px;
  width: 100%;
  margin: 0 auto;
  animation: ${fadeUp} 0.3s ease;
  @media (max-width: 768px) { padding: 16px; }
`;

const PageHeader = styled.div`
  margin-bottom: 24px;
`;

const PageTitle = styled.h1`
  margin: 0 0 4px;
  font-size: 22px;
  font-weight: 900;
  color: #0f172a;
`;

const PageSub = styled.p`
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
`;

/* ─────────────────────────────────────────────
   CARDS — DEMANDES
───────────────────────────────────────────── */
const RequestCard = styled.div`
  background: #fff;
  border-radius: 18px;
  border: 1px solid #e2e8f0;
  padding: 20px 22px;
  margin-bottom: 14px;
  display: flex;
  gap: 16px;
  align-items: flex-start;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  animation: ${slideR} 0.25s ease;
  transition: box-shadow 0.15s;
  &:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.07); }
`;

const RequestAvatar = styled.div`
  width: 46px; height: 46px;
  border-radius: 50%;
  background: linear-gradient(135deg, #14b8a6, #3b82f6);
  color: #fff;
  font-weight: 900;
  font-size: 15px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
`;

const RequestBody = styled.div`flex: 1; min-width: 0;`;

const RequestName = styled.div`
  font-size: 14.5px; font-weight: 800; color: #0f172a; margin-bottom: 4px;
`;

const RequestMeta = styled.div`
  display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 10px;
`;

const RequestMetaItem = styled.div`
  display: flex; align-items: center; gap: 5px;
  font-size: 12px; font-weight: 600; color: #64748b;
`;

const RequestSymptoms = styled.div`
  font-size: 13px; font-weight: 600; color: #334155;
  background: #f8fafc;
  border: 1px solid #f1f5f9;
  border-radius: 10px;
  padding: 10px 12px;
  line-height: 1.5;
  margin-bottom: 14px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const RequestActions = styled.div`display: flex; gap: 8px;`;

const AcceptBtn = styled.button`
  display: flex; align-items: center; gap: 6px;
  padding: 9px 18px;
  background: linear-gradient(135deg, #10b981, #059669);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 13px; font-weight: 800;
  cursor: pointer;
  transition: transform 0.15s, filter 0.15s;
  &:hover { transform: translateY(-1px); filter: brightness(1.08); }
  &:disabled { opacity: 0.6; cursor: not-allowed; transform: none; filter: none; }
`;

const RefuseBtn = styled.button`
  display: flex; align-items: center; gap: 6px;
  padding: 9px 18px;
  background: #fff;
  color: #ef4444;
  border: 1.5px solid #fca5a5;
  border-radius: 10px;
  font-size: 13px; font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
  &:hover { background: #fef2f2; }
  &:disabled { opacity: 0.6; cursor: not-allowed; }
`;

/* ─────────────────────────────────────────────
   CARDS — CONSULTATIONS ACCEPTÉES
───────────────────────────────────────────── */
const ConsultCard = styled.div`
  background: #fff;
  border-radius: 18px;
  border: 1px solid #e2e8f0;
  padding: 18px 22px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  animation: ${slideR} 0.25s ease;
  transition: box-shadow 0.15s, transform 0.15s;
  &:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.08); transform: translateY(-1px); }
`;

const ConsultAvatar = styled.div`
  width: 46px; height: 46px;
  border-radius: 50%;
  background: linear-gradient(135deg, #14b8a6, #3b82f6);
  color: #fff;
  font-weight: 900;
  font-size: 15px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
`;

const ConsultInfo = styled.div`flex: 1; min-width: 0;`;

const ConsultName = styled.div`font-size: 14.5px; font-weight: 800; color: #0f172a;`;

const ConsultSymptoms = styled.div`
  font-size: 12.5px; font-weight: 600; color: #64748b;
  margin-top: 3px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
`;

const ConsultDate = styled.div`
  font-size: 11.5px; font-weight: 600; color: #94a3b8;
  margin-top: 2px;
`;

const ConsultChevron = styled.div`
  color: #94a3b8;
  flex-shrink: 0;
`;

/* ─────────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────────── */
const EmptyWrap = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #94a3b8;
  animation: ${fadeUp} 0.3s ease;
`;

const EmptyTitle = styled.div`font-size: 15px; font-weight: 700; color: #334155; margin-top: 12px;`;
const EmptyText  = styled.div`font-size: 13px; font-weight: 600; margin-top: 6px;`;

const Spinner = styled.div`
  width: ${({ $size }) => $size || 16}px;
  height: ${({ $size }) => $size || 16}px;
  border: 2.5px solid ${({ $light }) => $light ? 'rgba(255,255,255,0.3)' : '#e2e8f0'};
  border-top-color: ${({ $light }) => $light ? '#fff' : '#8b5cf6'};
  border-radius: 50%;
  animation: ${spin} 0.6s linear infinite;
  flex-shrink: 0;
`;

/* ─────────────────────────────────────────────
   DOSSIER VIEW (overlay panel)
───────────────────────────────────────────── */
const DossierOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15,23,42,0.55);
  backdrop-filter: blur(4px);
  z-index: 200;
  display: flex;
  align-items: stretch;
  justify-content: flex-end;
  animation: ${fadeIn} 0.2s ease;
`;

const DossierPanel = styled.div`
  width: 100%;
  max-width: 780px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: ${popIn} 0.25s ease;
`;

const DossierTopBar = styled.div`
  background: #0f172a;
  padding: 0 24px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
`;

const DossierTitle = styled.div`
  font-size: 15px; font-weight: 800; color: #fff;
  display: flex; align-items: center; gap: 10px;
`;

const DossierTopActions = styled.div`display: flex; align-items: center; gap: 10px;`;

const ConstituerBtn = styled.button`
  display: flex; align-items: center; gap: 8px;
  padding: 9px 18px;
  background: linear-gradient(135deg, #8b5cf6, #3b82f6);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 13px; font-weight: 800;
  cursor: pointer;
  transition: transform 0.15s, filter 0.15s;
  &:hover { transform: translateY(-1px); filter: brightness(1.1); }
`;

const CallBtn = styled.button`
  display: flex; align-items: center; gap: 7px;
  padding: 9px 16px;
  background: linear-gradient(135deg, #059669, #10b981);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 13px; font-weight: 800;
  cursor: pointer;
  transition: transform 0.15s, filter 0.15s;
  &:hover { transform: translateY(-1px); filter: brightness(1.1); }
  &:disabled { opacity: .5; cursor: not-allowed; transform: none; }
`;

const CloseBtn = styled.button`
  width: 34px; height: 34px;
  border: 1px solid rgba(255,255,255,0.15);
  border-radius: 8px;
  background: rgba(255,255,255,0.06);
  color: #94a3b8;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  &:hover { background: rgba(239,68,68,0.2); border-color: rgba(239,68,68,0.3); color: #f87171; }
`;

const DossierScroll = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
`;

const DossierPatientHero = styled.div`
  background: linear-gradient(135deg, #0f172a, #1e3a5f);
  border-radius: 18px;
  padding: 24px 28px;
  color: #fff;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 20px;
`;

const HeroAvatar = styled.div`
  width: 56px; height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #14b8a6, #3b82f6);
  color: #fff;
  font-weight: 900; font-size: 18px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4px 16px rgba(20,184,166,0.3);
`;

const HeroInfo = styled.div`flex: 1;`;
const HeroName = styled.div`font-size: 18px; font-weight: 900; margin-bottom: 4px;`;
const HeroMeta = styled.div`font-size: 12.5px; font-weight: 600; color: rgba(226,232,240,0.8); display: flex; gap: 14px; flex-wrap: wrap;`;

const DossierSection = styled.div`
  background: #fff;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  margin-bottom: 14px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.03);
`;

const DossierSectionHeader = styled.div`
  padding: 14px 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid #f8fafc;
`;

const DossierSectionIcon = styled.div`
  width: 34px; height: 34px;
  border-radius: 10px;
  background: ${({ $color }) => `${$color}15`};
  color: ${({ $color }) => $color};
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
`;

const DossierSectionTitle = styled.div`font-size: 14px; font-weight: 800; color: #0f172a;`;

const DossierSectionBody = styled.div`padding: 16px 18px;`;

const FieldRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
  @media (max-width: 560px) { grid-template-columns: 1fr; }
`;

const FieldFull = styled.div`margin-bottom: 12px;`;

const FieldLabel = styled.div`
  font-size: 10px; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.6px;
  color: #94a3b8;
  margin-bottom: 4px;
`;

const FieldValue = styled.div`
  font-size: 13.5px; font-weight: 700; color: #1e293b;
  background: #f8fafc;
  border: 1px solid #f1f5f9;
  border-radius: 8px;
  padding: 9px 12px;
  line-height: 1.5;
  word-break: break-word;
`;

const FieldValueEmpty = styled.div`
  font-size: 13px; font-weight: 600; color: #cbd5e1;
  font-style: italic;
  padding: 9px 12px;
`;

const TagList = styled.div`display: flex; flex-wrap: wrap; gap: 8px;`;

const Tag = styled.div`
  display: flex; align-items: center; gap: 6px;
  padding: 7px 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: #334155;
`;

const FileLink = styled.a`
  display: flex; align-items: center; gap: 8px;
  padding: 10px 14px;
  background: #f0fdfa;
  border: 1px solid #99f6e4;
  border-radius: 10px;
  font-size: 13px; font-weight: 700; color: #0f766e;
  text-decoration: none;
  transition: all 0.15s;
  &:hover { background: #ccfbf1; border-color: #14b8a6; }
`;

/* ─────────────────────────────────────────────
   CONSTITUER DOSSIER MODAL
───────────────────────────────────────────── */
const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15,23,42,0.7);
  backdrop-filter: blur(5px);
  z-index: 300;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  animation: ${fadeIn} 0.18s ease;
`;

const ModalCard = styled.div`
  background: #fff;
  border-radius: 22px;
  width: 100%;
  max-width: 560px;
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 24px 64px rgba(0,0,0,0.22);
  animation: ${popIn} 0.2s ease;
`;

const ModalHeader = styled.div`
  padding: 22px 24px 18px;
  border-bottom: 1px solid #f1f5f9;
  display: flex; align-items: center; justify-content: space-between;
`;

const ModalTitle = styled.div`font-size: 16px; font-weight: 900; color: #0f172a;`;
const ModalSub = styled.div`font-size: 12px; font-weight: 600; color: #64748b; margin-top: 2px;`;

const ModalCloseBtn = styled.button`
  width: 32px; height: 32px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
  color: #64748b;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  &:hover { background: #fee2e2; border-color: #fca5a5; color: #ef4444; }
`;

const ModalBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 16px 24px;
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
`;

const ModalFooter = styled.div`
  padding: 16px 24px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const PdfNameInput = styled.input`
  width: 100%;
  padding: 10px 14px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px; color: #0f172a;
  background: #fafafa;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.15s;
  &:focus { border-color: #8b5cf6; box-shadow: 0 0 0 3px rgba(139,92,246,0.1); background: #fff; }
`;

const DownloadBtn = styled.button`
  display: flex; align-items: center; justify-content: center; gap: 8px;
  padding: 12px;
  background: ${({ disabled }) => disabled ? '#f1f5f9' : 'linear-gradient(135deg, #8b5cf6, #3b82f6)'};
  color: ${({ disabled }) => disabled ? '#94a3b8' : '#fff'};
  border: none;
  border-radius: 12px;
  font-size: 14px; font-weight: 800;
  cursor: ${({ disabled }) => disabled ? 'not-allowed' : 'pointer'};
  transition: transform 0.15s, filter 0.15s;
  &:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.08); }
`;

const SelectableItem = styled.label`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1.5px solid ${({ $checked }) => $checked ? '#8b5cf6' : '#e2e8f0'};
  border-radius: 12px;
  background: ${({ $checked }) => $checked ? '#f5f3ff' : '#fff'};
  cursor: pointer;
  margin-bottom: 8px;
  transition: all 0.15s;
  &:hover { border-color: #8b5cf6; background: #faf5ff; }
`;

const SelectableCheck = styled.div`
  width: 20px; height: 20px;
  border-radius: 6px;
  border: 2px solid ${({ $checked }) => $checked ? '#8b5cf6' : '#cbd5e1'};
  background: ${({ $checked }) => $checked ? '#8b5cf6' : '#fff'};
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  transition: all 0.15s;
`;

const SelectableIcon = styled.div`
  width: 32px; height: 32px;
  border-radius: 9px;
  background: ${({ $color }) => `${$color}15`};
  color: ${({ $color }) => $color};
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
`;

const SelectableText = styled.div`flex: 1;`;
const SelectableName = styled.div`font-size: 13px; font-weight: 700; color: #0f172a;`;
const SelectableSub  = styled.div`font-size: 11.5px; font-weight: 600; color: #64748b; margin-top: 1px;`;

const SelectAllBtn = styled.button`
  font-size: 12px; font-weight: 700; color: #8b5cf6;
  background: none; border: none; cursor: pointer;
  padding: 4px 0;
  &:hover { text-decoration: underline; }
`;

/* ─── Panel tabs ─── */
const PanelTabs = styled.div`display:flex;border-bottom:1px solid #1e293b;background:#0f172a;`;
const PanelTab = styled.button`
  flex:1;padding:12px 6px;background:none;border:none;
  font-size:13px;font-weight:700;cursor:pointer;
  color:${p=>p.$active?"#14b8a6":"#64748b"};
  border-bottom:2.5px solid ${p=>p.$active?"#14b8a6":"transparent"};
  display:flex;align-items:center;justify-content:center;gap:6px;
  transition:color .15s,border-color .15s;
  &:hover{color:${p=>p.$active?"#14b8a6":"#94a3b8"};}
`;

/* ─── Saved PDFs list ─── */
const PdfListWrap = styled.div`padding:20px;display:flex;flex-direction:column;gap:10px;`;
const PdfItem = styled.div`
  background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:12px;
  padding:12px 14px;display:flex;align-items:center;gap:12px;
`;
const PdfItemName = styled.div`flex:1;font-size:13px;font-weight:700;color:#1e293b;min-width:0;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;`;
const PdfItemDate = styled.div`font-size:11px;font-weight:600;color:#94a3b8;margin-top:2px;`;
const PdfActions = styled.div`display:flex;gap:6px;flex-shrink:0;`;
const PdfBtn = styled.a`
  width:32px;height:32px;border-radius:8px;background:#eff6ff;border:1.5px solid #bfdbfe;
  display:flex;align-items:center;justify-content:center;color:#3b82f6;cursor:pointer;
  text-decoration:none;flex-shrink:0;
  &:hover{background:#dbeafe;}
`;
const PdfDelBtn = styled.button`
  width:32px;height:32px;border-radius:8px;background:#fff;border:1.5px solid #fca5a5;
  display:flex;align-items:center;justify-content:center;color:#ef4444;cursor:pointer;flex-shrink:0;
  &:hover{background:#fef2f2;}
  &:disabled{opacity:.4;cursor:default;}
`;

/* ─── Chat UI ─── */
const ChatWrap = styled.div`display:flex;flex-direction:column;flex:1;overflow:hidden;background:#fff;`;
const ChatMsgs = styled.div`flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:6px;`;
const ChatBubble = styled.div`
  max-width:72%;padding:10px 14px;
  border-radius:${p=>p.$mine?"16px 16px 4px 16px":"16px 16px 16px 4px"};
  background:${p=>p.$mine?"linear-gradient(135deg,#7c3aed,#8b5cf6)":"#f1f5f9"};
  color:${p=>p.$mine?"#fff":"#1e293b"};font-size:13.5px;font-weight:600;
  align-self:${p=>p.$mine?"flex-end":"flex-start"};word-break:break-word;
`;
const ChatTime = styled.div`
  font-size:10px;font-weight:600;color:#94a3b8;
  align-self:${p=>p.$mine?"flex-end":"flex-start"};margin-top:-2px;
`;
const ChatFooter = styled.div`padding:12px 16px;border-top:1px solid #e2e8f0;display:flex;gap:8px;`;
const ChatInputEl = styled.input`
  flex:1;padding:10px 14px;border:1.5px solid #e2e8f0;border-radius:12px;
  font-size:13.5px;font-weight:600;color:#1e293b;outline:none;
  &:focus{border-color:#8b5cf6;}
`;
const ChatSendBtn = styled.button`
  width:40px;height:40px;border-radius:12px;
  background:linear-gradient(135deg,#7c3aed,#8b5cf6);
  border:none;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;
  flex-shrink:0;
  &:disabled{opacity:.4;cursor:default;}
  &:hover:not(:disabled){filter:brightness(1.1);}
`;

/* ─────────────────────────────────────────────
   ORDONNANCE UI
───────────────────────────────────────────── */
const OrdWrap = styled.div`padding:20px;display:flex;flex-direction:column;gap:14px;`;

const NewOrdBtn = styled.button`
  display:flex;align-items:center;gap:8px;padding:11px 18px;
  background:linear-gradient(135deg,#0f766e,#14b8a6);color:#fff;
  border:none;border-radius:12px;font-size:13px;font-weight:800;cursor:pointer;
  align-self:flex-start;
  transition:transform .15s,filter .15s;
  &:hover{filter:brightness(1.08);transform:translateY(-1px);}
`;

const OrdFormCard = styled.div`
  background:#fff;border:1.5px solid #e2e8f0;border-radius:16px;padding:20px;
`;

const OrdFormTitle = styled.div`font-size:14px;font-weight:800;color:#0f172a;margin-bottom:16px;`;

const MedRowWrap = styled.div`
  display:grid;
  grid-template-columns:1.4fr 1fr 1fr 1.2fr auto;
  gap:8px;align-items:center;margin-bottom:8px;
  @media(max-width:640px){grid-template-columns:1fr 1fr;}
`;

const OrdInput = styled.input`
  padding:9px 12px;border:1.5px solid #e2e8f0;border-radius:10px;
  font-size:13px;color:#0f172a;outline:none;width:100%;box-sizing:border-box;
  &:focus{border-color:#14b8a6;box-shadow:0 0 0 2px rgba(20,184,166,.1);}
  &::placeholder{color:#cbd5e1;}
`;

const OrdTextarea = styled.textarea`
  padding:9px 12px;border:1.5px solid #e2e8f0;border-radius:10px;
  font-size:13px;color:#0f172a;outline:none;width:100%;box-sizing:border-box;
  resize:none;min-height:80px;font-family:inherit;
  &:focus{border-color:#14b8a6;box-shadow:0 0 0 2px rgba(20,184,166,.1);}
  &::placeholder{color:#cbd5e1;}
`;

const OrdSubmitBtn = styled.button`
  display:flex;align-items:center;gap:8px;padding:11px 20px;
  background:linear-gradient(135deg,#0f766e,#14b8a6);color:#fff;
  border:none;border-radius:12px;font-size:13.5px;font-weight:800;cursor:pointer;
  transition:filter .15s;margin-top:12px;
  &:hover:not(:disabled){filter:brightness(1.08);}
  &:disabled{opacity:.5;cursor:not-allowed;}
`;

const RemoveMedBtn = styled.button`
  width:32px;height:32px;border-radius:8px;border:1.5px solid #fca5a5;
  background:#fff;color:#ef4444;display:flex;align-items:center;justify-content:center;
  cursor:pointer;flex-shrink:0;
  &:hover{background:#fef2f2;}
`;

const AddMedBtn = styled.button`
  display:flex;align-items:center;gap:6px;padding:8px 14px;
  background:#f0fdfa;border:1.5px solid #99f6e4;color:#0f766e;
  border-radius:10px;font-size:12.5px;font-weight:700;cursor:pointer;
  &:hover{background:#ccfbf1;}
`;

const OrdCard = styled.div`
  background:#fff;border:1.5px solid #e2e8f0;border-radius:16px;overflow:hidden;
  box-shadow:0 2px 8px rgba(0,0,0,.05);
`;

const OrdCardTop = styled.div`
  background:linear-gradient(135deg,#0f172a,#1e3a5f);
  padding:16px 20px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;
`;

const OrdCardInfo = styled.div`flex:1;`;
const OrdCardTitle = styled.div`font-size:11px;font-weight:700;color:rgba(148,163,184,.9);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px;`;
const OrdCardName = styled.div`font-size:16px;font-weight:900;color:#fff;margin-bottom:2px;`;
const OrdCardSub = styled.div`font-size:12px;font-weight:600;color:rgba(226,232,240,.7);`;

const OrdQrWrap = styled.div`
  background:rgba(255,255,255,.07);border-radius:12px;padding:8px;
  display:flex;flex-direction:column;align-items:center;gap:4px;flex-shrink:0;
`;
const OrdQrLabel = styled.div`font-size:9px;font-weight:700;color:rgba(148,163,184,.8);text-transform:uppercase;letter-spacing:.4px;text-align:center;`;

const OrdCardBody = styled.div`padding:16px 20px;`;
const OrdProfRow = styled.div`
  display:flex;gap:16px;flex-wrap:wrap;margin-bottom:14px;padding-bottom:12px;
  border-bottom:1px solid #f1f5f9;
`;
const OrdProfItem = styled.div`font-size:12px;font-weight:600;color:#475569;`;
const OrdProfLabel = styled.span`font-weight:700;color:#94a3b8;margin-right:4px;font-size:11px;text-transform:uppercase;`;

const OrdMedTable = styled.div`display:flex;flex-direction:column;gap:6px;margin-bottom:12px;`;
const OrdMedRow = styled.div`
  display:flex;align-items:center;gap:10px;flex-wrap:wrap;
  padding:10px 12px;background:#f8fafc;border-radius:10px;border:1px solid #f1f5f9;
`;
const OrdMedName = styled.div`font-size:13.5px;font-weight:800;color:#1e293b;flex:1;min-width:120px;`;
const OrdMedDetail = styled.div`font-size:11.5px;font-weight:600;color:#64748b;margin-top:1px;`;
const OrdMedPill = styled.div`
  padding:3px 10px;border-radius:999px;background:#eff6ff;border:1px solid #bfdbfe;
  font-size:11px;font-weight:700;color:#1d4ed8;white-space:nowrap;flex-shrink:0;
`;

const OrdNotes = styled.div`
  font-size:12.5px;font-weight:600;color:#475569;background:#fafafa;
  border:1px solid #f1f5f9;border-radius:10px;padding:10px 12px;margin-bottom:12px;
  line-height:1.5;
`;

const OrdCardFoot = styled.div`
  padding:12px 20px;border-top:1px solid #f1f5f9;
  display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;
`;

const OrdDateBadge = styled.div`font-size:11.5px;font-weight:600;color:#64748b;display:flex;align-items:center;gap:5px;`;

const OrdDispensedBadge = styled.div`
  padding:4px 12px;border-radius:999px;
  background:${p=>p.$dispensed?"#dcfce7":"#fef9c3"};
  color:${p=>p.$dispensed?"#166534":"#854d0e"};
  border:1px solid ${p=>p.$dispensed?"#bbf7d0":"#fde68a"};
  font-size:11px;font-weight:700;
`;

const OrdDelBtn = styled.button`
  width:32px;height:32px;border-radius:8px;border:1.5px solid #fca5a5;
  background:#fff;color:#ef4444;display:flex;align-items:center;justify-content:center;cursor:pointer;
  &:hover{background:#fef2f2;}
  &:disabled{opacity:.4;cursor:default;}
`;

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const initials = (name) =>
  name ? name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase() : "?";

const formatDate = (iso) => {
  if (!iso) return null;
  try { return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }); }
  catch { return iso; }
};

const formatCoords = (lat, lng) => {
  if (!lat && !lng) return null;
  return `${Number(lat).toFixed(4)}°N, ${Number(lng).toFixed(4)}°E`;
};

/* ─────────────────────────────────────────────
   PDF SECTIONS CONFIG
───────────────────────────────────────────── */
const PDF_SECTIONS = [
  { id: "identity",    icon: User,          color: "#3b82f6", label: "Identité",                  sub: "Nom, date de naissance, adresse, téléphone" },
  { id: "emergency",   icon: Activity,      color: "#ef4444", label: "Contacts d'urgence",         sub: "Personnes à contacter en cas d'urgence" },
  { id: "history",     icon: ClipboardList, color: "#8b5cf6", label: "Antécédents médicaux",       sub: "Maladies, hospitalisations, chirurgies" },
  { id: "treatments",  icon: Pill,          color: "#ec4899", label: "Traitements en cours",       sub: "Médicaments et compléments" },
  { id: "allergies",   icon: AlertTriangle, color: "#f59e0b", label: "Allergies",                  sub: "Médicaments, alimentaires, réactions" },
  { id: "medicalFiles",icon: FileText,      color: "#10b981", label: "Résultats médicaux",         sub: "Fichiers médicaux uploadés" },
  { id: "vaccination", icon: Syringe,       color: "#06b6d4", label: "Carnet de vaccination",      sub: "Vaccins et dates" },
  { id: "symptoms",    icon: Stethoscope,   color: "#ef4444", label: "Motif de consultation",      sub: "Symptômes actuels" },
  { id: "insurance",   icon: Folder,        color: "#6366f1", label: "Documents administratifs",  sub: "Assurance, lettres, consentement" },
];

/* ─────────────────────────────────────────────
   PDF GENERATOR
───────────────────────────────────────────── */
async function generateDossierPDF(profile, patientName, selectedSections, fileName) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const margin = 18;
  let y = 0;

  const addPage = () => { doc.addPage(); y = 20; };

  const checkPage = (needed = 20) => {
    if (y + needed > 275) addPage();
  };

  const hexToRGB = (hex) => {
    const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
    return [r,g,b];
  };

  // Fetch a URL and return a base64 data URL — hard 8 s timeout so slow storage never blocks
  const fetchAsDataURL = async (url) => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      let res;
      try {
        res = await fetch(url, { signal: controller.signal });
      } finally {
        clearTimeout(timer);
      }
      if (!res.ok) return null;
      const blob = await res.blob();
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror   = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    } catch { return null; }
  };

  // Detect image type from data URL prefix
  const imgFormat = (dataUrl) => {
    if (dataUrl.startsWith("data:image/png"))  return "PNG";
    if (dataUrl.startsWith("data:image/webp")) return "WEBP";
    return "JPEG";
  };

  // Draw a document field: embed image if possible, otherwise styled clickable note
  const drawDocField = async (label, url) => {
    if (!url) return;
    checkPage(14);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(label.toUpperCase(), margin, y);
    y += 5;

    const isImage = /\.(png|jpg|jpeg|webp|gif)(\?|$)/i.test(url);
    if (isImage) {
      const dataUrl = await fetchAsDataURL(url);
      if (dataUrl) {
        const fmt = imgFormat(dataUrl);
        // Fit image to page width, max height 90mm
        const maxW = W - margin * 2;
        const maxH = 90;
        checkPage(maxH + 8);
        // Get natural dimensions via Image to preserve aspect ratio
        const imgEl = new Image();
        await new Promise((resolve) => { imgEl.onload = resolve; imgEl.onerror = resolve; imgEl.src = dataUrl; });
        let drawW = maxW;
        let drawH = imgEl.naturalHeight > 0
          ? Math.min(maxH, (imgEl.naturalHeight / imgEl.naturalWidth) * drawW)
          : maxH;
        doc.addImage(dataUrl, fmt, margin, y, drawW, drawH);
        y += drawH + 6;
        return;
      }
    }
    // Fallback: show a clean label + short URL note
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(99, 102, 241);
    doc.textWithLink("→ Ouvrir le document (lien)", margin + 2, y, { url });
    y += 8;
  };

  // ── Cover page ──
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, W, 297, "F");

  doc.setFillColor(20, 184, 166);
  doc.circle(W - 20, 20, 60, "F");
  doc.setFillColor(59, 130, 246);
  doc.circle(20, 270, 50, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(36);
  doc.setTextColor(255, 255, 255);
  doc.text("SERO", margin, 55);

  doc.setFontSize(11);
  doc.setTextColor(148, 163, 184);
  doc.text("Plateforme Médicale Connectée", margin, 64);

  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text("Dossier Patient", margin, 110);

  doc.setFontSize(28);
  doc.setTextColor(20, 184, 166);
  doc.text(patientName || "—", margin, 124);

  doc.setFontSize(11);
  doc.setTextColor(148, 163, 184);
  doc.text(`Généré le ${new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}`, margin, 137);

  doc.setFontSize(10);
  doc.text(`Document : ${fileName}`, margin, 147);

  // ── Content pages ──
  doc.addPage();
  y = 20;

  const drawSectionTitle = (label, color) => {
    checkPage(18);
    const [r,g,b] = hexToRGB(color);
    doc.setFillColor(r, g, b);
    doc.roundedRect(margin, y, 5, 5, 1.5, 1.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(label, margin + 8, y + 4);
    y += 12;
    doc.setDrawColor(225, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, y, W - margin, y);
    y += 6;
  };

  const drawField = (label, value) => {
    if (!value) return;
    checkPage(14);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(label.toUpperCase(), margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(30, 41, 59);
    const lines = doc.splitTextToSize(String(value), W - margin * 2 - 4);
    lines.forEach((line) => { checkPage(8); doc.text(line, margin + 2, y); y += 6; });
    y += 2;
  };

  const p = profile || {};

  if (selectedSections.includes("identity")) {
    drawSectionTitle("Identité du patient", "#3b82f6");
    drawField("Nom complet",      p.fullName);
    drawField("Date de naissance", p.dateOfBirth ? formatDate(p.dateOfBirth) : null);
    drawField("Adresse",          p.address);
    drawField("Téléphone",        p.phone);
    drawField("Taille",           p.heightCm ? `${p.heightCm} cm` : null);
    drawField("Poids",            p.weightKg ? `${p.weightKg} kg` : null);
    y += 4;
  }

  if (selectedSections.includes("emergency") && (p.emergencyContacts ?? []).length > 0) {
    drawSectionTitle("Contacts d'urgence", "#ef4444");
    p.emergencyContacts.forEach((c, i) => {
      drawField(`Contact ${i+1} — Nom`,           c.name);
      drawField(`Contact ${i+1} — Lien`,          c.relationship);
      drawField(`Contact ${i+1} — Téléphone`,     c.phone);
    });
    y += 4;
  }

  if (selectedSections.includes("history")) {
    const hasHistory = p.pastIllnesses || p.previousHospitalizations || p.surgeries || p.familyIllnesses;
    if (hasHistory) {
      drawSectionTitle("Antécédents médicaux", "#8b5cf6");
      drawField("Maladies passées",             p.pastIllnesses);
      drawField("Hospitalisations précédentes", p.previousHospitalizations);
      drawField("Opérations chirurgicales",     p.surgeries);
      drawField("Maladies familiales",          p.familyIllnesses);
      y += 4;
    }
  }

  if (selectedSections.includes("treatments")) {
    const hasTreat = (p.currentMedications ?? []).length > 0 || p.supplements;
    if (hasTreat) {
      drawSectionTitle("Traitements en cours", "#ec4899");
      (p.currentMedications ?? []).forEach((m, i) => {
        drawField(`Médicament ${i+1}`, `${m.name || "—"} · ${m.dosage || "—"} · ${m.frequency || "—"}`);
      });
      drawField("Compléments", p.supplements);
      y += 4;
    }
  }

  if (selectedSections.includes("allergies")) {
    const hasAllergy = p.drugAllergies || p.foodAllergies || p.knownReactions;
    if (hasAllergy) {
      drawSectionTitle("Allergies", "#f59e0b");
      drawField("Allergies médicamenteuses", p.drugAllergies);
      drawField("Allergies alimentaires",   p.foodAllergies);
      drawField("Réactions connues",        p.knownReactions);
      y += 4;
    }
  }

  if (selectedSections.includes("medicalFiles") && (p.medicalFiles ?? []).length > 0) {
    drawSectionTitle("Résultats médicaux", "#10b981");
    for (const f of p.medicalFiles) {
      await drawDocField(f.label || "Document", f.url);
    }
    y += 4;
  }

  if (selectedSections.includes("vaccination") && (p.vaccinations ?? []).length > 0) {
    drawSectionTitle("Carnet de vaccination", "#06b6d4");
    p.vaccinations.forEach((v) => {
      drawField(v.name || "Vaccin", v.date ? formatDate(v.date) : "—");
    });
    y += 4;
  }

  if (selectedSections.includes("symptoms")) {
    const hasSymp = p.currentSymptoms || p.symptomsSince || p.symptomsSeverity;
    if (hasSymp) {
      drawSectionTitle("Motif de consultation", "#ef4444");
      drawField("Symptômes actuels",   p.currentSymptoms);
      drawField("Depuis quand",        p.symptomsSince);
      drawField("Intensité",           p.symptomsSeverity);
      y += 4;
    }
  }

  if (selectedSections.includes("insurance")) {
    const hasDoc = p.insuranceInfo || p.identityDocumentUrl || p.referralLetterUrl || p.consentDocumentUrl;
    if (hasDoc) {
      drawSectionTitle("Documents administratifs", "#6366f1");
      drawField("Assurance / Mutuelle", p.insuranceInfo);
      await drawDocField("Pièce d'identité",     p.identityDocumentUrl);
      await drawDocField("Lettre d'orientation", p.referralLetterUrl);
      await drawDocField("Consentement",         p.consentDocumentUrl);
      y += 4;
    }
  }

  // Footer on each page
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    if (i === 1) continue; // skip cover
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`SERO — Dossier de ${patientName}`, margin, 290);
    doc.text(`Page ${i - 1} / ${totalPages - 1}`, W - margin, 290, { align: "right" });
  }

  // Trigger browser download
  doc.save(`${fileName || "dossier-patient"}.pdf`);

  // Return blob for server upload
  return doc.output("blob");
}

/* ─────────────────────────────────────────────
   COMPOSANT PRINCIPAL
───────────────────────────────────────────── */
export default function ProfessionalDashboard() {
  const navigate = useNavigate();
  const [auth]  = useState(() => getStoredAuth());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tab, setTab]   = useState("requests"); // "requests" | "consultations"

  const [requests,      setRequests]      = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loadingReq,    setLoadingReq]    = useState(true);
  const [loadingCons,   setLoadingCons]   = useState(true);
  const [acting,        setActing]        = useState(null); // requestId in progress

  // Dossier panel
  const [openConsult,   setOpenConsult]   = useState(null); // { consultation, profile }
  const [loadingDossier,setLoadingDossier]= useState(false);

  // PDF modal
  const [pdfModal,      setPdfModal]      = useState(false);
  const [pdfName,       setPdfName]       = useState("");
  const [pdfSelected,   setPdfSelected]   = useState(PDF_SECTIONS.map((s) => s.id));
  const [pdfGenerated,  setPdfGenerated]  = useState(false);

  // Saved PDFs list
  const [savedPdfs,     setSavedPdfs]     = useState([]);
  const [deletingPdfId, setDeletingPdfId] = useState(null);

  // Panel tabs
  const [chatTab,       setChatTab]       = useState("dossier"); // "dossier" | "pdfs" | "ordonnance" | "chat"

  // Chat
  const [chatMessages,  setChatMessages]  = useState([]);
  const [chatInput,     setChatInput]     = useState("");
  const [chatSending,   setChatSending]   = useState(false);
  const chatBottomRef                     = React.useRef(null);
  const chatPollRef                       = React.useRef(null);

  // Prescriptions
  const [prescriptions,          setPrescriptions]          = useState([]);
  const [loadingPrescriptions,   setLoadingPrescriptions]   = useState(false);
  const [prescriptionForm,       setPrescriptionForm]       = useState(false);
  const [prescriptionMeds,       setPrescriptionMeds]       = useState([{ name: "", dosage: "", duration: "", instructions: "" }]);
  const [prescriptionNotes,      setPrescriptionNotes]      = useState("");
  const [creatingPrescription,   setCreatingPrescription]   = useState(false);
  const [deletingPrescriptionId, setDeletingPrescriptionId] = useState(null);
  const [prescriptionQrCodes,    setPrescriptionQrCodes]    = useState({});

  /* ── Load data ── */
  useEffect(() => {
    apiRequest("/professionals/consultation-requests", { auth: true })
      .then((r) => setRequests(r.data ?? []))
      .catch(() => {})
      .finally(() => setLoadingReq(false));
  }, []);

  useEffect(() => {
    apiRequest("/professionals/consultations", { auth: true })
      .then((r) => setConsultations(r.data ?? []))
      .catch(() => {})
      .finally(() => setLoadingCons(false));
  }, []);

  /* ── Accept / Refuse ── */
  const handleAccept = useCallback(async (req) => {
    setActing(req.id);
    try {
      await apiRequest(`/professionals/consultation-requests/${req.id}/accept`, { method: "PATCH", auth: true });
      setRequests((prev) => prev.filter((r) => r.id !== req.id));
      setConsultations((prev) => [
        { ...req, status: "accepted", acceptedAt: new Date().toISOString(), patientProfile: null },
        ...prev,
      ]);
      setTab("consultations");
    } catch (e) { alert(e.message); }
    finally { setActing(null); }
  }, []);

  const handleRefuse = useCallback(async (id) => {
    setActing(id);
    try {
      await apiRequest(`/professionals/consultation-requests/${id}/refuse`, { method: "PATCH", auth: true });
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (e) { alert(e.message); }
    finally { setActing(null); }
  }, []);

  /* ── Load prescriptions ── */
  const loadPrescriptions = useCallback(async (consultId) => {
    setLoadingPrescriptions(true);
    try {
      const res = await apiRequest(`/professionals/consultations/${consultId}/prescriptions`, { auth: true });
      const presc = res.data ?? [];
      setPrescriptions(presc);
      const qrMap = {};
      for (const p of presc) {
        const url = `${window.location.origin}/pharmacie/verifier/${p.id}?token=${p.verifyToken}`;
        try { qrMap[p.id] = await QRCode.toDataURL(url, { width: 180, margin: 1 }); } catch { /* skip */ }
      }
      setPrescriptionQrCodes(qrMap);
    } catch { /* silent */ }
    finally { setLoadingPrescriptions(false); }
  }, []);

  /* ── Open consultation dossier ── */
  const handleOpenConsult = useCallback(async (consult) => {
    setLoadingDossier(true);
    setOpenConsult({ consultation: consult, profile: null });
    setChatTab("dossier");
    setChatMessages([]);
    setSavedPdfs([]);
    setPrescriptions([]);
    setPrescriptionQrCodes({});
    setPrescriptionForm(false);
    if (chatPollRef.current) { clearInterval(chatPollRef.current); chatPollRef.current = null; }
    try {
      const [dossierRes, pdfRes] = await Promise.all([
        apiRequest(`/professionals/consultations/${consult.id}/patient-dossier`, { auth: true }),
        apiRequest(`/professionals/consultations/${consult.id}/pdfs`, { auth: true }),
      ]);
      setOpenConsult({ consultation: consult, profile: dossierRes.data });
      setSavedPdfs(pdfRes.data ?? []);
    } catch { setOpenConsult({ consultation: consult, profile: null }); }
    finally { setLoadingDossier(false); }
    loadPrescriptions(consult.id);
  }, [loadPrescriptions]);

  const handleCloseConsult = useCallback(() => {
    setOpenConsult(null);
    setChatMessages([]);
    setChatTab("dossier");
    setPrescriptions([]);
    setPrescriptionQrCodes({});
    setPrescriptionForm(false);
    if (chatPollRef.current) { clearInterval(chatPollRef.current); chatPollRef.current = null; }
  }, []);

  /* ── PDF modal ── */
  const openPdfModal = () => {
    if (!openConsult?.consultation) return;
    const name = openConsult.consultation.patientName || "Patient";
    setPdfName(`Dossier - ${name} - ${new Date().toLocaleDateString("fr-FR")}`);
    setPdfSelected(PDF_SECTIONS.map((s) => s.id));
    setPdfGenerated(false);
    setPdfUploadErr(false);
    setPdfModal(true);
  };

  const toggleSection = (id) => {
    setPdfSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [pdfUploading,  setPdfUploading]  = useState(false);
  const [pdfUploadErr,  setPdfUploadErr]  = useState(false);

  const handleGeneratePDF = async () => {
    if (!openConsult || pdfGenerating) return;
    setPdfGenerating(true);
    let blob = null;
    const consultId = openConsult.consultation.id;
    const nameAtClick = pdfName; // capture before any re-render

    // ── Phase 1: generate + download (fast, releases button) ──────────────
    try {
      blob = await generateDossierPDF(
        openConsult.profile,
        openConsult.consultation.patientName,
        pdfSelected,
        nameAtClick,
      );
      setPdfGenerated(true);
    } catch (err) {
      console.error("[PDF gen]", err);
    } finally {
      setPdfGenerating(false); // button resets HERE, regardless of upload
    }

    if (!blob) return;

    // ── Phase 2: save to server in background ─────────────────────────────
    setPdfUploading(true);
    setPdfUploadErr(false);
    try {
      const formData = new FormData();
      formData.append("pdfFile", blob, `${nameAtClick}.pdf`);
      formData.append("fileName", nameAtClick);
      const res = await apiRequest(`/professionals/consultations/${consultId}/pdfs`, {
        method: "POST",
        rawBody: formData,
        auth: true,
      });
      setSavedPdfs((prev) => [res.data, ...prev]);
      setPdfModal(false);        // close modal
      setChatTab("pdfs");        // jump to PDFs tab so user sees it right away
    } catch {
      setPdfUploadErr(true);
    } finally {
      setPdfUploading(false);
    }
  };

  /* ── PDF delete ── */
  const handleDeletePdf = useCallback(async (pdfId) => {
    setDeletingPdfId(pdfId);
    try {
      await apiRequest(`/professionals/consultations/pdfs/${pdfId}`, { method: "DELETE", auth: true });
      setSavedPdfs((prev) => prev.filter((p) => p.id !== pdfId));
    } catch { /* silent */ }
    finally { setDeletingPdfId(null); }
  }, []);

  /* ── Chat ── */
  const openChatTab = useCallback(async () => {
    setChatTab("chat");
    if (!openConsult?.consultation?.id) return;
    try {
      const res = await apiRequest(`/professionals/consultations/${openConsult.consultation.id}/messages`, { auth: true });
      setChatMessages(res.data ?? []);
    } catch { /* silent */ }
  }, [openConsult]);

  // Poll while chat tab is open
  useEffect(() => {
    if (chatTab !== "chat" || !openConsult?.consultation?.id) return;
    chatPollRef.current = setInterval(async () => {
      try {
        const res = await apiRequest(`/professionals/consultations/${openConsult.consultation.id}/messages`, { auth: true });
        setChatMessages(res.data ?? []);
      } catch { /* silent */ }
    }, 4000);
    return () => { if (chatPollRef.current) clearInterval(chatPollRef.current); };
  }, [chatTab, openConsult]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleSendMessage = async () => {
    if (!chatInput.trim() || chatSending || !openConsult?.consultation?.id) return;
    const text = chatInput.trim();
    setChatInput("");
    setChatSending(true);
    try {
      const res = await apiRequest(`/professionals/consultations/${openConsult.consultation.id}/messages`, {
        method: "POST",
        body: { content: text },
        auth: true,
      });
      setChatMessages((prev) => [...prev, res.data]);
    } catch { setChatInput(text); }
    finally { setChatSending(false); }
  };

  /* ── Create prescription ── */
  const handleCreatePrescription = async () => {
    if (!openConsult || creatingPrescription) return;
    const validMeds = prescriptionMeds.filter((m) => m.name.trim());
    if (validMeds.length === 0) { alert("Ajoutez au moins un médicament."); return; }
    setCreatingPrescription(true);
    const c = openConsult.consultation;
    const p = openConsult.profile;
    try {
      const res = await apiRequest(`/professionals/consultations/${c.id}/prescriptions`, {
        method: "POST",
        auth: true,
        body: {
          patientId:               c.patientId,
          patientName:             p?.fullName || c.patientName || "",
          patientDob:              p?.dateOfBirth || undefined,
          professionalName:        auth?.professionalProfile?.officialFullName || auth?.profile?.fullName || userName,
          professionalSpecialty:   auth?.professionalProfile?.jobTitle || jobTitle,
          professionalOrderNumber: auth?.professionalProfile?.medicalOrderNumber || "",
          professionalWorkplace:   auth?.professionalProfile?.hospitalName || auth?.professionalProfile?.workplaceAddress || "",
          medications:             validMeds,
          notes:                   prescriptionNotes.trim() || undefined,
        },
      });
      const newPresc = res.data;
      let qrDataUrl = "";
      const qrUrl = `${window.location.origin}/pharmacie/verifier/${newPresc.id}?token=${newPresc.verifyToken}`;
      try { qrDataUrl = await QRCode.toDataURL(qrUrl, { width: 180, margin: 1 }); } catch { /* skip */ }
      setPrescriptions((prev) => [newPresc, ...prev]);
      setPrescriptionQrCodes((prev) => ({ ...prev, [newPresc.id]: qrDataUrl }));
      setPrescriptionForm(false);
      setPrescriptionMeds([{ name: "", dosage: "", duration: "", instructions: "" }]);
      setPrescriptionNotes("");
    } catch (e) { alert(e.message); }
    finally { setCreatingPrescription(false); }
  };

  const handleDeletePrescription = async (id) => {
    setDeletingPrescriptionId(id);
    try {
      await apiRequest(`/professionals/consultations/prescriptions/${id}`, { method: "DELETE", auth: true });
      setPrescriptions((prev) => prev.filter((pr) => pr.id !== id));
      setPrescriptionQrCodes((prev) => { const n = { ...prev }; delete n[id]; return n; });
    } catch { /* silent */ }
    finally { setDeletingPrescriptionId(null); }
  };

  const myId     = auth?.user?.id;
  const userName = auth?.profile?.fullName || auth?.user?.email || "Professionnel";
  const jobTitle = auth?.professionalProfile?.jobTitle || "Professionnel de santé";
  const pendingCount = requests.length;

  /* ── WebRTC ── */
  const webrtc = useWebRTC({ userId: myId, userName });

  const handleStartCall = () => {
    if (!openConsult) return;
    const c = openConsult.consultation;
    webrtc.initiateCall(c.id, c.patientId, c.patientName || "Patient");
  };

  /* ────────── RENDERS ────────── */

  const renderRequests = () => {
    if (loadingReq) return (
      <EmptyWrap><Spinner $size={32}/></EmptyWrap>
    );
    if (requests.length === 0) return (
      <EmptyWrap>
        <ClipboardList size={42} style={{opacity:0.2, margin:"0 auto"}}/>
        <EmptyTitle>Aucune demande en attente</EmptyTitle>
        <EmptyText>Les nouvelles demandes de patients apparaîtront ici.</EmptyText>
      </EmptyWrap>
    );
    return requests.map((req) => (
      <RequestCard key={req.id}>
        <RequestAvatar>{initials(req.patientName)}</RequestAvatar>
        <RequestBody>
          <RequestName>{req.patientName}</RequestName>
          <RequestMeta>
            <RequestMetaItem>
              <Calendar size={12}/> {formatDate(req.createdAt) || "—"}
            </RequestMetaItem>
            {formatCoords(req.locationLat, req.locationLng) && (
              <RequestMetaItem>
                <MapPin size={12}/> {formatCoords(req.locationLat, req.locationLng)}
              </RequestMetaItem>
            )}
          </RequestMeta>
          <RequestSymptoms>{req.symptoms}</RequestSymptoms>
          <RequestActions>
            <AcceptBtn disabled={acting === req.id} onClick={() => handleAccept(req)}>
              {acting === req.id ? <Spinner $size={13} $light/> : <CheckCircle2 size={14}/>}
              Accepter
            </AcceptBtn>
            <RefuseBtn disabled={acting === req.id} onClick={() => handleRefuse(req.id)}>
              <X size={14}/> Refuser
            </RefuseBtn>
          </RequestActions>
        </RequestBody>
      </RequestCard>
    ));
  };

  const renderConsultations = () => {
    if (loadingCons) return (
      <EmptyWrap><Spinner $size={32}/></EmptyWrap>
    );
    if (consultations.length === 0) return (
      <EmptyWrap>
        <Stethoscope size={42} style={{opacity:0.2, margin:"0 auto"}}/>
        <EmptyTitle>Aucune consultation acceptée</EmptyTitle>
        <EmptyText>Acceptez des demandes pour les retrouver ici.</EmptyText>
      </EmptyWrap>
    );
    return consultations.map((c) => (
      <ConsultCard key={c.id} onClick={() => handleOpenConsult(c)}>
        <ConsultAvatar>{initials(c.patientName)}</ConsultAvatar>
        <ConsultInfo>
          <ConsultName>{c.patientName}</ConsultName>
          <ConsultSymptoms>{c.symptoms}</ConsultSymptoms>
          <ConsultDate>Accepté le {formatDate(c.acceptedAt) || "—"}</ConsultDate>
        </ConsultInfo>
        <ConsultChevron><ChevronRight size={18}/></ConsultChevron>
      </ConsultCard>
    ));
  };

  const renderField = (label, value) => (
    <div key={label}>
      <FieldLabel>{label}</FieldLabel>
      {value ? <FieldValue>{value}</FieldValue> : <FieldValueEmpty>Non renseigné</FieldValueEmpty>}
    </div>
  );

  const renderDossierContent = () => {
    if (loadingDossier) return (
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",padding:"60px 0"}}>
        <Spinner $size={36}/>
      </div>
    );
    const c = openConsult?.consultation;
    const p = openConsult?.profile;
    if (!p) return (
      <EmptyWrap>
        <FileText size={36} style={{opacity:0.2, margin:"0 auto"}}/>
        <EmptyTitle>Dossier non rempli</EmptyTitle>
        <EmptyText>Ce patient n'a pas encore complété son dossier médical.</EmptyText>
      </EmptyWrap>
    );

    return (
      <>
        <DossierPatientHero>
          <HeroAvatar>{initials(c?.patientName)}</HeroAvatar>
          <HeroInfo>
            <HeroName>{p.fullName || c?.patientName || "Patient"}</HeroName>
            <HeroMeta>
              {p.dateOfBirth && <span><Calendar size={12}/> {formatDate(p.dateOfBirth)}</span>}
              {p.phone       && <span><User size={12}/> {p.phone}</span>}
              {p.address     && <span><MapPin size={12}/> {p.address}</span>}
            </HeroMeta>
          </HeroInfo>
          <div style={{flexShrink:0,textAlign:"right"}}>
            <div style={{fontSize:11,fontWeight:700,color:"rgba(226,232,240,0.6)",textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:4}}>Motif</div>
            <div style={{fontSize:13,fontWeight:700,color:"rgba(226,232,240,0.9)",maxWidth:200,lineHeight:1.4}}>{c?.symptoms}</div>
          </div>
        </DossierPatientHero>

        {/* Identité */}
        <DossierSection>
          <DossierSectionHeader>
            <DossierSectionIcon $color="#3b82f6"><User size={16}/></DossierSectionIcon>
            <DossierSectionTitle>Identité</DossierSectionTitle>
          </DossierSectionHeader>
          <DossierSectionBody>
            <FieldRow>
              {renderField("Nom complet", p.fullName)}
              {renderField("Date de naissance", p.dateOfBirth ? formatDate(p.dateOfBirth) : null)}
            </FieldRow>
            <FieldRow>
              {renderField("Téléphone", p.phone)}
              {renderField("Adresse", p.address)}
            </FieldRow>
            <FieldRow>
              {renderField("Taille", p.heightCm ? `${p.heightCm} cm` : null)}
              {renderField("Poids",  p.weightKg ? `${p.weightKg} kg` : null)}
            </FieldRow>
            {(p.emergencyContacts ?? []).length > 0 && (
              <FieldFull>
                <FieldLabel>Contacts d'urgence</FieldLabel>
                <TagList>
                  {p.emergencyContacts.map((c, i) => (
                    <Tag key={i}><Activity size={12}/> {c.name} ({c.relationship}) — {c.phone}</Tag>
                  ))}
                </TagList>
              </FieldFull>
            )}
          </DossierSectionBody>
        </DossierSection>

        {/* Antécédents */}
        {(p.pastIllnesses || p.previousHospitalizations || p.surgeries || p.familyIllnesses) && (
          <DossierSection>
            <DossierSectionHeader>
              <DossierSectionIcon $color="#8b5cf6"><Activity size={16}/></DossierSectionIcon>
              <DossierSectionTitle>Antécédents médicaux</DossierSectionTitle>
            </DossierSectionHeader>
            <DossierSectionBody>
              {p.pastIllnesses           && <FieldFull>{renderField("Maladies passées", p.pastIllnesses)}</FieldFull>}
              {p.previousHospitalizations && <FieldFull>{renderField("Hospitalisations", p.previousHospitalizations)}</FieldFull>}
              {p.surgeries               && <FieldFull>{renderField("Chirurgies", p.surgeries)}</FieldFull>}
              {p.familyIllnesses         && <FieldFull>{renderField("Maladies familiales", p.familyIllnesses)}</FieldFull>}
            </DossierSectionBody>
          </DossierSection>
        )}

        {/* Traitements */}
        {((p.currentMedications ?? []).length > 0 || p.supplements) && (
          <DossierSection>
            <DossierSectionHeader>
              <DossierSectionIcon $color="#ec4899"><Pill size={16}/></DossierSectionIcon>
              <DossierSectionTitle>Traitements en cours</DossierSectionTitle>
            </DossierSectionHeader>
            <DossierSectionBody>
              {(p.currentMedications ?? []).length > 0 && (
                <FieldFull>
                  <FieldLabel>Médicaments</FieldLabel>
                  <TagList>
                    {p.currentMedications.map((m, i) => (
                      <Tag key={i}><Pill size={12}/> {m.name} — {m.dosage} — {m.frequency}</Tag>
                    ))}
                  </TagList>
                </FieldFull>
              )}
              {p.supplements && <FieldFull>{renderField("Compléments", p.supplements)}</FieldFull>}
            </DossierSectionBody>
          </DossierSection>
        )}

        {/* Allergies */}
        {(p.drugAllergies || p.foodAllergies || p.knownReactions) && (
          <DossierSection>
            <DossierSectionHeader>
              <DossierSectionIcon $color="#f59e0b"><AlertTriangle size={16}/></DossierSectionIcon>
              <DossierSectionTitle>Allergies</DossierSectionTitle>
            </DossierSectionHeader>
            <DossierSectionBody>
              <FieldRow>
                {renderField("Allergies médicamenteuses", p.drugAllergies)}
                {renderField("Allergies alimentaires", p.foodAllergies)}
              </FieldRow>
              {p.knownReactions && <FieldFull>{renderField("Réactions connues", p.knownReactions)}</FieldFull>}
            </DossierSectionBody>
          </DossierSection>
        )}

        {/* Résultats médicaux */}
        {(p.medicalFiles ?? []).length > 0 && (
          <DossierSection>
            <DossierSectionHeader>
              <DossierSectionIcon $color="#10b981"><FileText size={16}/></DossierSectionIcon>
              <DossierSectionTitle>Résultats médicaux</DossierSectionTitle>
            </DossierSectionHeader>
            <DossierSectionBody>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {p.medicalFiles.map((f, i) => (
                  <FileLink key={i} href={f.url} target="_blank" rel="noreferrer">
                    <FileText size={14}/> {f.label || "Document"} <span style={{marginLeft:"auto",fontSize:11,opacity:0.6}}>Voir ↗</span>
                  </FileLink>
                ))}
              </div>
            </DossierSectionBody>
          </DossierSection>
        )}

        {/* Vaccination */}
        {(p.vaccinations ?? []).length > 0 && (
          <DossierSection>
            <DossierSectionHeader>
              <DossierSectionIcon $color="#06b6d4"><Syringe size={16}/></DossierSectionIcon>
              <DossierSectionTitle>Carnet de vaccination</DossierSectionTitle>
            </DossierSectionHeader>
            <DossierSectionBody>
              <TagList>
                {p.vaccinations.map((v, i) => (
                  <Tag key={i}><Syringe size={12}/> {v.name} — {v.date ? formatDate(v.date) : "—"}</Tag>
                ))}
              </TagList>
            </DossierSectionBody>
          </DossierSection>
        )}

        {/* Symptômes */}
        {(p.currentSymptoms || p.symptomsSince || p.symptomsSeverity) && (
          <DossierSection>
            <DossierSectionHeader>
              <DossierSectionIcon $color="#ef4444"><Stethoscope size={16}/></DossierSectionIcon>
              <DossierSectionTitle>Motif de consultation</DossierSectionTitle>
            </DossierSectionHeader>
            <DossierSectionBody>
              <FieldRow>
                {renderField("Symptômes", p.currentSymptoms)}
                {renderField("Depuis", p.symptomsSince)}
              </FieldRow>
              {p.symptomsSeverity && <FieldFull>{renderField("Intensité", p.symptomsSeverity)}</FieldFull>}
            </DossierSectionBody>
          </DossierSection>
        )}

        {/* Documents */}
        {(p.insuranceInfo || p.referralLetterUrl || p.consentDocumentUrl || p.identityDocumentUrl) && (
          <DossierSection>
            <DossierSectionHeader>
              <DossierSectionIcon $color="#6366f1"><Folder size={16}/></DossierSectionIcon>
              <DossierSectionTitle>Documents administratifs</DossierSectionTitle>
            </DossierSectionHeader>
            <DossierSectionBody>
              {p.insuranceInfo && <FieldFull>{renderField("Assurance / Mutuelle", p.insuranceInfo)}</FieldFull>}
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {p.identityDocumentUrl  && <FileLink href={p.identityDocumentUrl}  target="_blank" rel="noreferrer"><FileText size={14}/> Pièce d'identité <span style={{marginLeft:"auto",fontSize:11,opacity:0.6}}>Voir ↗</span></FileLink>}
                {p.referralLetterUrl    && <FileLink href={p.referralLetterUrl}    target="_blank" rel="noreferrer"><FileText size={14}/> Lettre d'orientation <span style={{marginLeft:"auto",fontSize:11,opacity:0.6}}>Voir ↗</span></FileLink>}
                {p.consentDocumentUrl   && <FileLink href={p.consentDocumentUrl}   target="_blank" rel="noreferrer"><FileText size={14}/> Consentement signé <span style={{marginLeft:"auto",fontSize:11,opacity:0.6}}>Voir ↗</span></FileLink>}
              </div>
            </DossierSectionBody>
          </DossierSection>
        )}
      </>
    );
  };

  const renderOrdonnanceTab = () => {
    if (loadingPrescriptions) return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 0" }}>
        <Spinner $size={32}/>
      </div>
    );

    const c = openConsult?.consultation;

    return (
      <OrdWrap>
        {!prescriptionForm && (
          <NewOrdBtn onClick={() => {
            setPrescriptionForm(true);
            setPrescriptionMeds([{ name: "", dosage: "", duration: "", instructions: "" }]);
            setPrescriptionNotes("");
          }}>
            <Plus size={15}/> Nouvelle ordonnance
          </NewOrdBtn>
        )}

        {prescriptionForm && (
          <OrdFormCard>
            <OrdFormTitle>Nouvelle ordonnance numérique</OrdFormTitle>

            <div style={{ marginBottom: 12 }}>
              <FieldLabel>Médicaments prescrits</FieldLabel>
              {prescriptionMeds.map((med, i) => (
                <MedRowWrap key={i}>
                  <OrdInput
                    placeholder="Nom du médicament *"
                    value={med.name}
                    onChange={(e) => setPrescriptionMeds((prev) => prev.map((m, j) => j === i ? { ...m, name: e.target.value } : m))}
                  />
                  <OrdInput
                    placeholder="Dosage (ex: 500mg)"
                    value={med.dosage}
                    onChange={(e) => setPrescriptionMeds((prev) => prev.map((m, j) => j === i ? { ...m, dosage: e.target.value } : m))}
                  />
                  <OrdInput
                    placeholder="Durée (ex: 7 jours)"
                    value={med.duration}
                    onChange={(e) => setPrescriptionMeds((prev) => prev.map((m, j) => j === i ? { ...m, duration: e.target.value } : m))}
                  />
                  <OrdInput
                    placeholder="Instructions (optionnel)"
                    value={med.instructions}
                    onChange={(e) => setPrescriptionMeds((prev) => prev.map((m, j) => j === i ? { ...m, instructions: e.target.value } : m))}
                  />
                  <RemoveMedBtn onClick={() => setPrescriptionMeds((prev) => prev.filter((_, j) => j !== i))}>
                    <X size={14}/>
                  </RemoveMedBtn>
                </MedRowWrap>
              ))}
              <AddMedBtn onClick={() => setPrescriptionMeds((prev) => [...prev, { name: "", dosage: "", duration: "", instructions: "" }])}>
                <Plus size={13}/> Ajouter un médicament
              </AddMedBtn>
            </div>

            <div style={{ marginBottom: 4 }}>
              <FieldLabel>Notes / Instructions générales</FieldLabel>
              <OrdTextarea
                placeholder="Recommandations, posologie générale, consignes particulières…"
                value={prescriptionNotes}
                onChange={(e) => setPrescriptionNotes(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <OrdSubmitBtn
                disabled={creatingPrescription || prescriptionMeds.every((m) => !m.name.trim())}
                onClick={handleCreatePrescription}
              >
                {creatingPrescription
                  ? <><Spinner $size={13} $light/> Émission…</>
                  : <><ScrollText size={15}/> Émettre l'ordonnance</>
                }
              </OrdSubmitBtn>
              <button
                onClick={() => setPrescriptionForm(false)}
                style={{ padding: "10px 16px", background: "none", border: "1.5px solid #e2e8f0", borderRadius: 10, fontSize: 13, fontWeight: 700, color: "#64748b", cursor: "pointer" }}
              >
                Annuler
              </button>
            </div>
          </OrdFormCard>
        )}

        {prescriptions.length === 0 && !prescriptionForm && (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "#94a3b8" }}>
            <ScrollText size={36} style={{ opacity: .3, display: "block", margin: "0 auto 12px" }}/>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#334155" }}>Aucune ordonnance émise</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Créez la première ordonnance numérique pour ce patient.</div>
          </div>
        )}

        {prescriptions.map((presc) => {
          const qrUrl = prescriptionQrCodes[presc.id];
          return (
            <OrdCard key={presc.id}>
              <OrdCardTop>
                <OrdCardInfo>
                  <OrdCardTitle>Ordonnance médicale — SERO</OrdCardTitle>
                  <OrdCardName>{presc.patientName || c?.patientName || "Patient"}</OrdCardName>
                  {presc.patientDob && <OrdCardSub>Né(e) le {formatDate(presc.patientDob)}</OrdCardSub>}
                </OrdCardInfo>
                {qrUrl && (
                  <OrdQrWrap>
                    <img src={qrUrl} alt="QR Code ordonnance" style={{ width: 88, height: 88, display: "block" }}/>
                    <OrdQrLabel>Vérifiable<br/>en pharmacie</OrdQrLabel>
                  </OrdQrWrap>
                )}
              </OrdCardTop>

              <OrdCardBody>
                <OrdProfRow>
                  <OrdProfItem><OrdProfLabel>Dr.</OrdProfLabel>{presc.professionalName}</OrdProfItem>
                  {presc.professionalSpecialty    && <OrdProfItem><OrdProfLabel>Spécialité</OrdProfLabel>{presc.professionalSpecialty}</OrdProfItem>}
                  {presc.professionalOrderNumber  && <OrdProfItem><OrdProfLabel>N° Ordre</OrdProfLabel>{presc.professionalOrderNumber}</OrdProfItem>}
                  {presc.professionalWorkplace    && <OrdProfItem><OrdProfLabel>Établissement</OrdProfLabel>{presc.professionalWorkplace}</OrdProfItem>}
                </OrdProfRow>

                <FieldLabel>Médicaments prescrits</FieldLabel>
                <OrdMedTable>
                  {(presc.medications ?? []).map((med, i) => (
                    <OrdMedRow key={i}>
                      <div style={{ flex: 1, minWidth: 120 }}>
                        <OrdMedName>{med.name}</OrdMedName>
                        {med.instructions && <OrdMedDetail>{med.instructions}</OrdMedDetail>}
                      </div>
                      {med.dosage   && <OrdMedPill>{med.dosage}</OrdMedPill>}
                      {med.duration && <OrdMedPill style={{ background: "#f0fdf4", borderColor: "#bbf7d0", color: "#166534" }}>{med.duration}</OrdMedPill>}
                    </OrdMedRow>
                  ))}
                </OrdMedTable>

                {presc.notes && (
                  <>
                    <FieldLabel>Notes</FieldLabel>
                    <OrdNotes>{presc.notes}</OrdNotes>
                  </>
                )}
              </OrdCardBody>

              <OrdCardFoot>
                <OrdDateBadge>
                  <Calendar size={12}/> {formatDate(presc.issuedAt) || formatDate(presc.createdAt)}
                </OrdDateBadge>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <OrdDispensedBadge $dispensed={presc.dispensed}>
                    {presc.dispensed ? "✓ Délivrée" : "En attente de délivrance"}
                  </OrdDispensedBadge>
                  <OrdDelBtn
                    disabled={deletingPrescriptionId === presc.id}
                    onClick={() => handleDeletePrescription(presc.id)}
                    title="Supprimer l'ordonnance"
                  >
                    {deletingPrescriptionId === presc.id ? <Spinner $size={12}/> : <Trash2 size={14}/>}
                  </OrdDelBtn>
                </div>
              </OrdCardFoot>
            </OrdCard>
          );
        })}
      </OrdWrap>
    );
  };

  const renderPdfModal = () => {
    if (!pdfModal) return null;
    return (
      <ModalOverlay onClick={() => setPdfModal(false)}>
        <ModalCard onClick={(e) => e.stopPropagation()}>
          <ModalHeader>
            <div>
              <ModalTitle>Constituer un dossier PDF</ModalTitle>
              <ModalSub>Sélectionnez les sections à inclure dans le document.</ModalSub>
            </div>
            <ModalCloseBtn onClick={() => setPdfModal(false)}><X size={14}/></ModalCloseBtn>
          </ModalHeader>

          <ModalBody>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
              <div style={{fontSize:12,fontWeight:700,color:"#475569"}}>{pdfSelected.length} / {PDF_SECTIONS.length} sections sélectionnées</div>
              <div style={{display:"flex",gap:12}}>
                <SelectAllBtn onClick={() => setPdfSelected(PDF_SECTIONS.map((s) => s.id))}>Tout sélectionner</SelectAllBtn>
                <SelectAllBtn onClick={() => setPdfSelected([])} style={{color:"#94a3b8"}}>Tout désélectionner</SelectAllBtn>
              </div>
            </div>

            {PDF_SECTIONS.map((section) => {
              const checked = pdfSelected.includes(section.id);
              return (
                <SelectableItem key={section.id} $checked={checked} onClick={() => toggleSection(section.id)}>
                  <SelectableCheck $checked={checked}>
                    {checked && <CheckCircle2 size={12} color="#fff"/>}
                  </SelectableCheck>
                  <SelectableIcon $color={section.color}><section.icon size={14}/></SelectableIcon>
                  <SelectableText>
                    <SelectableName>{section.label}</SelectableName>
                    <SelectableSub>{section.sub}</SelectableSub>
                  </SelectableText>
                </SelectableItem>
              );
            })}
          </ModalBody>

          <ModalFooter>
            <PdfNameInput
              value={pdfName}
              onChange={(e) => { setPdfName(e.target.value); setPdfGenerated(false); setPdfUploadErr(false); }}
              placeholder="Nom du fichier PDF…"
            />
            <DownloadBtn
              disabled={pdfSelected.length === 0 || !pdfName.trim() || pdfGenerating}
              onClick={handleGeneratePDF}
            >
              {pdfGenerating
                ? <><Spinner $size={15} $light/> Génération en cours…</>
                : <><Download size={15}/> {pdfGenerated ? "Re-télécharger le dossier" : "Générer et télécharger le PDF"}</>
              }
            </DownloadBtn>

            {/* Upload status — shown below button, separate from generation */}
            {pdfUploading && (
              <div style={{fontSize:12,fontWeight:600,color:"#8b5cf6",textAlign:"center",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                <Spinner $size={11}/> Sauvegarde dans l'onglet PDFs…
              </div>
            )}
            {!pdfUploading && pdfUploadErr && (
              <div style={{fontSize:12,fontWeight:600,color:"#ef4444",textAlign:"center",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                <AlertTriangle size={12}/> Sauvegarde échouée — le PDF est quand même téléchargé localement.
              </div>
            )}
            {!pdfUploading && !pdfUploadErr && pdfGenerated && (
              <div style={{fontSize:12,fontWeight:600,color:"#10b981",textAlign:"center",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                <CheckCircle2 size={13}/> PDF téléchargé et sauvegardé — retrouvez-le dans l'onglet PDFs.
              </div>
            )}
          </ModalFooter>
        </ModalCard>
      </ModalOverlay>
    );
  };

  /* ──────────── MAIN RENDER ──────────── */
  return (
    <>
      {/* ── WebRTC overlays ── */}
      <CallUI {...webrtc}/>

      {/* Dossier patient panel */}
      {openConsult && (
        <DossierOverlay onClick={handleCloseConsult}>
          <DossierPanel onClick={(e) => e.stopPropagation()}>
            <DossierTopBar>
              <DossierTitle>
                <BadgeCheck size={16} color="#14b8a6"/>
                {openConsult.consultation.patientName} — Dossier complet
              </DossierTitle>
              <DossierTopActions>
                <CallBtn
                  onClick={handleStartCall}
                  disabled={["ringing-out","connecting","active"].includes(webrtc.callState)}
                  title="Lancer un appel vidéo"
                >
                  <Phone size={14}/>
                  {webrtc.callState === "ringing-out" ? "Appel…" : "Appel vidéo"}
                </CallBtn>
                <ConstituerBtn onClick={openPdfModal}>
                  <Plus size={14}/> Constituer un dossier
                </ConstituerBtn>
                <CloseBtn onClick={handleCloseConsult}><X size={14}/></CloseBtn>
              </DossierTopActions>
            </DossierTopBar>

            {/* Tab navigation */}
            <PanelTabs>
              <PanelTab $active={chatTab === "dossier"} onClick={() => setChatTab("dossier")}>
                <FileText size={14}/> Dossier
              </PanelTab>
              <PanelTab $active={chatTab === "pdfs"} onClick={() => setChatTab("pdfs")}>
                <Folder size={14}/> PDFs {savedPdfs.length > 0 && `(${savedPdfs.length})`}
              </PanelTab>
              <PanelTab $active={chatTab === "ordonnance"} onClick={() => setChatTab("ordonnance")}>
                <ScrollText size={14}/> Ordonnances {prescriptions.length > 0 && `(${prescriptions.length})`}
              </PanelTab>
              <PanelTab $active={chatTab === "chat"} onClick={openChatTab}>
                <MessageSquare size={14}/> Chat
              </PanelTab>
            </PanelTabs>

            {chatTab === "dossier" && (
              <DossierScroll>
                {renderDossierContent()}
              </DossierScroll>
            )}

            {chatTab === "pdfs" && (
              <DossierScroll>
                {savedPdfs.length === 0 ? (
                  <div style={{textAlign:"center",padding:"50px 20px",color:"#94a3b8"}}>
                    <FileText size={36} style={{opacity:.3,marginBottom:12}}/>
                    <div style={{fontSize:14,fontWeight:700}}>Aucun PDF généré</div>
                    <div style={{fontSize:13,marginTop:4}}>Cliquez sur "Constituer un dossier" pour créer le premier PDF.</div>
                  </div>
                ) : (
                  <PdfListWrap>
                    <div style={{fontSize:13,fontWeight:700,color:"#475569",marginBottom:4}}>
                      {savedPdfs.length} dossier{savedPdfs.length > 1 ? "s" : ""} PDF sauvegardé{savedPdfs.length > 1 ? "s" : ""}
                    </div>
                    {savedPdfs.map((pdf) => (
                      <PdfItem key={pdf.id}>
                        <FileText size={20} color="#6366f1" style={{flexShrink:0}}/>
                        <div style={{flex:1,minWidth:0}}>
                          <PdfItemName>{pdf.fileName}</PdfItemName>
                          <PdfItemDate>{formatDate(pdf.createdAt)}</PdfItemDate>
                        </div>
                        <PdfActions>
                          <PdfBtn href={pdf.storageUrl} target="_blank" rel="noreferrer" title="Télécharger">
                            <Download size={14}/>
                          </PdfBtn>
                          <PdfDelBtn
                            disabled={deletingPdfId === pdf.id}
                            onClick={() => handleDeletePdf(pdf.id)}
                            title="Supprimer"
                          >
                            {deletingPdfId === pdf.id
                              ? <Spinner $size={12}/>
                              : <Trash2 size={14}/>
                            }
                          </PdfDelBtn>
                        </PdfActions>
                      </PdfItem>
                    ))}
                  </PdfListWrap>
                )}
              </DossierScroll>
            )}

            {chatTab === "ordonnance" && (
              <DossierScroll>
                {renderOrdonnanceTab()}
              </DossierScroll>
            )}

            {chatTab === "chat" && (
              <ChatWrap>
                <ChatMsgs>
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
                </ChatMsgs>
                <ChatFooter>
                  <ChatInputEl
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                    placeholder="Écrivez un message au patient…"
                    autoFocus
                  />
                  <ChatSendBtn disabled={!chatInput.trim() || chatSending} onClick={handleSendMessage}>
                    <Send size={16}/>
                  </ChatSendBtn>
                </ChatFooter>
              </ChatWrap>
            )}

          </DossierPanel>
        </DossierOverlay>
      )}

      {renderPdfModal()}

      <Shell>
        <TopBar>
          <Logo>
            <img src="https://zupimages.net/up/25/31/8it1.png" alt="SERO"/>
            SE<span>RO</span>
          </Logo>
          <TopRight>
            <ProHamburgerBtn onClick={() => setMobileMenuOpen(true)} aria-label="Menu">
              <Menu size={18}/>
            </ProHamburgerBtn>
            <TopAvatar>{initials(userName)}</TopAvatar>
            <TopName>{userName}</TopName>
            <LogoutBtn onClick={() => { clearAuth(); navigate("/connexion"); }}>
              <LogOut size={13}/> Déconnexion
            </LogoutBtn>
          </TopRight>
        </TopBar>

        {/* ── MOBILE DRAWER ── */}
        {mobileMenuOpen && (
          <ProDrawerOverlay onClick={() => setMobileMenuOpen(false)}>
            <ProDrawerPanel onClick={(e) => e.stopPropagation()}>
              <ProDrawerTop>
                <ProDrawerLogo>SE<span>RO</span></ProDrawerLogo>
                <ProDrawerClose onClick={() => setMobileMenuOpen(false)}><X size={14}/></ProDrawerClose>
              </ProDrawerTop>

              {/* Profile */}
              <SideProfile>
                <SideAvatar>{initials(userName)}</SideAvatar>
                <SideName>{userName}</SideName>
                <SideBadge>Professionnel SERO</SideBadge>
                <SideJobTitle>{jobTitle}</SideJobTitle>
              </SideProfile>

              {/* Navigation */}
              <NavGroup>
                <NavGroupLabel>Navigation</NavGroupLabel>
                <NavBtn $active={tab === "requests"} onClick={() => { setTab("requests"); setMobileMenuOpen(false); }}>
                  <ClipboardList size={15}/> Les demandes
                  {pendingCount > 0 && <NavBadge $urgent>{pendingCount}</NavBadge>}
                </NavBtn>
                <NavBtn $active={tab === "consultations"} onClick={() => { setTab("consultations"); setMobileMenuOpen(false); }}>
                  <Stethoscope size={15}/> Mes consultations
                  {consultations.length > 0 && <NavBadge>{consultations.length}</NavBadge>}
                </NavBtn>
              </NavGroup>
            </ProDrawerPanel>
          </ProDrawerOverlay>
        )}

        <MainLayout>
          {/* SIDEBAR */}
          <Sidebar>
            <SideProfile>
              <SideAvatar>{initials(userName)}</SideAvatar>
              <SideName>{userName}</SideName>
              <SideBadge>Professionnel SERO</SideBadge>
              <SideJobTitle>{jobTitle}</SideJobTitle>
            </SideProfile>

            <NavGroup>
              <NavGroupLabel>Navigation</NavGroupLabel>
              <NavBtn $active={tab === "requests"} onClick={() => setTab("requests")}>
                <ClipboardList size={15}/> Les demandes
                {pendingCount > 0 && <NavBadge $urgent>{pendingCount}</NavBadge>}
              </NavBtn>
              <NavBtn $active={tab === "consultations"} onClick={() => setTab("consultations")}>
                <Stethoscope size={15}/> Mes consultations
                {consultations.length > 0 && <NavBadge>{consultations.length}</NavBadge>}
              </NavBtn>
            </NavGroup>
          </Sidebar>

          {/* CONTENT */}
          <ContentArea>
            <ContentScroll>
              {tab === "requests" ? (
                <>
                  <PageHeader>
                    <PageTitle>Demandes de consultation</PageTitle>
                    <PageSub>
                      {loadingReq ? "Chargement…" : `${requests.length} demande${requests.length !== 1 ? "s" : ""} en attente`}
                    </PageSub>
                  </PageHeader>
                  {renderRequests()}
                </>
              ) : (
                <>
                  <PageHeader>
                    <PageTitle>Mes consultations</PageTitle>
                    <PageSub>
                      {loadingCons ? "Chargement…" : `${consultations.length} consultation${consultations.length !== 1 ? "s" : ""} acceptée${consultations.length !== 1 ? "s" : ""}`}
                    </PageSub>
                  </PageHeader>
                  {renderConsultations()}
                </>
              )}
            </ContentScroll>
          </ContentArea>
        </MainLayout>
      </Shell>
    </>
  );
}
