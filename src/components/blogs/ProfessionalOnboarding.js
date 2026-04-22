import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, ShieldCheck, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { apiRequest } from "../../utils/api";
import { clearAuth, getStoredAuth, saveAuth } from "../../utils/auth";

const steps = [
  { id: "identity", label: "Identite", title: "Identite officielle" },
  { id: "degrees", label: "Diplomes", title: "Diplomes medicaux" },
  { id: "license", label: "Autorisation", title: "Autorisation d'exercer" },
  { id: "workplace", label: "Exercice", title: "Lieu d'exercice" },
  { id: "contact", label: "Contact", title: "Contact professionnel" },
];

const initialFormData = {
  officialFullName: "",
  birthDate: "",
  birthPlace: "",
  medicalOrderNumber: "",
  hospitalName: "",
  workplaceAddress: "",
  departmentName: "",
  jobTitle: "",
  professionalPhone: "",
  professionalEmail: "",
  whatsappNumber: "",
};

const initialFiles = {
  identityDocument: null,
  professionalPhoto: null,
  medicalDegree: null,
  specialtyDegree: null,
  trainingCertificate: null,
  practiceLicense: null,
  professionalCard: null,
};

const requiredFieldsByStep = {
  0: ["officialFullName", "birthDate", "birthPlace"],
  1: [],
  2: [],
  3: ["hospitalName", "workplaceAddress", "departmentName", "jobTitle"],
  4: ["professionalPhone", "professionalEmail", "whatsappNumber"],
};

const requiredFilesByStep = {
  0: ["identityDocument", "professionalPhoto"],
  1: ["medicalDegree", "trainingCertificate"],
  2: ["practiceLicense", "professionalCard"],
  3: [],
  4: [],
};

const fileLabelMap = {
  identityDocument: "Carte d'identite ou passeport",
  professionalPhoto: "Photo professionnelle",
  medicalDegree: "Diplome de medecine",
  specialtyDegree: "Diplome specialise",
  trainingCertificate: "Attestation de formation",
  practiceLicense: "Licence ou autorisation",
  professionalCard: "Carte professionnelle",
};

const renderFileName = (file) => (file ? file.name : "Aucun fichier selectionne");

const Page = styled.div`
  min-height: 100vh;
  background:
    linear-gradient(135deg, rgba(6, 16, 38, 0.94), rgba(11, 58, 87, 0.86)),
    url("https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-1.2.1&auto=format&fit=crop&w=1500&q=80")
      center/cover no-repeat;
  padding: 32px 18px 48px;
  color: #fff;
`;

const Content = styled.div`
  max-width: 1180px;
  margin: 0 auto;
`;

const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const GlassButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 46px;
  padding: 0 18px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.16);
    transform: translateY(-1px);
  }
`;

const DangerButton = styled(GlassButton)`
  border-color: rgba(248, 113, 113, 0.35);
  background: rgba(239, 68, 68, 0.16);

  &:hover {
    background: rgba(239, 68, 68, 0.24);
  }
`;

const HeroGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(320px, 0.9fr);
  gap: 24px;

  @media (max-width: 980px) {
    grid-template-columns: 1fr;
  }
`;

const IntroCard = styled.section`
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 32px;
  padding: 32px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(18px);
  box-shadow: 0 28px 60px rgba(0, 0, 0, 0.28);
`;

const ProgressCard = styled.aside`
  border: 1px solid rgba(77, 208, 225, 0.28);
  border-radius: 32px;
  padding: 28px;
  background: rgba(15, 23, 42, 0.58);
  backdrop-filter: blur(18px);
  box-shadow: 0 28px 60px rgba(0, 0, 0, 0.28);
`;

const Eyebrow = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(77, 208, 225, 0.14);
  border: 1px solid rgba(77, 208, 225, 0.28);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
`;

const MainTitle = styled.h1`
  margin: 16px 0 0;
  font-size: clamp(2rem, 4vw, 3.2rem);
  line-height: 1.1;
  font-weight: 900;
`;

const Lead = styled.p`
  margin: 18px 0 0;
  max-width: 760px;
  color: rgba(226, 232, 240, 0.95);
  line-height: 1.8;
  font-size: 15px;
`;

const StepsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
  margin-top: 28px;

  @media (max-width: 980px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
`;

const StepButton = styled.button`
  padding: 16px;
  border-radius: 22px;
  border: 1px solid
    ${({ $active }) => ($active ? "rgba(77, 208, 225, 0.55)" : "rgba(255, 255, 255, 0.12)")};
  background: ${({ $active }) => ($active ? "rgba(77, 208, 225, 0.16)" : "rgba(255, 255, 255, 0.05)")};
  color: #fff;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;

  &:hover {
    transform: translateY(-1px);
    border-color: rgba(255, 255, 255, 0.3);
    background: rgba(255, 255, 255, 0.11);
  }
`;

const StepIndex = styled.div`
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: rgba(226, 232, 240, 0.82);
  font-weight: 800;
`;

const StepLabel = styled.div`
  margin-top: 10px;
  font-size: 15px;
  font-weight: 800;
`;

const ProgressValue = styled.div`
  margin-top: 10px;
  font-size: 40px;
  font-weight: 900;
  line-height: 1;
`;

const ProgressTrack = styled.div`
  margin-top: 14px;
  height: 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  overflow: hidden;
`;

const ProgressFill = styled.div`
  width: ${({ $width }) => $width}%;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #4dd0e1 0%, #14b8a6 100%);
  transition: width 0.3s ease;
`;

const SummaryList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 22px;
`;

const SummaryItem = styled.div`
  display: flex;
  gap: 12px;
  padding: 16px;
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.05);
`;

const SummaryTitle = styled.div`
  font-size: 14px;
  font-weight: 800;
  color: #fff;
`;

const SummaryText = styled.div`
  margin-top: 6px;
  color: rgba(209, 213, 219, 0.9);
  font-size: 13px;
  line-height: 1.6;
`;

const MainCard = styled.section`
  margin-top: 26px;
  border-radius: 32px;
  background: #fff;
  color: #111827;
  padding: 32px;
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.24);

  @media (max-width: 640px) {
    padding: 22px 18px;
  }
`;

const SectionTitle = styled.h2`
  margin: 0;
  font-size: 30px;
  line-height: 1.1;
  font-weight: 900;
`;

const SectionText = styled.p`
  margin: 12px 0 0;
  color: #4b5563;
  line-height: 1.8;
  font-size: 15px;
`;

const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  margin-top: 28px;

  @media (max-width: 780px) {
    grid-template-columns: 1fr;
  }
`;

const FullRow = styled.div`
  grid-column: 1 / -1;
`;

const Field = styled.div``;

const Label = styled.label`
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 800;
  color: #374151;
`;

const TextInput = styled.input`
  width: 100%;
  min-height: 52px;
  padding: 14px 16px;
  border: 1px solid #d1d5db;
  border-radius: 20px;
  background: #fff;
  color: #111827;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:focus {
    border-color: #14b8a6;
    box-shadow: 0 0 0 4px rgba(20, 184, 166, 0.12);
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  min-height: 120px;
  padding: 14px 16px;
  border: 1px solid #d1d5db;
  border-radius: 20px;
  background: #fff;
  color: #111827;
  font-size: 14px;
  outline: none;
  resize: vertical;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:focus {
    border-color: #14b8a6;
    box-shadow: 0 0 0 4px rgba(20, 184, 166, 0.12);
  }
`;

const FileTile = styled.label`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  min-height: 166px;
  padding: 18px;
  border: 1px dashed #9ca3af;
  border-radius: 26px;
  background: #f8fafc;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: #14b8a6;
    background: #f0fdfa;
    transform: translateY(-1px);
  }
`;

const FileHeader = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
`;

const FileTitle = styled.div`
  font-size: 14px;
  font-weight: 800;
  color: #111827;
`;

const FileHint = styled.div`
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.6;
  color: #6b7280;
`;

const FileName = styled.div`
  font-size: 12px;
  line-height: 1.6;
  font-weight: 800;
  color: #0f766e;
  word-break: break-word;
`;

const HiddenInput = styled.input`
  display: none;
`;

const Helper = styled.div`
  margin-top: 8px;
  color: #6b7280;
  font-size: 12px;
  line-height: 1.6;
`;

const MessageBox = styled.div`
  margin-top: 24px;
  padding: 14px 16px;
  border-radius: 18px;
  border: 1px solid ${({ $tone }) => ($tone === "error" ? "#fca5a5" : "#86efac")};
  background: ${({ $tone }) => ($tone === "error" ? "#fff1f2" : "#f0fdf4")};
  color: ${({ $tone }) => ($tone === "error" ? "#b91c1c" : "#166534")};
  font-size: 14px;
  font-weight: 700;
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const SecondaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid #d1d5db;
  background: #fff;
  color: #374151;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.2s ease;

  &:hover:enabled {
    background: #f3f4f6;
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

const PrimaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 50px;
  padding: 0 22px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #111827 0%, #1f2937 100%);
  color: #fff;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.2s ease, filter 0.2s ease;

  &:hover:enabled {
    transform: translateY(-1px);
    filter: brightness(1.05);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

function ProfessionalOnboarding() {
  const navigate = useNavigate();
  const [auth, setAuth] = useState(() => getStoredAuth());
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hydrating, setHydrating] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState(initialFormData);
  const [files, setFiles] = useState(initialFiles);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const response = await apiRequest("/auth/me", { auth: true });
        const existingAuth = getStoredAuth();
        const mergedData = {
          ...response.data,
          session: response.data.session ?? existingAuth?.session ?? null,
        };
        saveAuth(mergedData);
        setAuth(mergedData);

        if (response.data?.profile?.role !== "professional") {
          navigate("/dashboard", { replace: true });
          return;
        }

        if (response.data?.profile?.onboardingCompleted) {
          navigate("/dashboard", { replace: true });
          return;
        }

        setFormData((previous) => ({
          ...previous,
          officialFullName:
            response.data?.professionalProfile?.officialFullName ||
            response.data?.profile?.fullName ||
            previous.officialFullName,
          birthDate: response.data?.professionalProfile?.birthDate || previous.birthDate,
          birthPlace: response.data?.professionalProfile?.birthPlace || previous.birthPlace,
          medicalOrderNumber:
            response.data?.professionalProfile?.medicalOrderNumber || previous.medicalOrderNumber,
          hospitalName: response.data?.professionalProfile?.hospitalName || previous.hospitalName,
          workplaceAddress:
            response.data?.professionalProfile?.workplaceAddress || previous.workplaceAddress,
          departmentName:
            response.data?.professionalProfile?.departmentName || previous.departmentName,
          jobTitle: response.data?.professionalProfile?.jobTitle || previous.jobTitle,
          professionalPhone:
            response.data?.professionalProfile?.professionalPhone ||
            response.data?.profile?.phoneNumber ||
            previous.professionalPhone,
          professionalEmail:
            response.data?.professionalProfile?.professionalEmail ||
            response.data?.user?.email ||
            previous.professionalEmail,
          whatsappNumber:
            response.data?.professionalProfile?.whatsappNumber ||
            response.data?.profile?.phoneNumber ||
            previous.whatsappNumber,
        }));
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setHydrating(false);
      }
    };

    bootstrap();
  }, [navigate]);

  const progressPercentage = ((currentStep + 1) / steps.length) * 100;

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleFileChange = (fieldName, file) => {
    setFiles((previous) => ({
      ...previous,
      [fieldName]: file || null,
    }));
  };

  const fieldMinLengths = {
    officialFullName: 2,
    birthPlace: 2,
    hospitalName: 2,
    workplaceAddress: 5,
    departmentName: 2,
    jobTitle: 2,
    professionalPhone: 8,
    whatsappNumber: 8,
  };

  const isValidEmail = (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const validateStep = (stepIndex) => {
    for (const field of (requiredFieldsByStep[stepIndex] || [])) {
      const value = String(formData[field] || "").trim();

      if (!value) {
        setError("Complete les champs requis avant de continuer.");
        return false;
      }

      const min = fieldMinLengths[field];
      if (min && value.length < min) {
        setError(`Le champ "${field}" est trop court (minimum ${min} caracteres).`);
        return false;
      }

      if (field === "professionalEmail" && !isValidEmail(value)) {
        setError("L'email professionnel est invalide.");
        return false;
      }
    }

    const missingFile = (requiredFilesByStep[stepIndex] || []).find((field) => !files[field]);

    if (missingFile) {
      setError(`Ajoute le document requis: ${fileLabelMap[missingFile]}.`);
      return false;
    }

    setError("");
    return true;
  };

  const goNext = () => {
    if (!validateStep(currentStep)) {
      return;
    }

    setCurrentStep((previous) => Math.min(previous + 1, steps.length - 1));
  };

  const goBack = () => {
    setError("");
    setCurrentStep((previous) => Math.max(previous - 1, 0));
  };

  const handleStepClick = (index) => {
    if (index <= currentStep) {
      setCurrentStep(index);
      return;
    }

    if (validateStep(currentStep)) {
      setCurrentStep(index);
    }
  };

  const handleSubmit = async () => {
    const allStepsValid = steps.every((_, index) => validateStep(index));

    if (!allStepsValid) {
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const payload = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        payload.append(key, value);
      });

      Object.entries(files).forEach(([key, file]) => {
        if (file) {
          payload.append(key, file);
        }
      });

      const response = await apiRequest("/professionals/onboarding", {
        method: "POST",
        body: payload,
        auth: true,
      });

      const existingAuth = getStoredAuth();
      const mergedData = {
        ...response.data,
        session: response.data.session ?? existingAuth?.session ?? null,
      };
      saveAuth(mergedData);
      setAuth(mergedData);
      setSuccess(response.message);

      window.setTimeout(() => {
        navigate("/dashboard");
      }, 1200);
    } catch (requestError) {
      const details = requestError.details;
      let errorMessage = requestError.message;

      if (details?.fieldErrors && Object.keys(details.fieldErrors).length > 0) {
        const fieldMessages = Object.values(details.fieldErrors)
          .flat()
          .filter(Boolean)
          .join(" ");
        if (fieldMessages) errorMessage = fieldMessages;
      } else if (details?.formErrors?.length > 0) {
        errorMessage = details.formErrors.join(" ");
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearAuth();
    navigate("/connexion");
  };

  const renderIdentityStep = () => (
    <>
      <SectionTitle>Identite officielle</SectionTitle>
      <SectionText>
        On constitue ici le socle de verification du medecin. Cette etape permet de confirmer
        l'identite civile avant l'acces au tableau de bord.
      </SectionText>

      <FieldGrid>
        <Field>
          <Label>Nom complet officiel</Label>
          <TextInput
            name="officialFullName"
            value={formData.officialFullName}
            onChange={handleFieldChange}
            placeholder="Nom et prenoms conformes aux pieces"
          />
        </Field>

        <Field>
          <Label>Date de naissance</Label>
          <TextInput
            type="date"
            name="birthDate"
            value={formData.birthDate}
            onChange={handleFieldChange}
          />
        </Field>

        <FullRow>
          <Label>Lieu de naissance</Label>
          <TextInput
            name="birthPlace"
            value={formData.birthPlace}
            onChange={handleFieldChange}
            placeholder="Ville, region, pays"
          />
        </FullRow>

        <Field>
          <Label>Carte d'identite nationale ou passeport</Label>
          <FileTile>
            <FileHeader>
              <Upload size={20} />
              <div>
                <FileTitle>Document d'identite</FileTitle>
                <FileHint>Photo nette ou PDF clair, recto-verso si necessaire.</FileHint>
              </div>
            </FileHeader>
            <FileName>{renderFileName(files.identityDocument)}</FileName>
            <HiddenInput
              type="file"
              accept=".pdf,image/*"
              onChange={(event) => handleFileChange("identityDocument", event.target.files?.[0])}
            />
          </FileTile>
        </Field>

        <Field>
          <Label>Photo professionnelle</Label>
          <FileTile>
            <FileHeader>
              <Upload size={20} />
              <div>
                <FileTitle>Selfie ou photo officielle</FileTitle>
                <FileHint>Idealement sur fond propre et bien eclaire.</FileHint>
              </div>
            </FileHeader>
            <FileName>{renderFileName(files.professionalPhoto)}</FileName>
            <HiddenInput
              type="file"
              accept="image/*"
              onChange={(event) => handleFileChange("professionalPhoto", event.target.files?.[0])}
            />
          </FileTile>
        </Field>
      </FieldGrid>
    </>
  );

  const renderDegreesStep = () => (
    <>
      <SectionTitle>Diplomes medicaux</SectionTitle>
      <SectionText>
        Ajoute les preuves de formation principales. Le diplome specialise reste facultatif si tu
        n'en as pas.
      </SectionText>

      <FieldGrid>
        <Field>
          <Label>Diplome de medecine</Label>
          <FileTile>
            <FileHeader>
              <Upload size={20} />
              <div>
                <FileTitle>Doctorat en medecine</FileTitle>
                <FileHint>Photo ou scan bien lisible.</FileHint>
              </div>
            </FileHeader>
            <FileName>{renderFileName(files.medicalDegree)}</FileName>
            <HiddenInput
              type="file"
              accept=".pdf,image/*"
              onChange={(event) => handleFileChange("medicalDegree", event.target.files?.[0])}
            />
          </FileTile>
        </Field>

        <Field>
          <Label>Diplome specialise</Label>
          <FileTile>
            <FileHeader>
              <Upload size={20} />
              <div>
                <FileTitle>Specialite si applicable</FileTitle>
                <FileHint>Chirurgie, pediatrie, gynecologie, etc.</FileHint>
              </div>
            </FileHeader>
            <FileName>{renderFileName(files.specialtyDegree)}</FileName>
            <HiddenInput
              type="file"
              accept=".pdf,image/*"
              onChange={(event) => handleFileChange("specialtyDegree", event.target.files?.[0])}
            />
          </FileTile>
        </Field>

        <FullRow>
          <Label>Attestation de formation</Label>
          <FileTile>
            <FileHeader>
              <Upload size={20} />
              <div>
                <FileTitle>Attestation recente</FileTitle>
                <FileHint>Photo claire ou PDF unique.</FileHint>
              </div>
            </FileHeader>
            <FileName>{renderFileName(files.trainingCertificate)}</FileName>
            <HiddenInput
              type="file"
              accept=".pdf,image/*"
              onChange={(event) => handleFileChange("trainingCertificate", event.target.files?.[0])}
            />
          </FileTile>
        </FullRow>
      </FieldGrid>
    </>
  );

  const renderLicenseStep = () => (
    <>
      <SectionTitle>Autorisation d'exercer</SectionTitle>
      <SectionText>
        Cette partie est critique. C'est elle qui prouve l'autorisation legale d'exercer.
      </SectionText>

      <FieldGrid>
        <FullRow>
          <Label>Numero d'ordre des medecins</Label>
          <TextInput
            name="medicalOrderNumber"
            value={formData.medicalOrderNumber}
            onChange={handleFieldChange}
            placeholder="Si applicable dans votre pays"
          />
          <Helper>Tu peux laisser vide si ton pays n'utilise pas ce numero.</Helper>
        </FullRow>

        <Field>
          <Label>Licence ou autorisation du ministere</Label>
          <FileTile>
            <FileHeader>
              <Upload size={20} />
              <div>
                <FileTitle>Autorisation officielle</FileTitle>
                <FileHint>Piece obligatoire.</FileHint>
              </div>
            </FileHeader>
            <FileName>{renderFileName(files.practiceLicense)}</FileName>
            <HiddenInput
              type="file"
              accept=".pdf,image/*"
              onChange={(event) => handleFileChange("practiceLicense", event.target.files?.[0])}
            />
          </FileTile>
        </Field>

        <Field>
          <Label>Carte professionnelle de medecin</Label>
          <FileTile>
            <FileHeader>
              <Upload size={20} />
              <div>
                <FileTitle>Carte pro</FileTitle>
                <FileHint>Photo nette ou scan recto.</FileHint>
              </div>
            </FileHeader>
            <FileName>{renderFileName(files.professionalCard)}</FileName>
            <HiddenInput
              type="file"
              accept=".pdf,image/*"
              onChange={(event) => handleFileChange("professionalCard", event.target.files?.[0])}
            />
          </FileTile>
        </Field>
      </FieldGrid>
    </>
  );

  const renderWorkplaceStep = () => (
    <>
      <SectionTitle>Lieu d'exercice</SectionTitle>
      <SectionText>
        On enregistre ici ton environnement de travail actuel pour adapter la suite du produit.
      </SectionText>

      <FieldGrid>
        <Field>
          <Label>Nom de l'hopital ou clinique</Label>
          <TextInput
            name="hospitalName"
            value={formData.hospitalName}
            onChange={handleFieldChange}
            placeholder="Ex: CHU de Cotonou"
          />
        </Field>

        <Field>
          <Label>Service</Label>
          <TextInput
            name="departmentName"
            value={formData.departmentName}
            onChange={handleFieldChange}
            placeholder="Urgence, generaliste, pediatrie..."
          />
        </Field>

        <Field>
          <Label>Spécialité médicale</Label>
          <TextInput
            name="jobTitle"
            value={formData.jobTitle}
            onChange={handleFieldChange}
            placeholder="Ex : Ophtalmologue, Cardiologue, Pédiatre, Médecin généraliste…"
          />
        </Field>

        <FullRow>
          <Label>Adresse du lieu d'exercice</Label>
          <TextArea
            name="workplaceAddress"
            value={formData.workplaceAddress}
            onChange={handleFieldChange}
            placeholder="Adresse complete du lieu principal d'exercice"
          />
        </FullRow>
      </FieldGrid>
    </>
  );

  const renderContactStep = () => (
    <>
      <SectionTitle>Contact professionnel</SectionTitle>
      <SectionText>
        Derniere etape. Une fois ces informations confirmees, ton acces pro sera active et le
        dashboard deviendra accessible.
      </SectionText>

      <FieldGrid>
        <Field>
          <Label>Numero de telephone</Label>
          <TextInput
            name="professionalPhone"
            value={formData.professionalPhone}
            onChange={handleFieldChange}
            placeholder="Numero professionnel"
          />
        </Field>

        <Field>
          <Label>Email professionnel</Label>
          <TextInput
            name="professionalEmail"
            type="email"
            value={formData.professionalEmail}
            onChange={handleFieldChange}
            placeholder="nom@hopital.com"
          />
        </Field>

        <FullRow>
          <Label>WhatsApp</Label>
          <TextInput
            name="whatsappNumber"
            value={formData.whatsappNumber}
            onChange={handleFieldChange}
            placeholder="Numero WhatsApp"
          />
        </FullRow>
      </FieldGrid>
    </>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderIdentityStep();
      case 1:
        return renderDegreesStep();
      case 2:
        return renderLicenseStep();
      case 3:
        return renderWorkplaceStep();
      case 4:
        return renderContactStep();
      default:
        return null;
    }
  };

  if (hydrating) {
    return (
      <Page>
        <Content>
          <IntroCard>
            <MainTitle>Preparation de ton espace professionnel...</MainTitle>
            <Lead>On charge ton dossier pour reprendre exactement la ou tu t'es arrete.</Lead>
          </IntroCard>
        </Content>
      </Page>
    );
  }

  return (
    <Page>
      <Content>
        <TopBar>
          <GlassButton onClick={() => navigate("/connexion")}>
            <ArrowLeft size={18} />
            Retour
          </GlassButton>
          <DangerButton onClick={handleLogout}>Se deconnecter</DangerButton>
        </TopBar>

        <HeroGrid>
          <IntroCard>
            <Eyebrow>
              <ShieldCheck size={14} />
              Onboarding medecin
            </Eyebrow>

            <MainTitle>Finalise ton inscription professionnelle avant d'acceder au dashboard.</MainTitle>

            <Lead>
              On a decoupe le parcours en sections courtes, claires et actionnables. Tu vois ta
              progression en direct, tu peux revenir en arriere et chaque bloc correspond a une
              vraie etape de verification.
            </Lead>

            <StepsGrid>
              {steps.map((step, index) => (
                <StepButton
                  key={step.id}
                  type="button"
                  $active={index === currentStep}
                  onClick={() => handleStepClick(index)}
                >
                  <StepIndex>Etape {index + 1}</StepIndex>
                  <StepLabel>{step.label}</StepLabel>
                </StepButton>
              ))}
            </StepsGrid>
          </IntroCard>

          <ProgressCard>
            <StepIndex>Progression</StepIndex>
            <ProgressValue>{Math.round(progressPercentage)}%</ProgressValue>

            <ProgressTrack>
              <ProgressFill $width={progressPercentage} />
            </ProgressTrack>

            <SummaryList>
              <SummaryItem>
                <CheckCircle2 size={18} color="#4dd0e1" />
                <div>
                  <SummaryTitle>Compte professionnel detecte</SummaryTitle>
                  <SummaryText>Role actuel: {auth?.profile?.role || "professional"}</SummaryText>
                </div>
              </SummaryItem>

              <SummaryItem>
                <CheckCircle2 size={18} color="#4dd0e1" />
                <div>
                  <SummaryTitle>Section active</SummaryTitle>
                  <SummaryText>{steps[currentStep].title}</SummaryText>
                </div>
              </SummaryItem>

              <SummaryItem>
                <CheckCircle2 size={18} color="#4dd0e1" />
                <div>
                  <SummaryTitle>Acces dashboard</SummaryTitle>
                  <SummaryText>
                    Debloque automatiquement des que ce dossier est soumis avec succes.
                  </SummaryText>
                </div>
              </SummaryItem>
            </SummaryList>
          </ProgressCard>
        </HeroGrid>

        <MainCard>
          {renderCurrentStep()}

          {error ? <MessageBox $tone="error">{error}</MessageBox> : null}
          {success ? <MessageBox $tone="success">{success}</MessageBox> : null}

          <Footer>
            <SecondaryButton type="button" onClick={goBack} disabled={currentStep === 0 || loading}>
              <ChevronLeft size={18} />
              Precedent
            </SecondaryButton>

            {currentStep < steps.length - 1 ? (
              <PrimaryButton type="button" onClick={goNext} disabled={loading}>
                Continuer
                <ChevronRight size={18} />
              </PrimaryButton>
            ) : (
              <PrimaryButton type="button" onClick={handleSubmit} disabled={loading}>
                {loading ? "Envoi du dossier..." : "Terminer et acceder au dashboard"}
              </PrimaryButton>
            )}
          </Footer>
        </MainCard>
      </Content>
    </Page>
  );
}

export default ProfessionalOnboarding;
