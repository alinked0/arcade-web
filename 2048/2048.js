var grille, score, nbVide, squareLength;

squareLength = 4;

grille = new Array(squareLength**2).fill(0);

score =0;
nbVide = squareLength**2;

function updateColors() {
    const colors = {
        "0":'#554B3F', "2":'#eee4da', "4":'#ede0c8', "8":'#f2b179',
        "16":'#f59563', "32":'#f67c5f', "64":'#f65e3b', "128":'#edcf72',
        "256":'#edcc61', "512":'#edc850', "1024":'#edc53f', "2048":'#ff0000'
    };

    $('#grille td').each(function() {
        let val, text;
        text = $(this).text();
        val = text==""?0:parseInt(text);
        $(this).css('background-color', colors[val]);
        if (val > 4){
            $(this).css('color', 'white');
        } else{
            $(this).css('color', '#776e65');
        }
    });
}

function construitGrille() {
    let div, table, tbody, tr, td, valeur, i, j;
    div = $('#grille');
    
    div.empty();

    table = document.createElement('table');
    tbody = document.createElement('tbody');

    for (i = 0; i < squareLength; ++i) {
        tr = document.createElement('tr');
        for (j = 0; j < squareLength; ++j) {
            td = document.createElement('td');
            valeur = grille[i * squareLength + j];
            td.innerHTML = valeur === 0 ? "" : valeur.toString();
            tr.appendChild(td);
        }
        tbody.appendChild(tr);
    }
    
    table.appendChild(tbody);
    div.append(table);
    updateColors(); 
}

function afficheScore() {
    $('#score').html(score);
}

function resetGrid(){
    grille.fill(0);
    nbVide = squareLength**2;
    score=0;
}

function caseVide(i, x){
    if (nbVide<1 || i>nbVide){return false;}
    let j;
    j=0;
    while (j<squareLength**2){
        if (grille[j]==0){
            --i;
            if (i==0){
                grille[j] = x;
                --nbVide;
                return true;
            }
        }
        ++j;
    }
    return false;
}

function fillRandCell(x=2){
    return caseVide(Math.floor(Math.random()*nbVide)+1, x);
}

function resetAll () {
    resetGrid();
    fillRandCell();
    fillRandCell();
    afficheScore();
    $(document).on('keydown', keyInput);
    construitGrille();
}

/* Returns an iterator of the grid for a given direction
 * starting from the endpoint of said direction, to end at its origin.
 */
function nextFromDir (dir){
    switch (dir){
        case 'g':
            return  (index) => {
                const k= index +1;
                return (k<0||k%squareLength==0)?null:k;
            };
        case 'd':
            return  (index) => {
                const k= index -1;
                return (k<0||index%squareLength==0)?null:k;
            };
        case 'h':
            return  (index) => {
                const k= (Math.floor(index/squareLength)+1)*squareLength + index%squareLength;
                return (k<0||Math.floor(k/squareLength)>=squareLength)?null:k;
            };
        case 'b':
            return  (index) => {
                const k= (Math.floor(index/squareLength)-1)*squareLength + index%squareLength;
                return (k<0||Math.floor(k/squareLength)>=squareLength)?null:k;
            };
    };
    return null;
}

/* This function returns the initial indexes to
 * which the numbers are being moved 
 */
function initialFromDir (dir){
    let init, i;
    switch (dir){
        case 'g':
            init = [];
            for (i=0; i<squareLength; ++i){
                init.push(squareLength*i);
            }
            break;
        case 'd':
            init = [];
            for (i=0; i<squareLength; ++i){
                init.push(squareLength*i + squareLength-1);
            }
            break;
        case 'h':
            init = [];
            for (i=0; i<squareLength; ++i){
                init.push(i);
            }
            break;
        case 'b':
            init = [];
            for (i=0; i<squareLength; ++i){
                init.push(squareLength*(squareLength-1)+i);
            }
            break;
    };
    return init;
};

/* Temp O(n²)
 * Mem O(n)
 */
function glisseMem(dir) {
    let getNext, initials, abouge, valeurs, curr, ligneFussionnee, i, double;

    getNext = nextFromDir(dir);
    initials = initialFromDir(dir);
    moved = false;

    initials.forEach(start => {
        // extraire les valeurs non nulles de la ligne/colonne
        valeurs = [];
        curr = start;
        while (curr !== null) {
            if (grille[curr] !== 0){ valeurs.push(grille[curr]);}
            curr = getNext(curr);
        }

        // fusionner les identiques
        ligneFusionnee = [];
        for (i = 0; i < valeurs.length; i++) {
            if (i + 1 < valeurs.length && valeurs[i] === valeurs[i + 1]) {
                double = valeurs[i] * 2;
                ligneFusionnee.push(double);
                score += double; 
                i++; 
            } else {
                ligneFusionnee.push(valeurs[i]);
            }
        }

        // compléter avec des zéros
        while (ligneFusionnee.length < squareLength) {
            ligneFusionnee.push(0);
        }

        // réinjecter dans la grille et vérifier si ça a bougé
        curr = start;
        ligneFusionnee.forEach(val => {
            if (grille[curr] !== val) {
                moved = true;
                if (grille[curr] === 0){ nbVide--;}
                if (val === 0){ nbVide++;}
            }
            grille[curr] = val;
            curr = getNext(curr);
        });
    });

    return moved;
}

/* Temp O(n³)
 * Mem O(1)
 */
function glisseSurPlace(dir) {
    let getNext, initials, moved, cible, explorer, curr, suivant, vide;

    getNext = nextFromDir(dir);
    initials = initialFromDir(dir);
    moved = false;

    initials.forEach(start => {
        cible = start;
        explorer = getNext(start);

        while (explorer !== null) {
            if (grille[cible] !== 0) {
                cible = getNext(cible);
            } else if (grille[explorer] !== 0) {
                // on déplace le nombre vers la case vide
                grille[cible] = grille[explorer];
                grille[explorer] = 0;
                cible = getNext(cible);
                moved = true;
            }
            explorer = getNext(explorer);
        }

        // fusion 
        curr = start;
        while (curr !== null && getNext(curr) !== null) {
            suivant = getNext(curr);
            if (grille[curr] !== 0 && grille[curr] === grille[suivant]) {
                grille[curr] *= 2;
                score += grille[curr];
                nbVide++; 
                
                // on décale tout le reste de la ligne d'un cran
                vide = suivant;
                suivant = getNext(suivant);
                while (suivant !== null) {
                    grille[vide] = grille[suivant];
                    grille[suivant] = 0;
                    vide = suivant;
                    suivant = getNext(suivant);
                }
                moved = true;
            }
            curr = getNext(curr);
        }
    });

    return moved;
}

function gameOver() {
    $('#score').append(" - <strong>Game Over</strong>");
    $(document).off('keydown');
}

function glisse(dir) {
    if(glisseSurPlace(dir)){
        fillRandCell();
        construitGrille();
        afficheScore();
    }
    if (nbVide === 0) {
        gameOver();
    }
}



function printGrid(){
    let i, j, line;
    for (i=0; i<squareLength; ++i){
        line = "";
        for (j=0; j<squareLength; ++j){
            line += ""+grille[i*squareLength+j].toString()+",";
        }
        console.log(line);
    }
}

function keyInput(e) {
    let dir = null;
    if (e.which === 37){ dir = 'g';}
    if (e.which === 38){ dir = 'h';}
    if (e.which === 39){ dir = 'd';}
    if (e.which === 40){ dir = 'b';}
    if (dir) {
        e.preventDefault();
        if(glisse(dir)) {
            fillRandCell();
            construitGrille();
            afficheScore();
            updateColors();
        }
    }
}

function test() {
    let i;
    console.log("Page loaded.");
    
    console.log(caseVide(1, 2)); // afficher true
    console.log(caseVide(1, 2)); // afficher true
    
    console.log(grille[0]==2 && grille[0]==grille[1]); // afficher true
    resetGrid();

    fillRandCell();
    fillRandCell();
    i= grille.indexOf(2);
    i= grille.indexOf(2, i+1);
    console.log(i>=0); // afficher true
    
    resetGrid();

    caseVide(1, 2); caseVide(1, 2);
    glisse('g');
    console.log(grille[0]==4); // afficher true
    
    caseVide(1, 2); caseVide(1, 2);
    glisse('g');
    console.log(grille[0]==4 && grille[1]==4); // afficher true
    
    glisse('g');
    console.log(grille[0]==8); // afficher true
    
    resetGrid();
    
    caseVide(squareLength+1, 2); caseVide(squareLength+1, 2);
    glisse('g');
    console.log(grille[squareLength]==4); // afficher true
    resetGrid();

    grille[1] = 2; grille[squareLength+1] = 0; grille[squareLength*2+1] = 2; 
    glisse('h');
    console.log(grille[1]==4); // afficher true

}

$(document).ready(()=>{
    $("#reset").click(resetAll);
    resetAll();
});

