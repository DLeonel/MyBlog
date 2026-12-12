export default {
  id: "estruturar-uma-ideia",
  category: "orientacao",
  categoryLabel: "Orientação",
  template: "3",
  title: "Como estruturar uma ideia e transformá-la num projeto",
  subtitle: "GUIA PRÁTICO",
  summary: "Um método simples para compreender um problema, organizar uma solução e validar o resultado antes de acrescentar funcionalidades.",
  author: "Sleydex",
  readingTime: "5 min de leitura",
  cover: "../../assets/img/bg-project.jpg",
  coverAlt: "Projeto digital em fase de planeamento",
  tags: ["Planeamento", "Projetos", "Prática"],
  sections: [
    {
      title: "Definir o problema",
      blocks: [
        {
          type: "paragraph",
          text: "Antes de escolher ferramentas ou começar a programar, descreve o problema que pretendes resolver. Identifica quem o enfrenta, em que contexto aparece e que resultado seria realmente útil."
        },
        {
          type: "paragraph",
          text: "Uma definição clara ajuda a evitar funcionalidades que parecem interessantes, mas não respondem à necessidade principal."
        },
        { type: "question", number: 1, text: "Que problema concreto quero resolver e para quem?" },
        { type: "note", title: "Regra prática", text: "Se não conseguires explicar o problema em duas ou três frases, ainda precisas de o delimitar melhor." }
      ]
    },
    {
      title: "Organizar a solução",
      blocks: [
        {
          type: "paragraph",
          text: "Divide a solução em partes menores. Regista os requisitos, desenha o percurso principal e estabelece uma ordem de implementação. Começa pelo essencial."
        },
        {
          type: "code",
          text: "const projeto = {\n  problema: \"Necessidade identificada\",\n  requisitos: [\"Ação principal\", \"Resultado esperado\"],\n  etapa: \"Protótipo\"\n};"
        }
      ]
    },
    {
      title: "Validar e melhorar",
      blocks: [
        {
          type: "paragraph",
          text: "Experimenta a solução em cenários reais, observa o que acontece e corrige os pontos frágeis. A validação deve acompanhar o desenvolvimento, não ficar reservada ao fim."
        },
        {
          type: "paragraph",
          text: "Depois de confirmar o percurso principal, acrescenta melhorias com base no que aprendeste. Assim, cada nova decisão responde a uma necessidade observada."
        },
        { type: "quote", text: "Um projeto sólido não começa por ter muitas funcionalidades. Começa por resolver bem um problema." },
        { type: "tip", title: "Antes de acrescentar", text: "Pede a alguém que experimente o protótipo sem instruções. As dúvidas e hesitações dessa pessoa revelam o que precisa de ser melhorado." }
      ]
    }
  ]
};
