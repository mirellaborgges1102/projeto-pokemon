// Carrega os Pokémon e adiciona mais seis a cada clique.
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.querySelector(".grid-pokemon");
  const aviso = document.querySelector(".aviso-api");
  const tipo = [...document.body.classList].find(c => c.startsWith("pagina-"))?.replace("pagina-", "");
  const tipos = { veneno: "poison", psiquico: "psychic", dragao: "dragon", fada: "fairy" };
  const tipoApi = tipos[tipo];
  const nomes = { normal:"Normal", fire:"Fogo", water:"Água", electric:"Elétrico", grass:"Planta", ice:"Gelo", fighting:"Lutador", poison:"Veneno", ground:"Terra", flying:"Voador", psychic:"Psíquico", bug:"Inseto", rock:"Pedra", ghost:"Fantasma", dragon:"Dragão", dark:"Sombrio", steel:"Aço", fairy:"Fada" };
  const formatar = s => s.split("-").map(p => p[0].toUpperCase() + p.slice(1)).join(" ");
  const usados = new Set([...grid.querySelectorAll("[data-pokemon]")].map(c => c.dataset.pokemon));
  let lista = [], indice = 0, carregando = false;

  function criarCard(nome) {
    const card = document.createElement("article");
    card.className = "card-pokemon";
    card.dataset.pokemon = nome;
    card.innerHTML = `<figure class="poke-figura"><img class="poke-img" alt="Imagem de ${formatar(nome)}" loading="lazy"></figure>
      <h2 class="poke-nome">${formatar(nome)}</h2><ul class="poke-tipos"></ul>
      <section class="poke-poderes"><h3>Habilidades:</h3><ul class="lista-habilidades"></ul></section>`;
    grid.appendChild(card);
    carregar(card);
  }

  async function carregar(card) {
    try {
      const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${card.dataset.pokemon}`);
      if (!r.ok) throw Error("Pokémon não encontrado");
      const p = await r.json(), img = p.sprites.other?.["official-artwork"]?.front_default || p.sprites.front_default;
      card.querySelector(".poke-img").src = img || "";
      card.querySelector(".poke-tipos").innerHTML = p.types.map(t =>
        `<li class="badge bg-cinza">${nomes[t.type.name] || formatar(t.type.name)}</li>`).join("");
      card.querySelector(".lista-habilidades").innerHTML = p.abilities.slice(0, 2)
        .map(a => `<li>${formatar(a.ability.name)}</li>`).join("") || "<li>Informação não disponível</li>";
    } catch (e) {
      card.querySelector(".lista-habilidades").textContent = "Não foi possível carregar. Tente novamente.";
      console.error(e);
    }
  }

  const botao = document.createElement("button");
  botao.type = "button"; botao.className = "btn-mais-pokemon";
  botao.textContent = "Carregar mais 6 Pokémon";
  grid.after(botao);

  async function carregarMais() {
    if (carregando) return;
    carregando = true; botao.disabled = true; botao.textContent = "Carregando...";
    try {
      if (!lista.length) {
        const r = await fetch(`https://pokeapi.co/api/v2/type/${tipoApi}`);
        if (!r.ok) throw Error("Tipo não encontrado");
        const dados = await r.json();
        lista = dados.pokemon.map(p => p.pokemon.name).filter(n => !usados.has(n));
      }
      const novos = lista.slice(indice, indice + 6);
      novos.forEach(n => { usados.add(n); criarCard(n); });
      indice += novos.length;
      botao.textContent = novos.length ? "Carregar mais 6 Pokémon" : "Todos os Pokémon foram exibidos";
      botao.disabled = novos.length === 0;
      if (aviso) aviso.textContent = novos.length ? `${novos.length} novos Pokémon adicionados.` : "Não há mais Pokémon deste tipo para exibir.";
    } catch (e) {
      if (aviso) aviso.textContent = "Erro ao buscar Pokémon. Tente novamente.";
      botao.textContent = "Tentar novamente"; botao.disabled = false; console.error(e);
    }
    carregando = false;
  }
  botao.addEventListener("click", carregarMais);
  grid.querySelectorAll(".card-pokemon").forEach(carregar);
  if (aviso) aviso.textContent = "Informações carregadas diretamente da PokéAPI.";
});