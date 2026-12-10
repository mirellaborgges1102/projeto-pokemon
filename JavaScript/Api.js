// =====================================
// CONSUMO DA POKEAPI
// Documentação: https://pokeapi.co/
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const listaPokemon = document.querySelector("#lista-pokemon");
    const aviso = document.querySelector(".aviso-api");

    if (!listaPokemon) return;

    // Pokémon definidos em cada página
    const identificacoes = listaPokemon.dataset.pokemons
        .split(",")
        .map(id => id.trim());

    // Tradução dos tipos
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
        normal: "bg-cinza",
        fire: "bg-vermelho",
        water: "bg-azul-agua",
        electric: "bg-amarelo",
        grass: "bg-verde",
        ice: "bg-gelo",
        fighting: "bg-vermelho",
        poison: "bg-roxo",
        ground: "bg-terra",
        flying: "bg-azul",
        psychic: "bg-rosa",
        bug: "bg-verde",
        rock: "bg-terra",
        ghost: "bg-roxo",
        dragon: "bg-azul",
        dark: "bg-cinza",
        steel: "bg-cinza",
        fairy: "bg-rosa-claro"
    };

    // Formata os nomes
    function formatarNome(nome) {

        if (nome === "nidoran-f") return "Nidoran♀";
        if (nome === "nidoran-m") return "Nidoran♂";

        return nome
            .split("-")
            .map(palavra =>
                palavra.charAt(0).toUpperCase() + palavra.slice(1)
            )
            .join(" ");
    }

    // Cria a estrutura de uma carta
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

                <img class="poke-img"
                     alt="Imagem do Pokémon"
                     loading="lazy">

            </figure>

            <ul class="poke-tipos"
                aria-label="Tipos do Pokémon">

                <li class="badge bg-cinza">
                    Carregando...
                </li>

            </ul>

            <div class="poke-medidas">

                <div>

                    <span>ALTURA</span>

                    <strong class="poke-altura">—</strong>

                </div>

                <div>

                    <span>PESO</span>

                    <strong class="poke-peso">—</strong>

                </div>

            </div>

            <section class="poke-poderes">

                <h3>Habilidades</h3>

                <ul class="lista-habilidades">

                    <li>Buscando informações...</li>

                </ul>

            </section>

            <div class="tcg-rodape">

                POKÉDEX CENTRAL • DADOS POKÉAPI

            </div>
        `;

        return card;
    }

    // Cria uma etiqueta para cada tipo
    function criarBadge(tipo) {

        const badge = document.createElement("li");

        badge.className =
            `badge ${coresTipos[tipo] || "bg-cinza"}`;

        badge.textContent =
            nomesTipos[tipo] || formatarNome(tipo);

        return badge;
    }

    // Carrega os dados de um Pokémon
    async function carregarPokemon(id) {

        const card = criarCard();

        listaPokemon.appendChild(card);

        try {

            const resposta = await fetch(
                `https://pokeapi.co/api/v2/pokemon/${id}`
            );

            if (!resposta.ok) {
                throw new Error(`Erro HTTP: ${resposta.status}`);
            }

            const pokemon = await resposta.json();

            // ID verdadeiro
            card.querySelector(".poke-id").textContent =
                `Nº ${String(pokemon.id).padStart(3, "0")} | ID #${pokemon.id}`;

            // Nome
            const nome = formatarNome(pokemon.name);

            card.querySelector(".poke-nome").textContent = nome;

            // Imagem oficial
            const imagem =
                pokemon.sprites.other?.["official-artwork"]?.front_default ||
                pokemon.sprites.other?.home?.front_default ||
                pokemon.sprites.front_default;

            const elementoImagem =
                card.querySelector(".poke-img");

            if (imagem) {

                elementoImagem.src = imagem;

            }

            elementoImagem.alt = `Imagem de ${nome}`;

            // Tipos
            const listaTipos = card.querySelector(".poke-tipos");

            listaTipos.replaceChildren();

            pokemon.types.forEach(item => {

                listaTipos.appendChild(
                    criarBadge(item.type.name)
                );

            });

            // Altura
            // A API retorna em decímetros.
            // Dividimos por 10 para obter metros.

            const altura = pokemon.height / 10;

            card.querySelector(".poke-altura").textContent =
                `${altura.toLocaleString("pt-BR", {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1
                })} m`;

            // Peso
            // A API retorna em hectogramas.
            // Dividimos por 10 para obter quilogramas.

            const peso = pokemon.weight / 10;

            card.querySelector(".poke-peso").textContent =
                `${peso.toLocaleString("pt-BR", {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1
                })} kg`;

            // Habilidades
            const listaHabilidades =
                card.querySelector(".lista-habilidades");

            listaHabilidades.replaceChildren();

            pokemon.abilities.slice(0, 2).forEach(item => {

                const habilidade = document.createElement("li");

                habilidade.textContent =
                    formatarNome(item.ability.name);

                listaHabilidades.appendChild(habilidade);

            });

            if (pokemon.abilities.length === 0) {

                const habilidade = document.createElement("li");

                habilidade.textContent = "Não informado";

                listaHabilidades.appendChild(habilidade);

            }

            card.dataset.carregado = "true";

        } catch (erro) {

            console.error(
                `Erro ao carregar Pokémon ${id}:`,
                erro
            );

            card.querySelector(".poke-id").textContent =
                "ID indisponível";

            card.querySelector(".poke-nome").textContent =
                `Pokémon ${id}`;

            card.querySelector(".poke-altura").textContent = "—";

            card.querySelector(".poke-peso").textContent = "—";

            const tipos = card.querySelector(".poke-tipos");

            tipos.replaceChildren();

            const erroTipo = document.createElement("li");

            erroTipo.className = "badge bg-cinza";
            erroTipo.textContent = "Indisponível";

            tipos.appendChild(erroTipo);

            card.querySelector(".poke-img").alt =
                "Imagem indisponível";

            const habilidades =
                card.querySelector(".lista-habilidades");

            habilidades.replaceChildren();

            const mensagem = document.createElement("li");

            mensagem.textContent =
                "Não foi possível carregar os dados. Verifique sua conexão.";

            habilidades.appendChild(mensagem);

            card.dataset.erro = "true";

        }

    }

    // Carrega os seis Pokémon
    async function iniciarCatalogo() {

        if (aviso) {
            aviso.textContent =
                "Carregando informações oficiais da PokéAPI...";
        }

        await Promise.all(
            identificacoes.map(id => carregarPokemon(id))
        );

        const erros = document.querySelectorAll(
            '.card-pokemon[data-erro="true"]'
        ).length;

        if (aviso) {

            aviso.textContent = erros === 0
                ? "Todas as cartas foram carregadas com sucesso!"
                : `${erros} Pokémon não puderam ser carregados. Verifique a conexão.`;

        }

    }

    iniciarCatalogo();

});