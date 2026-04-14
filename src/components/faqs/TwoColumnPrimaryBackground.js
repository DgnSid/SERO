import React, { useState } from "react";
import { motion } from "framer-motion";
import tw from "twin.macro";
import styled, { css } from "styled-components/macro"; //eslint-disable-line
import { Container, ContentWithPaddingXl } from "components/misc/Layouts.js";
import { SectionHeading, Subheading as SubheadingBase } from "components/misc/Headings.js";
import { SectionDescription } from "components/misc/Typography.js";
import { ReactComponent as ChevronDownIcon } from "feather-icons/dist/icons/chevron-down.svg";

const PrimaryBackgroundContainer = tw(Container)`-mx-8 px-8 bg-primary-900 text-gray-100`;

const HeadingContainer = tw.div``;
const Subheading = tw(SubheadingBase)`text-center text-gray-100 mb-4`;
const Heading = tw(SectionHeading)``;
const Description = tw(SectionDescription)`mx-auto text-center text-gray-300`;

const FaqsContainer = tw.div`mt-10 sm:mt-16 w-full flex-1 lg:flex justify-between items-start max-w-screen-lg mx-auto`;
const FaqsColumn = tw.div`w-full lg:max-w-lg lg:mr-12 last:mr-0`;
const Faq = tw.div`select-none cursor-pointer border-b-2 border-primary-300 hover:border-primary-500 transition-colors duration-300 py-6`;
const Question = tw.div`flex justify-between items-center`;
const QuestionText = tw.div`text-sm sm:text-lg font-semibold tracking-wide`;
const QuestionToggleIcon = styled(motion.span)`
    ${tw`ml-2 transition duration-300`}
    svg {
        ${tw`w-6 h-6`}
    }
`;
const Answer = tw(motion.div)`hidden text-sm font-normal mt-4 text-gray-300`;

export default ({
    subheading = "Support",
    heading = "Foire Aux Questions",
    description = "Trouvez rapidement des réponses à vos questions sur SERO.",
    faqs = [
        {
            question: "Comment connecter mes dispositifs médicaux à SERO ?",
            answer: "Via l'application mobile, allez dans 'Mes Appareils' et suivez les instructions pour jumeler vos dispositifs compatibles (Bluetooth ou Wi-Fi). Nous supportons les principaux glucomètres, tensiomètres et trackers d'activité.",
        },
        {
            question: "Mes données de santé sont-elles sécurisées ?",
            answer: "Absolument. SERO utilise un chiffrement de bout en bout et est certifié Hébergeur de Données de Santé (HDS) en conformité avec le RGPD. Seuls vous et vos professionnels autorisés y ont accès.",
        },
        {
            question: "Puis-je partager mes données avec un médecin ?",
            answer: "Oui, vous pouvez générer des rapports ou autoriser un professionnel à accéder à vos données directement via son espace pro SERO, selon vos paramètres de confidentialité.",
        },
        {
            question: "Que faire si j'oublie de prendre un médicament ?", 
            answer: "SERO vous enverra des rappels escaladés (notification, SMS, appel) selon vos préférences. L'application proposera aussi une adaptation du planning si nécessaire.",
        },
        {
            question: "Y a-t-il un abonnement payant ?",
            answer: "La version de base est gratuite. Un abonnement Premium (9,99€/mois) offre des analyses avancées, un stockage illimité et la connexion à plus de 10 dispositifs.",
        },
        {
            question: "Comment fonctionnent les rappels intelligents ?",
            answer: "Nos algorithmes adaptent les rappels selon votre routine, localisation et historique. Ex: vibration discrète si vous êtes en réunion, rappel vocal si vous conduisez.",
        },
    ],
}) => {
    const faqCol1 = [];
    const faqCol2 = [];
    const [activeQuestionIndex, setActiveQuestionIndex] = useState(null);

    const toggleQuestion = (questionIndex) => {
        if (activeQuestionIndex === questionIndex) setActiveQuestionIndex(null);
        else setActiveQuestionIndex(questionIndex);
    };

    faqs.map((faq, index) => {
        const renderedFaq = (
            <Faq key={index} onClick={() => toggleQuestion(index)}>
                <Question>
                    <QuestionText>{faq.question}</QuestionText>
                    <QuestionToggleIcon
                        variants={{
                            collapsed: { rotate: 0 },
                            open: { rotate: -180 },
                        }}
                        initial="collapsed"
                        animate={activeQuestionIndex === index ? "open" : "collapsed"}
                        transition={{ duration: 0.02, ease: [0.04, 0.62, 0.23, 0.98] }}
                    >
                        <ChevronDownIcon />
                    </QuestionToggleIcon>
                </Question>
                <Answer
                    variants={{
                        open: { opacity: 1, height: "auto", marginTop: "16px", display: "block" },
                        collapsed: { opacity: 0, height: 0, marginTop: "0px", display: "none" },
                    }}
                    initial="collapsed"
                    animate={activeQuestionIndex === index ? "open" : "collapsed"}
                    transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                >
                    {faq.answer}
                </Answer>
            </Faq>
        );

        if (index % 2 === 0) faqCol1.push(renderedFaq);
        else faqCol2.push(renderedFaq);

        return null;
    });
    return (
        <PrimaryBackgroundContainer id="faq">
            <ContentWithPaddingXl>
                <HeadingContainer>
                    {subheading && <Subheading>{subheading}</Subheading>}
                    <Heading>{heading}</Heading>
                    <Description>{description}</Description>
                </HeadingContainer>
                <FaqsContainer>
                    <FaqsColumn>{faqCol1}</FaqsColumn>
                    <FaqsColumn>{faqCol2}</FaqsColumn>
                </FaqsContainer>
            </ContentWithPaddingXl>
        </PrimaryBackgroundContainer>
    );
};