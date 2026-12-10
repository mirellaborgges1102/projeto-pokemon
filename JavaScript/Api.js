// Integração com a PokéAPI
// https://pokeapi.co/

document.addEventListener("DOMContentLoaded", () => {

  const cards = document.querySelectorAll(
    ".card-pokemon[data-pokemon]"
  );

  const aviso = document.querySelector(".aviso-api");

  // Tradução dos tipos dos Pokémon

  const nomesTipos = {
    normal: "Normal",
    fire: "Fogo",
    water: "Água",
    electric: "Elétrico",
    grass: "Planta",
    ice: "Gelo",
    fighting: "Lutador",
    poison: "Veneno",
    ground: "Terra",
    flying: "Voador",
    psychic: "Psíquico",
    bug: "Inseto",
    rock: "Pedra",
    ghost: "Fantasma",
    dragon: "Dragão",
    dark: "Sombrio",
    steel: "Aço",
    fairy: "Fada"
  };

  // Cores dos tipos

  const coresTipos = {
    poison: "bg-roxo",
    psychic: "bg-rosa",
    dragon: "bg-azul",
    fairy: "bg-rosa-claro",
    grass: "bg-verde",
    fire: "bg-vermelho",
    water: "bg-azul-agua",
    electric: "bg-amarelo",
    normal: "bg-cinza",
    ice: "bg-gelo",
    bug: "bg-verde",
    ground: "bg-terra",
    flying: "bg-azul",
    fighting: "bg-vermelho",
    rock: "bg-terra",
    ghost: "bg-roxo",
    dark: "bg-cinza",
    steel: "bg-cinza"
  };

  // Formata o nome dos Pokémon

  function formatarNome(nome) {

    if (nome === "nidoran-f") {
      return "Nidoran♀";
    }

    if (nome === "nidoran-m") {
      return "Nidoran♂";
    }

    return nome
      .split("-")
      .map(p => p.charAt(0).toUpperCase() + p.slice(1))
      .join(" ");
  }

  // Cria as etiquetas dos tipos

  function criarBadge(tipo) {

    const badge = document.createElement("li");

    badge.className = `badge ${coresTipos[tipo] || "bg-cinza"}`;

    badge.textContent = nomesTipos[tipo] || formatarNome(tipo);

    return badge;
  }

  // Busca as informações de cada Pokémon

  async function carregarPokemon(card) {

    const slug = card.dataset.pokemon;

    const imagem = card.querySelector(".poke-img");
    const nome = card.querySelector(".poke-nome");
    const listaTipos = card.querySelector(".poke-tipos");
    const listaHabilidades = card.querySelector(".lista-habilidades");

    try {

      const resposta = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${slug}`
      );

      if (!resposta.ok) {
        throw new Error(`Erro HTTP ${resposta.status}`);
      }

      const pokemon = await resposta.json();

      // Nome do Pokémon

      const nomeExibicao = formatarNome(pokemon.name);

      nome.textContent = nomeExibicao;

      // Busca a imagem oficial

      const arte =
        pokemon.sprites.other?.["official-artwork"]?.front_default ||
        pokemon.sprites.other?.home?.front_default ||
        pokemon.sprites.front_default;

      if (arte) {

        imagem.src = arte;
        imagem.alt = `Imagem de ${nomeExibicao}`;

      } else {

        imagem.removeAttribute("src");
        imagem.alt = `Imagem não disponível para ${nomeExibicao}`;

      }

      // Tipos

      listaTipos.replaceChildren();

      pokemon.types.forEach(item => {

        listaTipos.appendChild(
          criarBadge(item.type.name)
        );

      });

      // Habilidades

      listaHabilidades.replaceChildren();

      pokemon.abilities.slice(0, 2).forEach(item => {

        const li = document.createElement("li");

        li.textContent = formatarNome(item.ability.name);

        listaHabilidades.appendChild(li);

      });

      if (pokemon.abilities.length === 0) {

        const li = document.createElement("li");

        li.textContent = "Informação não disponível";

        listaHabilidades.appendChild(li);

      }

      card.dataset.carregado = "true";

    } catch (erro) {

      console.error(
        `Não foi possível carregar ${slug}:`,
        erro
      );

      nome.textContent = formatarNome(slug);

      imagem.removeAttribute("src");

      imagem.alt = `Imagem indisponível de ${formatarNome(slug)}`;

      listaTipos.replaceChildren();

      const tipoErro = document.createElement("li");

      tipoErro.className = "badge bg-cinza";
      tipoErro.textContent = "Não disponível";

      listaTipos.appendChild(tipoErro);

      listaHabilidades.replaceChildren();

      const erroItem = document.createElement("li");

      erroItem.textContent =
        "Não foi possível carregar. Verifique a conexão e atualize a página.";

      listaHabilidades.appendChild(erroItem);

      card.dataset.erro = "true";

    }

  }

  // Carrega todos os Pokémon da página

  if (cards.length) {

    Promise.all(
      [...cards].map(carregarPokemon)
    ).then(() => {

      if (!aviso) return;

      const erros = document.querySelectorAll(
        '.card-pokemon[data-erro="true"]'
      ).length;

      aviso.textContent = erros === 0
        ? "Informações carregadas diretamente da PokéAPI."
        : `Carregamento finalizado: ${erros} Pokémon não puderam ser consultados. Verifique a conexão e tente novamente.`;

    });

  }

});