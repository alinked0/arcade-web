const jeux = [
    {
        nom: "2048",
        url: "../2048/2048.html",
        description: "Fusionnez les tuiles pour atteindre 2048."
    },
    {
        nom:"Tetris",
        url: "../tetris/tetris.html",
        description: "Guidez les tétrominos et supprimez des lignes."
    }
];
$(document).ready(() => {
    jeux.forEach(jeu => {
        const carte = $('<div class="jeu-carte"></div>');
        const titre = $('<h2></h2>').text(jeu.nom);
        const desc = $('<p></p>').text(jeu.description);
        const btn = $('<button></button>').text('Jouer');

        btn.click(() => {
            $('#frame').attr('src', jeu.url);
            $('#frame-container').css('display', 'block');
            $('#fermer').css('display', 'inline-block');

            $('#frame-container').get(0).scrollIntoView(
            	{behavior:'smooth'}
            );
            $('#frame').focus();
        });

        carte.append(titre, desc, btn);
        $('#jeux').append(carte);
    });

    $('#fermer').click(() => {
        $('#frame').attr('src', '');
        $('#frame-container').css('display', 'none');
        $('#fermer').css('display', 'none');
    });
});
