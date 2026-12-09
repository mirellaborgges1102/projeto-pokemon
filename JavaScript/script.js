// Integração com a PokéAPI
// Documentação: https://pokeapi.co/

document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll(".card-pokemon[data-pokemon]");
  const aviso = document.querySelector(".aviso-api");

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

  function formatarNome(nome) {
    return nome
      .split("-")
      .map(parte => parte.charAt(0).toUpperCase() + parte.slice(1))
      .join(" ");
  }

  function criarBadge(tipo) {
    const cores = {
      poison: "bg-roxo",
      psychic: "bg-rosa",
      dragon: "bg-azul",
      fairy: "bg-rosa-claro",
      grass: "bg-verde"
    };

    const badge = document.createElement("li");
    badge.className = `badge ${cores[tipo] || "bg-cinza"}`;
    badge.textContent = nomesTipos[tipo] || formatarNome(tipo);
    return badge;
  }

  async function carregarPokemon(card) {
    const slug = card.dataset.pokemon;
    const imagem = card.querySelector(".poke-img");
    const nome = card.querySelector(".poke-nome");
    const listaTipos = card.querySelector(".poke-tipos");
    const listaHabilidades = card.querySelector(".lista-habilidades");

    try {
      const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${slug}`);

      if (!resposta.ok) {
        throw new Error(`A PokéAPI não encontrou "${slug}".`);
      }

      const pokemon = await resposta.json();

      const nomeExibicao = slug === "nidoran-female"
        ? "Nidoran♀"
        : formatarNome(pokemon.name);

      const arte =
        pokemon.sprites.other?.["official-artwork"]?.front_default ||
        pokemon.sprites.other?.home?.front_default ||
        pokemon.sprites.front_default;

      nome.textContent = nomeExibicao;
      imagem.alt = `Imagem de ${nomeExibicao}`;

      if (arte) {
        imagem.src = arte;
      } else {
        imagem.alt = `Imagem indisponível para ${nomeExibicao}`;
      }

      listaTipos.replaceChildren();
      pokemon.types.forEach(item => {
        listaTipos.appendChild(criarBadge(item.type.name));
      });

      listaHabilidades.replaceChildren();
      pokemon.abilities.slice(0, 2).forEach(item => {
        const habilidade = document.createElement("li");
        habilidade.textContent = formatarNome(item.ability.name);
        listaHabilidades.appendChild(habilidade);
      });

      if (pokemon.abilities.length === 0) {
        const item = document.createElement("li");
        item.textContent = "Informação não disponível";
        listaHabilidades.appendChild(item);
      }

      card.setAttribute("data-carregado", "true");
    } catch (erro) {
      console.error(`Erro ao carregar ${slug}:`, erro);
      nome.textContent = slug === "nidoran-female" ? "Nidoran♀" : formatarNome(slug);
      imagem.alt = `Não foi possível carregar a imagem de ${nome.textContent}`;
      listaTipos.innerHTML = '<li class="badge bg-cinza">Indisponível</li>';
      listaHabilidades.innerHTML = "<li>Não foi possível carregar os dados. Atualize a página.</li>";
      card.setAttribute("data-erro", "true");
    }
  }

  if (cards.length > 0) {
    Promise.all([...cards].map(carregarPokemon)).then(() => {
      if (aviso) {
        const erros = document.querySelectorAll('.card-pokemon[data-erro="true"]').length;
        aviso.textContent = erros === 0
          ? "Informações carregadas diretamente da PokéAPI."
          : `Carregamento concluído com ${erros} Pokémon sem resposta. Tente atualizar a página.`;
      }
    });
  }

  // Mantém o carregamento das imagens ilustrativas da página Criadores.
  document.querySelectorAll(".card-criador[data-pokemon]").forEach(async card => {
    const slug = card.dataset.pokemon;
    const imagem = card.querySelector("img");
    if (!imagem) return;

    try {
      const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${slug}`);
      if (!resposta.ok) throw new Error("Pokémon não encontrado");
      const dados = await resposta.json();
      imagem.src =
        dados.sprites.other?.["official-artwork"]?.front_default ||
        dados.sprites.front_default ||
        "";
      imagem.alt = `Imagem de ${formatarNome(slug)}`;
    } catch (erro) {
      console.error(`Erro ao carregar imagem de ${slug}:`, erro);
      imagem.alt = `Imagem indisponível de ${formatarNome(slug)}`;
    }
  });
});
