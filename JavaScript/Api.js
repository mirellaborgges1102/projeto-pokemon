
const tipos = {
  normal:"Normal", fire:"Fogo", water:"Água", electric:"Elétrico",
  grass:"Planta", ice:"Gelo", fighting:"Lutador", poison:"Veneno",
  ground:"Terra", flying:"Voador", psychic:"Psíquico", bug:"Inseto",
  rock:"Pedra", ghost:"Fantasma", dragon:"Dragão", dark:"Sombrio",
  steel:"Aço", fairy:"Fada"
};

const cores = {
  poison:"bg-roxo", psychic:"bg-rosa",
  dragon:"bg-azul", fairy:"bg-rosa-claro"
};

const formatar = n => n.split("-").map(p =>
  p[0].toUpperCase() + p.slice(1)
).join(" ");

async function carregar(id, area) {
  const card = document.createElement("article");
  card.className = "card-pokemon";
  card.innerHTML = `
    <figure><img class="poke-img" loading="lazy"></figure>
    <h2 class="poke-nome">Carregando...</h2>
    <p class="poke-id"></p><p class="poke-altura"></p>
    <p class="poke-peso"></p><ul class="poke-tipos"></ul>
    <section class="poke-poderes"><h3>Habilidades:</h3>
    <ul class="lista-habilidades"></ul></section>`;
  area.appendChild(card);

  try {
    const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    if (!r.ok) throw new Error("Erro na API");
    const p = await r.json();

    card.querySelector(".poke-nome").textContent = formatar(p.name);
    card.querySelector(".poke-id").textContent = `ID: #${p.id}`;
    card.querySelector(".poke-altura").textContent = `Altura: ${(p.height/10).toFixed(1)} m`;
    card.querySelector(".poke-peso").textContent = `Peso: ${(p.weight/10).toFixed(1)} kg`;

    const img = card.querySelector(".poke-img");
    img.src = p.sprites.other["official-artwork"].front_default || p.sprites.front_default || "";
    img.alt = formatar(p.name);

    p.types.forEach(({type}) => {
      const li = document.createElement("li");
      li.className = `badge ${cores[type.name] || "bg-cinza"}`;
      li.textContent = tipos[type.name] || formatar(type.name);
      card.querySelector(".poke-tipos").appendChild(li);
    });

    p.abilities.slice(0,2).forEach(({ability}) => {
      const li = document.createElement("li");
      li.textContent = formatar(ability.name);
      card.querySelector(".lista-habilidades").appendChild(li);
    });
  } catch (e) {
    console.error("Erro:", id, e);
    card.querySelector(".poke-nome").textContent = "Erro ao carregar";
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const area = document.querySelector(".grid-pokemon");
  const aviso = document.querySelector(".aviso-api");
  const botao = document.querySelector(".btn-carregar-mais");
  if (!area) return;

  const carregados = new Set(area.dataset.pokemons.split(",").map(id => id.trim()));
  const tipo = area.dataset.tipo;

  await Promise.all([...carregados].map(id => carregar(id, area)));
  if (aviso) aviso.textContent = "Pokémon carregados com sucesso!";

  try {
    const r = await fetch(`https://pokeapi.co/api/v2/type/${tipo}`);
    if (!r.ok) throw new Error("Erro na categoria");

    const dados = await r.json();
    const lista = dados.pokemon.map(item =>
      item.pokemon.url.split("/").filter(Boolean).pop()
    ).filter(id => !carregados.has(id));

    let indice = 0;

    if (!botao) return;

    botao.addEventListener("click", async () => {
      botao.disabled = true;
      botao.textContent = "Carregando...";

      const novos = lista.slice(indice, indice + 6);
      indice += novos.length;

      await Promise.all(novos.map(id => {
        carregados.add(id);
        return carregar(id, area);
      }));

      botao.textContent = indice < lista.length
        ? "Carregar mais Pokémon"
        : "Todos os Pokémon foram carregados!";

      botao.disabled = indice >= lista.length;
    });
  } catch (e) {
    console.error("Erro:", e);
    if (botao) {
      botao.textContent = "Erro ao buscar Pokémon";
      botao.disabled = true;
    }
  }
});
