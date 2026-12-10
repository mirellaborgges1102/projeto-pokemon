
// CONSUMO DA POKEAPI

document.addEventListener("DOMContentLoaded", () => {
    const lista = document.querySelector("#lista-pokemon");
    const aviso = document.querySelector(".aviso-api");
    if (!lista) return;

    const ids = lista.dataset.pokemons.split(",").map(id => id.trim());

    const tipos = {
        normal: "Normal", fire: "Fogo", water: "Água", electric: "Elétrico",
        grass: "Planta", ice: "Gelo", fighting: "Lutador", poison: "Veneno",
        ground: "Terra", flying: "Voador", psychic: "Psíquico", bug: "Inseto",
        rock: "Pedra", ghost: "Fantasma", dragon: "Dragão", dark: "Sombrio",
        steel: "Aço", fairy: "Fada"
    };

    const cores = {
        normal: "bg-cinza", fire: "bg-vermelho", water: "bg-azul-agua",
        electric: "bg-amarelo", grass: "bg-verde", ice: "bg-gelo",
        fighting: "bg-vermelho", poison: "bg-roxo", ground: "bg-terra",
        flying: "bg-azul", psychic: "bg-rosa", bug: "bg-verde",
        rock: "bg-terra", ghost: "bg-roxo", dragon: "bg-azul",
        dark: "bg-cinza", steel: "bg-cinza", fairy: "bg-rosa-claro"
    };

    const formatar = nome => {
        if (nome === "nidoran-f") return "Nidoran♀";
        if (nome === "nidoran-m") return "Nidoran♂";
        return nome.split("-").map(p => p[0].toUpperCase() + p.slice(1)).join(" ");
    };

    async function carregar(id) {
        const card = document.createElement("article");
        card.className = "card-pokemon";
        card.innerHTML = `
            <div class="tcg-topo"><span class="poke-id">Carregando ID...</span><span class="tcg-selo">POKÉMON TCG</span></div>
            <h2 class="poke-nome">Carregando...</h2>
            <figure class="poke-figura"><img class="poke-img" alt="Imagem do Pokémon" loading="lazy"></figure>
            <ul class="poke-tipos" aria-label="Tipos do Pokémon"><li class="badge bg-cinza">Carregando...</li></ul>
            <div class="poke-medidas">
                <div><span>ALTURA</span><strong class="poke-altura">—</strong></div>
                <div><span>PESO</span><strong class="poke-peso">—</strong></div>
            </div>
            <section class="poke-poderes"><h3>Habilidades</h3><ul class="lista-habilidades"><li>Buscando informações...</li></ul></section>
            <div class="tcg-rodape">POKÉDEX CENTRAL • DADOS POKÉAPI</div>
        `;
        lista.appendChild(card);

        try {
            const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
            if (!resposta.ok) throw new Error("Erro na API");
            const p = await resposta.json();
            const nome = formatar(p.name);

            card.querySelector(".poke-id").textContent = `Nº ${String(p.id).padStart(3, "0")} | ID #${p.id}`;
            card.querySelector(".poke-nome").textContent = nome;

            const imagem = p.sprites.other?.["official-artwork"]?.front_default || p.sprites.other?.home?.front_default || p.sprites.front_default;
            card.querySelector(".poke-img").src = imagem || "";
            card.querySelector(".poke-img").alt = `Imagem de ${nome}`;

            const listaTipos = card.querySelector(".poke-tipos");
            listaTipos.replaceChildren();
            p.types.forEach(item => {
                const tipo = item.type.name;
                const badge = document.createElement("li");
                badge.className = `badge ${cores[tipo] || "bg-cinza"}`;
                badge.textContent = tipos[tipo] || formatar(tipo);
                listaTipos.appendChild(badge);
            });

            card.querySelector(".poke-altura").textContent = (p.height / 10).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " m";
            card.querySelector(".poke-peso").textContent = (p.weight / 10).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " kg";

            const habilidades = card.querySelector(".lista-habilidades");
            habilidades.replaceChildren();
            p.abilities.slice(0, 2).forEach(item => {
                const li = document.createElement("li");
                li.textContent = formatar(item.ability.name);
                habilidades.appendChild(li);
            });
            if (!p.abilities.length) habilidades.innerHTML = "<li>Não informado</li>";

            card.dataset.carregado = "true";
        } catch (erro) {
            console.error(`Erro ao carregar Pokémon ${id}:`, erro);
            card.querySelector(".poke-id").textContent = "ID indisponível";
            card.querySelector(".poke-nome").textContent = `Pokémon ${id}`;
            card.querySelector(".poke-altura").textContent = "—";
            card.querySelector(".poke-peso").textContent = "—";
            card.querySelector(".poke-img").alt = "Imagem indisponível";
            card.querySelector(".poke-tipos").innerHTML = '<li class="badge bg-cinza">Indisponível</li>';
            card.querySelector(".lista-habilidades").textContent = "Não foi possível carregar os dados. Verifique sua conexão.";
            card.dataset.erro = "true";
        }
    }

    async function iniciar() {
        if (aviso) aviso.textContent = "Carregando informações oficiais da PokéAPI...";
        await Promise.all(ids.map(carregar));
        const erros = document.querySelectorAll('.card-pokemon[data-erro="true"]').length;
        if (aviso) aviso.textContent = erros === 0
            ? "Todas as cartas foram carregadas com sucesso!"
            : `${erros} Pokémon não puderam ser carregados. Verifique a conexão.`;
    }

    iniciar();
});
