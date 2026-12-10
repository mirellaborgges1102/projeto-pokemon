// js/api.js — Consumo modular por tipo elemental com Promise.all
async function carregarCardsPorTipo(tipo, idContainer) {
    const container = document.getElementById(idContainer);
    container.innerHTML = '<div class="loading">Invocando cartas elementais...</div>';
    try {
        const resTipo = await fetch(`https://pokeapi.co/api/v2/type/${tipo}`);
        const dadosTipo = await resTipo.json();
        const seisPrimeiros = dadosTipo.pokemon.slice(0, 6);
        // Dispara requisições paralelas para os 6 Pokémon da categoria
        const promessas = seisPrimeiros.map(async (item) => {
            const resDetalhes = await fetch(item.pokemon.url);
            return await resDetalhes.json();
        });
        const pokemons = await Promise.all(promessas);
        container.innerHTML = '';
        pokemons.forEach(p => {
            const img = p.sprites.other['official-artwork'].front_default;
            const altura = (p.height / 10).toFixed(1);
            const peso = (p.weight / 10).toFixed(1);
            const badges = p.types.map(t => `<span class="badge ${t.type.name}">${t.type.name}</span>`).join('');
            container.innerHTML += `
<article class="tcg-card">
<header class="card-header"><h3>#${p.id} ${p.name.toUpperCase()}</h3></header>
<div class="card-img"><img src="${img}" alt="${p.name}"></div>
<div class="card-types">${badges}</div>
<p class="card-info"><strong>Alt:</strong> ${altura}m | <strong>Peso:</strong> ${peso}kg</p>
</article>`;
        });
    } catch (err) {
        container.innerHTML = '<div class="erro">Falha ao conectar com os servidores da PokéAPI.</div>';
    }
}