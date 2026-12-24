import { adviseByDefault } from "../lib/publishing-rules";
import { aboutPage } from "./documents/aboutPage";
import { blogCategory } from "./documents/blogCategory";
import { blogIndexPage } from "./documents/blogIndexPage";
import { blogPost } from "./documents/blogPost";
import { contactPage } from "./documents/contactPage";
import { faqPage } from "./documents/faqPage";
import { equipmentCataloguePage } from "./documents/equipmentCataloguePage";
import { equipmentCategory } from "./documents/equipmentCategory";
import { equipmentItem } from "./documents/equipmentItem";
import { faq } from "./documents/faq";
import { footer } from "./documents/footer";
import { galleryCategory } from "./documents/galleryCategory";
import { galleryItem } from "./documents/galleryItem";
import { galleryPage } from "./documents/galleryPage";
import { homepage } from "./documents/homepage";
import { legalPage } from "./documents/legalPage";
import { locationPage } from "./documents/locationPage";
import { navigation } from "./documents/navigation";
import { offer } from "./documents/offer";
import { reviewsPage } from "./documents/reviewsPage";
import { service } from "./documents/service";
import { siteSettings } from "./documents/siteSettings";
import { testimonial } from "./documents/testimonial";
import { analyticsConfig } from "./objects/analyticsConfig";
import { businessAddress } from "./objects/businessAddress";
import { cookieConsent } from "./objects/cookieConsent";
import { cta } from "./objects/cta";
import { enquiryOption } from "./objects/enquiryOption";
import { featureItem } from "./objects/featureItem";
import { footerNavGroup } from "./objects/footerNavGroup";
import { link } from "./objects/link";
import { mediaRef } from "./objects/mediaRef";
import { navItem } from "./objects/navItem";
import { openingHours } from "./objects/openingHours";
import { orbitNode } from "./objects/orbitNode";
import { polaroidFrame } from "./objects/polaroidFrame";
import { pricingInfo } from "./objects/pricingInfo";
import { cookieTable, policyPanel, policyText } from "./objects/policyText";
import { r2Media } from "./objects/r2Media";
import { richText, richTextSimple } from "./objects/richText";
import { seo } from "./objects/seo";
import { socialLink } from "./objects/socialLink";
import { specificationItem } from "./objects/specificationItem";
import { stepItem } from "./objects/stepItem";
import { teamMember } from "./objects/teamMember";
import { valueItem } from "./objects/valueItem";
import { whatsappPopup } from "./objects/whatsappPopup";
import { sectionTypes } from "./sections";

export const schemaTypes = adviseByDefault([
  // objects
  seo,
  cta,
  r2Media,
  mediaRef,
  polaroidFrame,
  link,
  navItem,
  socialLink,
  businessAddress,
  openingHours,
  pricingInfo,
  featureItem,
  enquiryOption,
  orbitNode,
  specificationItem,
  stepItem,
  valueItem,
  teamMember,
  richText,
  richTextSimple,
  cookieTable,
  policyPanel,
  policyText,
  cookieConsent,
  whatsappPopup,
  analyticsConfig,
  footerNavGroup,
  // sections
  ...sectionTypes,
  // documents
  siteSettings,
  navigation,
  footer,
  homepage,
  service,
  equipmentCataloguePage,
  equipmentCategory,
  equipmentItem,
  galleryPage,
  galleryCategory,
  galleryItem,
  testimonial,
  faq,
  aboutPage,
  contactPage,
  reviewsPage,
  faqPage,
  blogIndexPage,
  locationPage,
  blogPost,
  blogCategory,
  legalPage,
  offer,
]);
