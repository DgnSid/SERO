import React from "react";
import AnimationRevealPage from "helpers/AnimationRevealPage.js";
import MiniCenteredFooter from "components/footers/MiniCenteredFooter";
import TwoColumnPrimaryBackground from "components/faqs/TwoColumnPrimaryBackground";
import ThreeColSimpleWithImage from "components/blogs/ThreeColSimpleWithImage";
import TwoColumnWithPrimaryBackground from "components/hero/TwoColumnWithPrimaryBackground";

export default () => (
  <AnimationRevealPage>
  <TwoColumnWithPrimaryBackground/>
  <ThreeColSimpleWithImage />
  <TwoColumnPrimaryBackground />
  <MiniCenteredFooter/>
  </AnimationRevealPage>
);
