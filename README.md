# Blog Pessoal

Um espaço digital dedicado à partilha de conhecimentos, experiências, ideias e projetos, com especial atenção ao desenvolvimento de software, design, tecnologia e literatura.

O projeto procura combinar conteúdo informativo, expressão criativa e uma experiência de navegação simples, moderna e acessível.

---

## 1. Visão Geral

O blog é um projeto pessoal desenvolvido para reunir diferentes áreas de interesse num único ambiente digital.

### Áreas de interesse

- **Desenvolvimento:** programação, tecnologias, lógica computacional e desenvolvimento de aplicações.
- **Design:** design gráfico, interfaces digitais, experiência do utilizador e comunicação visual.
- **Escrita:** literatura, narrativas, reflexões, criatividade e produção textual.
- **Empreendedorismo:** projetos pessoais, iniciativas digitais, experiências e desenvolvimento de ideias.

### Objetivos

- Partilhar conhecimentos e experiências.
- Publicar artigos e conteúdos autorais.
- Apresentar projetos e experiências práticas.
- Desenvolver uma presença digital pessoal.
- Criar um espaço de expressão criativa e aprendizagem contínua.

---

## 2. Tecnologias

O projeto utiliza tecnologias fundamentais do desenvolvimento web.

| Tecnologia | Aplicação |
|---|---|
| HTML5 | Estruturação e organização dos conteúdos. |
| CSS3 | Estilização, layouts, animações e responsividade. |
| JavaScript | Interatividade, manipulação do DOM e funcionalidades dinâmicas. |
| Bootstrap Icons | Biblioteca de ícones. |
| Google Fonts | Tipografia e identidade visual. |
| Git | Controlo de versões. |
| GitHub | Gestão e alojamento do repositório. |

---

## 3. Estrutura do Projeto

O frontend está organizado por responsabilidade dentro de `frontend/src`:

```text
frontend/
├── data/             # Conteúdo textual por página/componente (.js)
├── scripts/          # Build estático
├── src/
│   ├── assets/        # Imagens, ícones e fontes
│   ├── components/    # Fragmentos HTML partilhados
│   ├── javascript/
│   │   ├── actions/   # Entradas da aplicação e tema
│   │   ├── core/      # Navegação e funcionalidades comuns
│   │   ├── pages/     # Comportamento das páginas públicas
│   │   └── admin/     # Comportamento da administração
│   ├── pages/
│   │   ├── public/    # Páginas públicas com slugs canónicos
│   │   └── admin/     # Páginas administrativas
│   └── styles/
│       ├── base/      # Tokens e estilos fundamentais
│       └── pages/
│           ├── public/
│           └── admin/
└── dist/             # Site estático autónomo gerado pelo build (ignorado pelo Git)
    └── node_modules/ # Apenas dependências usadas no navegador
```

Os módulos em `data/pages/public` e `data/pages/admin` espelham as páginas correspondentes em `src/pages`. Os templates mantêm a estrutura semântica; textos, rótulos e metadados são armazenados nos módulos e inseridos durante o build. Assim, os ficheiros em `dist/` já contêm o conteúdo completo e podem ser indexados sem renderização no cliente.

O projeto não tem uma API/backend executável configurada; a sessão de autenticação no navegador é apenas uma demonstração e não deve ser usada como controlo de acesso em produção.

## 4. Executar localmente

Instala as dependências, gera as páginas estáticas e inicia um servidor HTTP:

```powershell
npm --prefix frontend install
npm --prefix frontend run build
python -m http.server 8000 --directory frontend/dist
```

Abre `http://localhost:8000/pages/public/index.html`. Os slugs públicos e administrativos são minúsculos e descritivos, por exemplo `pages/public/about.html` e `pages/admin/dashboard.html`. O build valida os módulos de dados e falha se encontrar chaves em falta, não utilizadas ou marcadores sem resolução. O diretório `dist/` inclui apenas as dependências necessárias no navegador e pode ser publicado como site estático autónomo.

---

## 5. Funcionalidades

### Interface e navegação

- Navegação adaptável a diferentes dispositivos.
- Layout responsivo para computadores, tablets e smartphones.
- Menu de navegação adaptativo.
- Cabeçalho e rodapé organizados conforme o dispositivo.
- Elementos interativos e animações.

### Página inicial

A página inicial reúne:

- Apresentação pessoal.
- Áreas de interesse.
- Estatísticas do blog.
- Galeria de histórias.
- Secções de tecnologia, design e escrita.
- Acesso aos artigos e projetos.
- Feedbacks e contacto.

### Interatividade

O JavaScript é responsável por funcionalidades como:

- Atualização automática do ano.
- Gestão de títulos e descrições dinâmicas.
- Navegação acessível.
- Gestão de foco.
- Tratamento da tecla Escape.
- Interações com componentes da interface.

### Experiência visual

A identidade visual procura equilibrar:

- Minimalismo.
- Tipografia expressiva.
- Hierarquia visual.
- Contraste e legibilidade.
- Elementos decorativos subtis.
- Modos de apresentação claro e escuro.
- Responsividade.

---

## 6. Organização do Código

O desenvolvimento segue o princípio da separação de responsabilidades.

**HTML**
- Define a estrutura semântica.
- Organiza os conteúdos.
- Identifica elementos e componentes.

**CSS**
- Controla a apresentação visual.
- Define variáveis globais.
- Organiza os estilos por página.
- Implementa responsividade e animações.

**JavaScript**
- Controla comportamentos.
- Implementa interações.
- Manipula elementos do DOM.
- Gere funcionalidades dinâmicas.

---

## 7. Convenções de Desenvolvimento

Para manter a consistência do projeto:

1. Utilizar nomes descritivos para ficheiros, classes e identificadores.
2. Separar estrutura, apresentação e comportamento.
3. Evitar duplicação desnecessária de código.
4. Manter os estilos globais separados dos estilos específicos das páginas.
5. Priorizar HTML semântico e acessibilidade.
6. Garantir compatibilidade com diferentes dimensões de ecrã.
7. Manter uma hierarquia organizada de ficheiros e diretórios.
8. Documentar funcionalidades mais complexas.

---

## 8. Responsividade

A interface deve funcionar adequadamente em:

- Computadores de secretária.
- Portáteis.
- Tablets.
- Smartphones.

Os layouts devem adaptar-se progressivamente, sem comprometer a legibilidade, a navegação ou a consistência visual.

---

## 9. Controlo de Versões

O projeto utiliza Git para acompanhar alterações e preservar o histórico de desenvolvimento.

Operações principais:

```bash
# Inicializar o repositório
git init

# Verificar alterações
git status

# Adicionar ficheiros
git add .

# Criar um commit
git commit -m "Initial project structure"

# Associar repositório remoto
git remote add origin URL_DO_REPOSITORIO

# Enviar alterações
git push -u origin main
```

---

## 10. Estado do Projeto

O projeto encontra-se em desenvolvimento contínuo.

As funcionalidades, os componentes e a estrutura visual podem evoluir conforme novas necessidades e melhorias forem identificadas.

---

## 11. Autor

Projeto pessoal desenvolvido por **Leonel**.

Áreas de interesse:

- Desenvolvimento de software.
- Design gráfico e web.
- Literatura e escrita.
- Tecnologia e inovação.

---

*Da ideia nasce a possiblidade. Do Conhecimento a capacidade. Da açao a realidade.*