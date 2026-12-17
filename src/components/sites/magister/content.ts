export const ASSETS = "/sites/magister/images";

export const links = {
  home: "/",
  trilhas: "/#trilhas",
  assine: "#assine",
  governo: "https://magister.sapion.com.br/governo/",
  login: "https://appmagister.com.br/login",
  app: "https://appmagister.com.br/",
  catalogo: "https://appmagister.com.br/catalogo",
  /** Individual plan: opens a WhatsApp chat with the message already written. */
  subscribe: `https://wa.me/5527992055878?text=${encodeURIComponent(
    "Olá! Quero saber mais sobre a assinatura individual da Sapion Magister.",
  )}`,
  appStore: "https://apps.apple.com/us/app/sapion-magister/id6739249496",
  googlePlay: "https://play.google.com/store/apps/details?id=com.converta.appmagister",
  video: "https://www.youtube-nocookie.com/embed/2HUE36-zVds?si=vOmxd8ygjwhISP9A&controls=0",
};

export const subscriptionBenefits = [
  "Acesso imediato por um ano em todas as trilhas de aprendizagem;",
  "Certificado de conclusão em todos os cursos;",
  "Acesso ao Magister Labs;",
  "Acesso ao Magister Club;",
  "Dez cursos personalizados por ano.",
];

export const partners = [
  { src: `${ASSETS}/partners/partner-7.png`, alt: "Prefeitura de Colatina" },
  { src: `${ASSETS}/partners/partner-6.png`, alt: "Prefeitura de Alto Rio Novo" },
  { src: `${ASSETS}/partners/partner-5.png`, alt: "Prefeitura Municipal de São Roque do Canaã" },
  { src: `${ASSETS}/partners/partner-4.png`, alt: "Fundação Renova" },
  { src: `${ASSETS}/partners/partner-3.png`, alt: "Governo do Estado do Espírito Santo" },
  { src: `${ASSETS}/partners/partner-2.png`, alt: "Prefeitura de Pancas" },
  { src: `${ASSETS}/partners/partner-1.png`, alt: "Prefeitura Municipal de Barra de São Francisco" },
];

export const certificateLaws = [
  "Lei nº 9.394 - Diretrizes e Bases da Educação Nacional",
  "Artigo 205 e 206 - Constituição Federal",
  "Decreto Presidencial nº 5.154/2004",
  "Normas da Resolução CNE nº 04/99 – MEC (art. 7º § 3º)",
];

/** Id of a course's card on its track page. */
export const courseAnchor = (courseId: number) => `curso-${courseId}`;
