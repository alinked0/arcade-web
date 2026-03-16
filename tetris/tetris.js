/* declaration et initialisation de var globaux */
var champ, score, l, c, largeur, hauteur, actif, actifIndice, mino, horlogeDesc;

/* Initialisation */
const LIGNES = 20;
const COLONNES = 10;
const taillePieceMax = 4;
const minos = [[[1 ,1 ,1 ,1]] , [[1 ,1] ,[1 ,1]] , [[1 ,1 ,1] ,[0 ,1 ,0]] ,[[1 ,1 ,1] ,[1 ,0 ,0]] , [[1 ,1 ,1] ,[0 ,0 ,1]] ,[[1 ,1 ,0] ,[0 ,1 ,1]] , [[0 ,1 ,1] ,[1 ,1 ,0]]];
const tailles = [[1 ,4] , [2 ,2] , [2 ,3] , [2 ,3] , [2 ,3] , [2 ,3] , [2 ,3]];

champ = new Array(LIGNES);
for (let i =0; i<LIGNES; ++i){
    champ[i] = new Array(COLONNES);
    champ[i].fill(0)
}

mino = new Array(taillePieceMax);
for (let i =0; i<taillePieceMax; ++i){
    mino[i] = new Array(taillePieceMax);
    mino[i].fill(0);
}

score = 0;

/* Implemantation de fonctions */

function afficheChamp(start=0){
    let div, table, tbody, tr, td, i, j;

    div = $('#champ');

    div.empty();

    table = document.createElement('table');
    tbody = document.createElement('tbody');

    for (i = 0; i < LIGNES; ++i){
        tr = document.createElement('tr');
        for (j = 0; j < COLONNES; ++j){
            td = document.createElement('td');
            td.id = 'l'+i+'c'+j;
            td.className = (champ[i][j]==1)?'occ':'vide';
            tr.appendChild(td);
        }
        tbody.appendChild(tr);
    }

    table.appendChild(tbody);
    div.append(table);

}

function copie(){
    actifIndice = Math.floor(Math.random()*(minos.length));
    actif = minos[actifIndice];
    hauteur = tailles[actifIndice][0];
    largeur = tailles[actifIndice][1];

    copyActifToMino();
}

/**
 * transposes la table mino, obtenir son mirroir vertical
 */
function rotation(){
    let mirrorTrans, i, j, tmp;

    mirrorTrans = new Array(largeur);

    for (i=0; i<largeur; ++i){
        mirrorTrans[i] = new Array(hauteur).fill(0);
    }

    // mirror transpose
    for (i=0; i<largeur; ++i){
        for (j=0; j<hauteur; ++j){
            mirrorTrans[largeur-i-1][j] = actif[j][i];
        }
    }

    // ovewrite actif
    actif = mirrorTrans;
    tmp  = hauteur;
    hauteur = largeur;
    largeur = tmp;
    // copier l'actif(hxl) sur mino(4x4)
    copyActifToMino();
}

function dessine(v){
    let traiter, casnull, caspos;
    casnull = (i, j) => {
        if (mino[i-l][j-c] == 1){
            champ[i][j] = 0;
            document.getElementById('l'+i+'c'+j).className= 'vide';
        }
    }
    caspos = (i, j) => {
        if (mino[i-l][j-c] == 1){
            champ[i][j] = mino[i-l][j-c];
            document.getElementById('l'+i+'c'+j).className= 'occ';
        }
    }

    traiter = (v==1)?caspos:casnull;

    for (i=l; i<l+hauteur && i<LIGNES; ++i){
        for (j=c; j<c+largeur && j<COLONNES; ++j){
            traiter(i, j);
        }
    }
}

function collision(){
    let i, j;

    for (i=l; i<l+hauteur && i<LIGNES; ++i){
        for (j=c; j<c+largeur && j<COLONNES; ++j){
            if (mino[i-l][j-c]==1){
                if ((i+1<LIGNES && champ[i+1][j] == 1)
                    || (i+1==LIGNES)){
                    if(l==0){gameOver();}
                    return true;
                }
            }
        }
    }
    return false;
}
function collisionGauche(){
    let i, j;
    for (i = l; i < l+hauteur && i < LIGNES; ++i){
        for (j = c; j < c+largeur; ++j){          // gauche → droite
            if (mino[i-l][j-c] == 1){
                if (j == 0) return true;
                if (champ[i][j-1] == 1) return true;
                break;
            }
        }
    }
    return false;
}

function collisionDroite(){
    let i, j;
    for (i = l; i < l+hauteur && i < LIGNES; ++i){
        for (j = c+largeur-1; j >= c; --j){
            if (mino[i-l][j-c] == 1){
                if (j == COLONNES-1) return true;
                if (champ[i][j+1] == 1) return true;
                break;
            }
        }
    }
    return false;
}

function afficheScore(){
    $('#score').html(score);
}

function ligne(i){
    let j, td;
    for(j=0; j<COLONNES; ++j){
        if (champ[i][j]!=1){
            return false;
        }
    }
    // descendre toutes les lignes au-dessus de i
    for (k = i; k > 0; --k){
        for (j = 0; j < COLONNES; ++j){
            champ[k][j] = champ[k - 1][j];
        }
    }
    // vider la première ligne
    champ[0] = champ[0].fill(0);

    // mettre à jour l'affichage html
    for (; i>=0; --i){
        for (j = 0; j < COLONNES; ++j){
            td=document.getElementById('l'+i +'c'+j);
            td.className=champ[i][j]==1?'occ':'vide';
        }
    }
    score += 100;
    afficheScore();
    return true;
}

function lignes(){
    let i;
    for(i=LIGNES -1; 0<=i; --i){
        ligne(i);
    }
}
function lignes(){
    let i;
    i = LIGNES - 1;
    while (i >= 0){
        if (!ligne(i)){
            i--;
        }
    }
}
function piece(){
    lignes();
    copie();
    l = 0;
    c = Math.floor((COLONNES - largeur) / 2);
    dessine(1);
}

function descente(){
    dessine(0);
    if (!collision()){
        ++l;
        dessine(1);
        return true;
    }
    dessine(1);
    score+= 10;
    afficheScore();
    piece();
    return false;
}

function gauche(){
    if (!collisionGauche()){
        dessine(0);
        c--;
        dessine(1);
        return true;
    }
    return false;
}

function droite(){
    if (!collisionDroite()){
        dessine(0);
        c++;
        dessine(1);
        return true;
    }
    return false;
}

function bas(){
    dessine(0);
    while (!collision()){ ++l;}
    dessine(1);
    score += 10;
    afficheScore();
    piece();
    return true;
}

function tourne(){
    if ((c + hauteur <= COLONNES) &&(l + largeur <= LIGNES)){
        dessine(0);
        rotation();
        dessine(1);
        return true;
    }
    return false;
}

function demarreHorloge(){
    if (horlogeDesc) clearInterval(horlogeDesc);
    horlogeDesc = setInterval(descente, 1000);
}

function keyhandler(e){
    if (e.code == 'ArrowDown' || e.which == 40){
        e.preventDefault(); descente();
    }
    if (e.code == 'ArrowLeft' || e.which == 37){
        e.preventDefault(); gauche();
    }
    if (e.code == 'ArrowRight' || e.which == 39){
        e.preventDefault(); droite();
    }
    if (e.code == 'Space' || e.which == 32){
        e.preventDefault(); bas();
    }
    if (e.code == 'ArrowUp' || e.which == 38){
        e.preventDefault(); tourne();
    }
}

function gameOver(){
    clearInterval(horlogeDesc);
    horlogeDesc = null;
    $('#score').html(score + ' Game Over');
}

function nouvelle(){
    let i, j;

    score= 0;

    for (i=0; i<LIGNES; ++i){
        champ[i].fill(0);
    }

    for (i=0; i<taillePieceMax; ++i){
        mino[i] = new Array(taillePieceMax);
        mino[i].fill(0);
    }

    afficheScore();
    afficheChamp();
    demarreHorloge();
    piece();
}

/* Fonctions auxiliare */
function copyActifToMino(){
    let i, j;
    for (i =0; i<taillePieceMax; ++i){
        mino[i] = new Array(taillePieceMax).fill(0);
        for (j = 0;j<largeur && j< taillePieceMax && i<hauteur; ++j){
            mino[i][j] = actif[i][j];
        }
    }
}
function printArray(arr, n, m){
    let i, j, line;
    for (i=0; i<n; ++i){
        line = "L"+i+":";
        for (j=0; j<m; ++j){
            line += ""+arr[i][j].toString()+",";
        }
        console.log(line);
    }
}

function printActif(){
    console.log("Actif");
    printArray(actif, hauteur, largeur);
}
function printMino(){
    console.log("Mino");
    printArray(mino, taillePieceMax, taillePieceMax);
}
function printChamp(){
    console.log("Champ");
    printArray(champ, LIGNES, COLONNES);
}

/* main : apres chargement de notre page */
$(document).ready(()=>{
    $(document).keydown((e) => keyhandler(e));
    $("#reset").click(() => { nouvelle(); });
    nouvelle();
});

