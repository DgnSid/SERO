import React from "react";
import tw from "twin.macro";
import styled from "styled-components";
import { SectionHeading as HeadingTitle } from "../misc/Headings.js";
import { ReactComponent as SvgDecoratorBlob1 } from "../../images/svg-decorator-blob-1.svg";
import { ReactComponent as SvgDecoratorBlob2 } from "../../images/svg-decorator-blob-3.svg";

const Container = tw.div`relative`;
const Content = tw.div`max-w-screen-xl mx-auto py-20 lg:py-24`;
const ThreeColumn = tw.div`flex flex-col items-center lg:items-stretch lg:flex-row flex-wrap`;
const Column = tw.div`mt-24 lg:w-1/3`;

const HeadingInfoContainer = tw.div`flex flex-col items-center`;
const HeadingDescription = tw.p`mt-4 font-medium text-gray-600 text-center max-w-sm`;

const Card = tw.div`lg:mx-4 xl:mx-8 max-w-sm lg:max-w-xs`;
const Image = styled.div(props => [
  `background-image: url("${props.imageSrc}");`,
  tw`bg-cover bg-center h-80 lg:h-64 rounded`
]);
const Category = tw.div`mt-4 text-secondary-100 font-bold text-sm`;
const Title = tw.h4`mt-2 leading-relaxed font-bold text-lg`;
const Description = tw.p`mt-2 text-gray-600 text-sm`;

const DecoratorBlob1 = tw(
  SvgDecoratorBlob1
)`-z-10 absolute bottom-0 right-0 w-48 h-48 transform translate-x-40 -translate-y-8 opacity-25`;
const DecoratorBlob2 = tw(
  SvgDecoratorBlob2
)`-z-10 absolute top-0 left-0 w-48 h-48 transform -translate-x-32 translate-y-full opacity-25`;

export default () => {
  const features = [
    {
      imageSrc: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
      category: "Suivi Médical",
      title: "Votre santé en temps réel",
      description: "Visualisez l'évolution de vos paramètres de santé grâce à nos dispositifs connectés et tableaux de bord intelligents."
    },
    {
      imageSrc: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
      category: "Rappels Intelligents",
      title: "Plus jamais d'oubli",
      description: "Notifications personnalisées pour vos prises de médicaments, rendez-vous et mesures à effectuer."
    },
    {
      imageSrc: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
      category: "Connexion Experts",
      title: "Vos médecins à portée de main",
      description: "Partagez vos données en un clic avec vos professionnels de santé pour un suivi optimal."
    }
  ];

  return (
    <Container id="apropos">
      <Content>
        <HeadingInfoContainer>
          <HeadingTitle>Notre Approche Innovante</HeadingTitle>
          <HeadingDescription>
            SERO révolutionne la gestion de votre santé grâce à une plateforme complète et intuitive.
          </HeadingDescription>
        </HeadingInfoContainer>
        <ThreeColumn>
          {features.map((feature, index) => (
            <Column key={index}>
              <Card>
                <Image imageSrc={feature.imageSrc} />
                <Category>{feature.category}</Category>
                <Title>{feature.title}</Title>
                <Description>{feature.description}</Description>
              </Card>
            </Column>
          ))}
        </ThreeColumn>
      </Content>
      <DecoratorBlob1 />
      <DecoratorBlob2 />
    </Container>
  );
};