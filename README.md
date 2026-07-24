# 🎬 CineBusca

Um buscador de filmes e séries com tema de cinema vintage, feito com HTML, CSS e JavaScript puro, consumindo a API do [TMDB](https://www.themoviedb.org/).

> Projeto pessoal de portfólio, sem fins comerciais. Registrado na API do TMDB como "WatchTV".

## ✨ Funcionalidades

- 🔍 Busca de filmes e séries por nome
- 🎞️ Abas separadas para **Filmes**, **Séries** e **Favoritos**
- ⭐ Sistema de favoritos salvo no `localStorage` (continua salvo mesmo depois de fechar o navegador)
- 🔥 Lista de populares carregada automaticamente ao abrir a página
- 🎟️ Cards em formato de ingresso, com carimbo "RESERVADO" para os itens favoritados

## 🛠️ Tecnologias

- HTML5
- CSS3 (sem frameworks)
- JavaScript (Vanilla JS, `fetch` + `async/await`)
- [API do TMDB](https://developer.themoviedb.org/reference/intro/getting-started)

## 🚀 Como rodar o projeto

1. Clone este repositório
   ```bash
   git clone https://github.com/GustavoHSS1/cinebusca.git
   ```
2. Crie uma conta gratuita em [themoviedb.org](https://www.themoviedb.org/) e gere sua chave de API em **Configurações → API**
3. Abra o arquivo `script.js` e cole sua chave na constante no topo do arquivo:
   ```js
   const TMDB_API_KEY = "SUA_CHAVE_AQUI";
   ```
4. Abra o `index.html` no navegador (recomendado usar a extensão **Live Server** do VS Code)

## 📂 Estrutura do projeto

```
├── index.html   # estrutura da página
├── style.css    # estilos e tema visual
└── script.js    # lógica de busca, populares e favoritos
```

## 📌 Próximos passos

- [ ] Página de detalhes do filme/série
- [ ] Paginação de resultados
- [ ] Filtro por gênero

## 📄 Créditos

Dados fornecidos pela [API do TMDB](https://www.themoviedb.org/). Este produto usa a API do TMDB mas não é endossado ou certificado pelo TMDB.