// ==========================================
// CONEXÃO COM A POKEAPI
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

  const cards = document.querySelectorAll(".card-pokemon");
  const aviso = document.querySelector(".aviso-api");

  const API = "https://pokeapi.co/api/v2/pokemon/";

  // Tradução dos tipos
  const tipos = {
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

  // Formata o nome do Pokémon
  function formatarNome(nome) {
    return nome
      .split("-")
      .map(palavra =>
        palavra.charAt(0).toUpperCase() + palavra.slice(1)
      )
      .join(" ");
  }

  // Cria os elementos dos tipos
  function criarTipo(tipo) {

    const cores = {
      poison: "bg-roxo",
      psychic: "bg-rosa",
      dragon: "bg-azul",
      fairy: "bg-rosa-claro",
      grass: "bg-verde"
    };

    const li = document.createElement("li");

    li.className = "badge " + (cores[tipo] || "bg-cinza");

    li.textContent = tipos[tipo] || formatarNome(tipo);

    return li;
  }

  // Busca as informações de cada Pokémon
  async function carregarPokemon(card) {

    const identificador = card.dataset.pokemon;

    const imagem = card.querySelector(".poke-img");
    const nome = card.querySelector(".poke-nome");
    const listaTipos = card.querySelector(".poke-tipos");
    const listaHabilidades = card.querySelector(".lista-habilidades");

    try {

      const resposta = await fetch(API + identificador + "/");

      if (!resposta.ok) {
        throw new Error("Pokémon não encontrado.");
      }

      const pokemon = await resposta.json();

      // Nome especial para Nidoran fêmea
      const nomePokemon = Number(identificador) === 29
        ? "Nidoran♀"
        : formatarNome(pokemon.name);

      // Imagem oficial
      const imagemPokemon =
        pokemon.sprites.other?.["official-artwork"]?.front_default ||
        pokemon.sprites.other?.home?.front_default ||
        pokemon.sprites.front_default;

      nome.textContent = nomePokemon;

      if (imagemPokemon) {
        imagem.src = imagemPokemon;
        imagem.alt = "Imagem de " + nomePokemon;
      } else {
        imagem.alt = "Imagem não disponível";
      }

      // Tipos
      listaTipos.replaceChildren();

      pokemon.types.forEach(item => {

        const tipo = criarTipo(item.type.name);

        listaTipos.appendChild(tipo);

      });

      // Habilidades
      listaHabilidades.replaceChildren();

      pokemon.abilities.forEach(item => {

        const habilidade = document.createElement("li");

        habilidade.textContent = formatarNome(
          item.ability.name
        );

        listaHabilidades.appendChild(habilidade);

      });

      if (pokemon.abilities.length === 0) {

        const habilidade = document.createElement("li");

        habilidade.textContent = "Não disponível";

        listaHabilidades.appendChild(habilidade);

      }

      card.dataset.carregado = "true";

    } catch (erro) {

      console.error(
        "Erro ao carregar Pokémon " + identificador,
        erro
      );

      nome.textContent = "Erro ao carregar";

      imagem.alt = "Não foi possível carregar a imagem";

      listaTipos.innerHTML =
        '<li class="badge bg-cinza">Indisponível</li>';

      listaHabilidades.innerHTML =
        "<li>Não foi possível carregar as habilidades.</li>";

      card.dataset.erro = "true";

    }

  }

  // Inicia o carregamento de todos os cards
  async function iniciarAPI() {

    if (cards.length === 0) return;

    if (aviso) {
      aviso.textContent = "Carregando informações da PokéAPI...";
    }

    await Promise.all(
      Array.from(cards).map(card => carregarPokemon(card))
    );

    const erros = document.querySelectorAll(
      '.card-pokemon[data-erro="true"]'
    ).length;

    if (aviso) {

      aviso.textContent = erros === 0
        ? "Todos os Pokémon foram carregados com sucesso!"
        : erros + " Pokémon não puderam ser carregados. Verifique sua conexão.";

    }

  }

  iniciarAPI();

});