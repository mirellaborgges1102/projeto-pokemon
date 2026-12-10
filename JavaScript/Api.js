const tipos = {
  normal:"Normal", fire:"Fogo", water:"Água",
  electric:"Elétrico", grass:"Planta", ice:"Gelo",
  fighting:"Lutador", poison:"Veneno", ground:"Terra",
  flying:"Voador", psychic:"Psíquico", bug:"Inseto",
  rock:"Pedra", ghost:"Fantasma", dragon:"Dragão",
  dark:"Sombrio", steel:"Aço", fairy:"Fada"
};

const cores = {
  poison:"bg-roxo", psychic:"bg-rosa",
  dragon:"bg-azul", fairy:"bg-rosa-claro",
  grass:"bg-verde"
};

const formatar = nome => nome.split("-").map(p =>
  p[0].toUpperCase() + p.slice(1)
).join(" ");

async function carregar(id, area) {
  const card = document.createElement("article");
  card.className = "card-pokemon";
  card.innerHTML = `
    <figure class="poke-figura">
      <img class="poke-img" loading="lazy">
    </figure>
    <h2 class="poke-nome">Carregando...</h2>
    <ul class="poke-tipos"></ul>
    <section class="poke-poderes">
      <h3>Habilidades:</h3>
      <ul class="lista-habilidades"></ul>
    </section>`;

  area.appendChild(card);

  try {
    const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    if (!r.ok) throw new Error("Erro na API");
    const p = await r.json();

    const nome = id == 29 ? "Nidoran♀" :
      id == 32 ? "Nidoran♂" : formatar(p.name);

    card.querySelector(".poke-nome").textContent = nome;

    const img = card.querySelector(".poke-img");
    img.src = p.sprites.other["official-artwork"].front_default ||
      p.sprites.front_default || "";
    img.alt = nome;

    const lista = card.querySelector(".poke-tipos");
    p.types.forEach(({type}) => {
      const li = document.createElement("li");
      li.className = `badge ${cores[type.name] || "bg-cinza"}`;
      li.textContent = tipos[type.name] || formatar(type.name);
      lista.appendChild(li);
    });

    const hab = card.querySelector(".lista-habilidades");
    p.abilities.slice(0, 2).forEach(({ability}) => {
      const li = document.createElement("li");
      li.textContent = formatar(ability.name);
      hab.appendChild(li);
    });

    if (!p.abilities.length) hab.textContent = "Não disponível";

  } catch (e) {
    console.error("Erro:", id, e);
    card.querySelector(".poke-nome").textContent = formatar(String(id));
    card.querySelector(".lista-habilidades").textContent = "Erro ao carregar.";
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const area = document.querySelector(".grid-pokemon");
  const aviso = document.querySelector(".aviso-api");

  if (!area) return;

  const ids = (area.dataset.pokemons || "").split(",").filter(Boolean);
  await Promise.all(ids.map(id => carregar(id.trim(), area)));

  if (aviso) aviso.textContent = "Informações carregadas da PokéAPI!";
});