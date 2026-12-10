const nomesTipos = {
  normal:"Normal", fire:"Fogo", water:"Água", electric:"Elétrico",
  grass:"Planta", ice:"Gelo", fighting:"Lutador", poison:"Veneno",
  ground:"Terra", flying:"Voador", psychic:"Psíquico", bug:"Inseto",
  rock:"Pedra", ghost:"Fantasma", dragon:"Dragão", dark:"Sombrio",
  steel:"Aço", fairy:"Fada"
};

const cores = {
  poison:"bg-roxo", psychic:"bg-rosa", dragon:"bg-azul",
  fairy:"bg-rosa-claro", grass:"bg-verde"
};

const formatar = nome => nome.split("-").map(p =>
  p.charAt(0).toUpperCase() + p.slice(1)
).join(" ");

async function carregarPokemon(card) {
  const slug = card.dataset.pokemon;
  const buscar = seletor => card.querySelector(seletor);
  const img = buscar(".poke-img");
  const nome = buscar(".poke-nome");
  const tipos = buscar(".poke-tipos");
  const habilidades = buscar(".lista-habilidades");

  try {
    const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${slug}`);
    if (!resposta.ok) throw new Error("Pokémon não encontrado");

    const p = await resposta.json();
    const exibido = slug === "29" ? "Nidoran♀" : formatar(p.name);

    nome.textContent = exibido;
    img.alt = `Imagem de ${exibido}`;
    img.src = p.sprites.other?.["official-artwork"]?.front_default ||
      p.sprites.other?.home?.front_default || p.sprites.front_default || "";

    tipos.replaceChildren(...p.types.map(({type}) => {
      const li = document.createElement("li");
      li.className = `badge ${cores[type.name] || "bg-cinza"}`;
      li.textContent = nomesTipos[type.name] || formatar(type.name);
      return li;
    }));

    habilidades.replaceChildren(...p.abilities.slice(0, 2).map(({ability}) => {
      const li = document.createElement("li");
      li.textContent = formatar(ability.name);
      return li;
    }));

    if (!p.abilities.length) habilidades.textContent = "Informação não disponível";
    card.dataset.carregado = "true";

  } catch (erro) {
    console.error(`Erro ao carregar ${slug}:`, erro);
    nome.textContent = slug === "29" ? "Nidoran♀" : formatar(slug);
    img.alt = "Imagem indisponível";
    tipos.textContent = "Indisponível";
    habilidades.textContent = "Não foi possível carregar os dados. Atualize a página.";
    card.dataset.erro = "true";
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const cards = [...document.querySelectorAll(".card-pokemon[data-pokemon]")];
  const aviso = document.querySelector(".aviso-api");

  await Promise.all(cards.map(carregarPokemon));

  if (aviso && cards.length) {
    const erros = document.querySelectorAll('[data-erro="true"]').length;
    aviso.textContent = erros
      ? `Carregamento concluído com ${erros} Pokémon sem resposta. Tente atualizar a página.`
      : "Informações carregadas diretamente da PokéAPI.";
  }
});