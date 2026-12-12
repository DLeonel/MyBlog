from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
PROJECT = Path.cwd()

def update(path, transform):
    file = PROJECT / path
    old = file.read_text(encoding="utf-8")
    new = transform(old)
    if new == old:
        raise RuntimeError(f"Nenhuma alteração aplicada: {path}. Confirma a versão dos ficheiros.")
    file.write_text(new, encoding="utf-8")
    print("Actualizado:", path)

def html_change(s):
    s = s.replace(
        '  <link href="../../styles/pages/public/articles.css" rel="stylesheet">',
        '  <link href="../../styles/pages/public/articles.css" rel="stylesheet">\n  <link href="../../styles/pages/public/article-editorial.css" rel="stylesheet">',
        1)
    s, n = re.subn(r'     <button class="article-action-button" data-reader-action="download-pdf"[\s\S]*?</button>\n', '', s, count=1)
    if not n: raise RuntimeError("Botão PDF não encontrado.")
    s, n = re.subn(r'     <div class="article-reading-palettes"[\s\S]*?</div>\n', '', s, count=1)
    if not n: raise RuntimeError("Paletas de leitura não encontradas.")
    s, n = re.subn(r'    <footer aria-hidden="true" class="article-print-footer" id="article-print-footer">[\s\S]*?    </footer>\n', '', s, count=1)
    if not n: raise RuntimeError("Rodapé de impressão não encontrado.")
    return s

def js_change(s):
    s = s.replace('  const printLink = document.querySelector("#article-print-link");\n  const printQr = document.querySelector("#article-print-qr");\n', '')
    s, n = re.subn(r'  const setReadingPalette = \(palette\) => \{[\s\S]*?\n  \};\n\n', '', s, count=1)
    if not n: raise RuntimeError("Função de paletas não encontrada.")
    s, n = re.subn(r'  const saveArticlePdf = async \(\) => \{[\s\S]*?\n  \};\n\n', '', s, count=1)
    if not n: raise RuntimeError("Função de PDF não encontrada.")
    old = '''    if (button.dataset.readingPalette) {
      setReadingPalette(button.dataset.readingPalette);
      return;
    }

    if (button.dataset.readerAction === "download-pdf") {
      await saveArticlePdf();
    } else if (button.dataset.readerAction === "share") {
      await shareArticle();
    } else if (button.dataset.readerAction === "copy-link") {
      await copyArticleLink();
    }'''
    new = '''    if (button.dataset.readerAction === "share") {
      await shareArticle();
    } else if (button.dataset.readerAction === "copy-link") {
      await copyArticleLink();
    }'''
    if old not in s: raise RuntimeError("Handler do menu do leitor não encontrado.")
    s = s.replace(old, new, 1)
    start = s.index("  const createContentSection =")
    end = s.index("\n\n  const renderArticleContent =", start)
    renderer = r'''  const createEditorialBlock = (block) => {
    const text = block.text || "";
    const make = (tag, className, content = text) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (content) node.textContent = content;
      return node;
    };
    switch (block.type) {
      case "paragraph": return make("p", block.variant === "lead" ? "ed-paragraph ed-lead" : "ed-paragraph");
      case "heading": return make("h3", "ed-heading");
      case "subheading": return make("h4", "ed-subheading");
      case "quote": {
        const quote = document.createElement("blockquote");
        quote.className = "ed-quote";
        quote.append(make("p", "", text));
        if (block.author || block.source) quote.append(make("cite", "", [block.author, block.source].filter(Boolean).join(" · ")));
        return quote;
      }
      case "tip":
      case "note":
      case "warning": {
        const box = document.createElement("aside");
        box.className = `ed-callout ed-callout--${block.type}`;
        if (block.title) box.append(make("h4", "ed-callout-title", block.title));
        box.append(make("p", "", text));
        return box;
      }
      case "list": {
        const list = document.createElement(block.ordered ? "ol" : "ul");
        list.className = `ed-list${block.variant === "check" ? " ed-list--check" : ""}`;
        (block.items || []).forEach((item) => list.append(make("li", "", item)));
        return list;
      }
      case "image": {
        const figure = document.createElement("figure");
        const align = ["left", "right", "center", "wide", "narrow"].includes(block.align) ? block.align : "center";
        figure.className = `ed-figure ed-figure--${align}`;
        const image = document.createElement("img");
        image.src = block.src || "";
        image.alt = block.alt || "";
        image.loading = "lazy";
        image.decoding = "async";
        figure.append(image);
        if (block.caption) figure.append(make("figcaption", "ed-caption", block.caption));
        return figure;
      }
      case "reference": {
        const reference = make("aside", "ed-reference", "");
        if (block.label) reference.append(make("strong", "", block.label));
        const link = document.createElement("a");
        link.href = block.url || "#";
        link.textContent = block.text || block.url || "";
        if (/^https?:\/\//i.test(link.href)) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        reference.append(link);
        return reference;
      }
      case "question": {
        const question = make("div", "ed-question", "");
        if (block.number) question.append(make("span", "ed-question-number", String(block.number).padStart(2, "0")));
        question.append(make("strong", "ed-question-title", text));
        return question;
      }
      case "answer": return make("p", "ed-answer");
      case "code": {
        const pre = make("pre", "ed-code", "");
        pre.append(make("code", "", text));
        return pre;
      }
      case "divider": {
        const divider = document.createElement("hr");
        divider.className = "ed-divider";
        return divider;
      }
      default: throw new Error(`Tipo de bloco de artigo não suportado: ${block.type}`);
    }
  };

  const createContentSection = (section, index, idPrefix) => {
    const sectionElement = document.createElement("section");
    sectionElement.className = "topico";
    sectionElement.id = `${idPrefix}-${index + 1}`;
    const heading = document.createElement("h2");
    heading.className = "subtitle ed-section-title";
    heading.textContent = section.title;
    sectionElement.append(heading);
    (section.blocks || []).forEach((block) => sectionElement.append(createEditorialBlock(block)));
    return sectionElement;
  };'''
    return s[:start] + renderer + s[end:]

def css_change(s):
    s, n = re.subn(
        r'#article-reader\[data-reading-palette="paper"\] \{[\s\S]*?#article-reader\[data-reading-palette="night"\] \{[\s\S]*?\n\}\n\n',
        '',
        s,
        count=1
    )
    if not n: raise RuntimeError("Blocos CSS das paletas de leitura não encontrados.")
    s, n = re.subn(r'@media print \{[\s\S]*?\n\}\n\n(?=@media|\s*$)', '', s, count=1)
    if not n: raise RuntimeError("Regras de impressão/PDF não encontradas.")
    return s

def article1(s):
    pairs = [
('''          text: "Essa sensação não significa que aprendeste pouco. Significa que começaste a perceber a dimensão do campo e que continuas a aprender."
        }''',
'''          text: "Essa sensação não significa que aprendeste pouco. Significa que começaste a perceber a dimensão do campo e que continuas a aprender."
        },
        { type: "quote", text: "Não precisas de saber tudo para dar o próximo passo.", author: "Uma ideia para guardar" }'''),
('''          text: "A confiança cresce quando conseguimos aplicar o que sabemos, reconhecer o que ainda falta e avançar sem esperar por uma preparação perfeita."
        }''',
'''          text: "A confiança cresce quando conseguimos aplicar o que sabemos, reconhecer o que ainda falta e avançar sem esperar por uma preparação perfeita."
        },
        { type: "tip", title: "Muda a pergunta", text: "Em vez de perguntares se já sabes o suficiente, pergunta qual é a próxima coisa concreta que consegues construir com o que sabes hoje." }'''),
('''          text: "Ao construir, vais encontrar problemas reais, tomar decisões e aprender a melhorar o resultado. É uma forma prática de consolidar conhecimento."
        }''',
'''          text: "Ao construir, vais encontrar problemas reais, tomar decisões e aprender a melhorar o resultado. É uma forma prática de consolidar conhecimento."
        },
        { type: "list", ordered: true, items: ["Escolhe um problema pequeno e específico.", "Define o resultado mínimo que seria útil.", "Constrói uma primeira versão funcional.", "Testa, corrige e regista o que aprendeste."] }''')]
    for old, new in pairs:
        if old not in s: raise RuntimeError("Bloco do artigo Pensar grande não encontrado.")
        s = s.replace(old, new, 1)
    return s

def article2(s):
    pairs = [
('''          text: "Uma definição clara ajuda a evitar funcionalidades que parecem interessantes, mas não respondem à necessidade principal."
        }''',
'''          text: "Uma definição clara ajuda a evitar funcionalidades que parecem interessantes, mas não respondem à necessidade principal."
        },
        { type: "question", number: 1, text: "Que problema concreto quero resolver e para quem?" },
        { type: "note", title: "Regra prática", text: "Se não conseguires explicar o problema em duas ou três frases, ainda precisas de o delimitar melhor." }'''),
('''          text: "Depois de confirmar o percurso principal, acrescenta melhorias com base no que aprendeste. Assim, cada nova decisão responde a uma necessidade observada."
        }''',
'''          text: "Depois de confirmar o percurso principal, acrescenta melhorias com base no que aprendeste. Assim, cada nova decisão responde a uma necessidade observada."
        },
        { type: "quote", text: "Um projeto sólido não começa por ter muitas funcionalidades. Começa por resolver bem um problema." },
        { type: "tip", title: "Antes de acrescentar", text: "Pede a alguém que experimente o protótipo sem instruções. As dúvidas e hesitações dessa pessoa revelam o que precisa de ser melhorado." }''')]
    for old, new in pairs:
        if old not in s: raise RuntimeError("Bloco do artigo Estruturar uma ideia não encontrado.")
        s = s.replace(old, new, 1)
    return s

update("frontend/src/pages/public/articles.html", html_change)
update("frontend/src/javascript/pages/articles.js", js_change)
update("frontend/src/styles/pages/public/articles.css", css_change)
update("frontend/src/data/articles/pensar-grande-comecar-pequeno.js", article1)
update("frontend/src/data/articles/estruturar-uma-ideia.js", article2)

target = PROJECT / "frontend/src/styles/pages/public/article-editorial.css"
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text((ROOT / "article-editorial.css").read_text(encoding="utf-8"), encoding="utf-8")
print("Criado:", target.relative_to(PROJECT))
