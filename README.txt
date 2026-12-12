Pacote de implementação editorial Sleydex

Inclui:
- article-editorial.css: folha de estilos nova.
- apply_editorial_system.py: script que altera os ficheiros do projecto.

Aplicação:
1. Coloca estes dois ficheiros na raiz do repositório MyBlog.
2. Executa: python apply_editorial_system.py
3. Revê as alterações com: git diff

Ficheiros alterados pelo script:
- frontend/src/pages/public/articles.html
- frontend/src/javascript/pages/articles.js
- frontend/src/styles/pages/public/articles.css
- frontend/src/data/articles/pensar-grande-comecar-pequeno.js
- frontend/src/data/articles/estruturar-uma-ideia.js

Ficheiro criado:
- frontend/src/styles/pages/public/article-editorial.css

Os três templates são mantidos. O sistema de partilha e os artigos relacionados permanecem. Os controlos de paleta e a preparação para PDF são removidos. O renderer passa a aceitar citações, conselhos, notas, avisos, listas, imagens, referências externas, perguntas, respostas, código e separadores.
