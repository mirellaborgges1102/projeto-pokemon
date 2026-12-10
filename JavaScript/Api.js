
document.addEventListener("DOMContentLoaded", () => {
    const lista = document.querySelector("#lista-pokemon");
    const aviso = document.querySelector(".aviso-api");

    if (!lista) return;

    const ids = lista.dataset.pokemons.split(",").map(id => id.trim());

    const nomes = {
        normal: "Normal", fire: "Fogo", water: "Água",
        electric: "Elétrico", grass: "Planta", ice: "Gelo",
        fighting: "Lutador", poison: "Veneno", ground: "Terra",
        flying: "Voador", psychic: "Psíquico", bug: "Inseto",
        rock: "Pedra", ghost: "Fantasma", dragon: "Dragão",
        dark: "Sombrio", steel: "Aço", fairy: "Fada"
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

    function criarCard() {
        const card = document.createElement("article");
        card.className = "card-pokemon";
        card.innerHTML = `
            <div class="tcg-topo">
                <span class="poke-id">Carregando ID...</span>
                <span class="tcg-selo">POKÉMON TCG</span>
            </div>
            <h2 class="poke-nome">Carregando...</h2>
            <figure class="poke-figura">
                <img class="poke-img" alt="Imagem do Pokémon" loading="lazy">
            </figure>
            <ul class="poke-tipos" aria-label="Tipos do Pokémon">
                <li class="badge bg-cinza">Carregando...</li>
            </ul>
            <div class="poke-medidas">
                <div><span>ALTURA</span><strong class="poke-altura">—</strong></div>
                <div><span>PESO</span><strong class="poke-peso">—</strong></div>
            </div>
            <section class="poke-poderes">
                <h3>Habilidades</h3>
                <ul class="lista-habilidades"><li>Buscando informações...</li></ul>
            </section>
            <div class="tcg-rodape">POKÉDEX CENTRAL • DADOS POKÉAPI</div>
        `;
        return card;
    }

    async function carregarPokemon(id) {
        const card = criarCard();
        lista.appendChild(card);

        try {
            const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
            if (!resposta.ok) throw new Error(`Erro HTTP: ${resposta.status}`);

            const p = await resposta.json();
            const selecionar = classe => card.querySelector(classe);

            selecionar(".poke-id").textContent =
                `Nº ${String(p.id).padStart(3, "0")} | ID #${p.id}`;

            const nome = formatar(p.name);
            selecionar(".poke-nome").textContent = nome;

            const img = selecionar(".poke-img");
            img.src = p.sprites.other?.["official-artwork"]?.front_default ||
                p.sprites.other?.home?.front_default || p.sprites.front_default;
            img.alt = `Imagem de ${nome}`;

            const tipos = selecionar(".poke-tipos");
            tipos.replaceChildren();

            p.types.forEach(item => {
                const li = document.createElement("li");
                const tipo = item.type.name;
                li.className = `badge ${cores[tipo] || "bg-cinza"}`;
                li.textContent = nomes[tipo] || formatar(tipo);
                tipos.appendChild(li);
            });

            selecionar(".poke-altura").textContent =
                `${(p.height / 10).toLocaleString("pt-BR", {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1
                })} m`;

            selecionar(".poke-peso").textContent =
                `${(p.weight / 10).toLocaleString("pt-BR", {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1
                })} kg`;

            const habilidades = selecionar(".lista-habilidades");
            habilidades.replaceChildren();

            p.abilities.slice(0, 2).forEach(item => {
                const li = document.createElement("li");
                li.textContent = formatar(item.ability.name);
                habilidades.appendChild(li);
            });

            if (!p.abilities.length) {
                habilidades.textContent = "Não informado";
            }

            card.dataset.carregado = "true";

        } catch (erro) {
            console.error(`Erro ao carregar Pokémon ${id}:`, erro);

            selecionarErro(card, id);
        }
    }

    function selecionarErro(card, id) {
        const selecionar = classe => card.querySelector(classe);

        selecionar(".poke-id").textContent = "ID indisponível";
        selecionar(".poke-nome").textContent = `Pokémon ${id}`;
        selecionar(".poke-altura").textContent = "—";
        selecionar(".poke-peso").textContent = "—";
        selecionar(".poke-img").alt = "Imagem indisponível";

        const tipos = selecionar(".poke-tipos");
        tipos.innerHTML = '<li class="badge bg-cinza">Indisponível</li>';

        selecionar(".lista-habilidades").textContent =
            "Não foi possível carregar os dados. Verifique sua conexão.";

        card.dataset.erro = "true";
    }

    async function iniciarCatalogo() {
        if (aviso) aviso.textContent = "Carregando informações oficiais da PokéAPI...";

        await Promise.all(ids.map(carregarPokemon));

        const erros = document.querySelectorAll(
            '.card-pokemon[data-erro="true"]'
        ).length;

        if (aviso) aviso.textContent = erros
            ? `${erros} Pokémon não puderam ser carregados. Verifique a conexão.`
            : "Todas as cartas foram carregadas com sucesso!";
    }

    iniciarCatalogo();
});
