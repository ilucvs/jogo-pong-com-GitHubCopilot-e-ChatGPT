let bolaImagem;
let jogadorImagem;
let computadorImagem;
let fundoImagem;
let quicarSom;
let pontoSom;

let pontosJogador = 0;
let pontosComputador = 0;

class Raquete {
    constructor(x) {
        this.x = x;
        this.y = height / 2;
        this.w = 10;    
        this.h = 60;          
    }

    update() {
        if (this.x < width / 2) {
            this.y = mouseY;
        } else {
            this.y += bola.y < this.y ? -5 : 5;
        }
        this.y = constrain(this.y, this.h / 2, height - this.h / 2);
    }

    desenha() {
        if (jogadorImagem && this.x < width / 2) {
            image(jogadorImagem, this.x, this.y - this.h / 2, this.w, this.h);
        } else if (computadorImagem && this.x >= width / 2) {
            image(computadorImagem, this.x, this.y - this.h / 2, this.w, this.h);
        } else {
            fill(255);
            rect(this.x, this.y - this.h / 2, this.w, this.h);
        }
    }
}


class Bola {
    constructor(x, y, radius = 6) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.speedX = Math.random() * 10 - 5;
        this.speedY = Math.random() * 10 - 5;
        this.angle = 0;
    }

    update(canvasWidth, canvasHeight) {
        this.x += this.speedX;
        this.y += this.speedY;
        this.angle += 0.2 * (this.speedX >= 0 ? 1 : -1);

        if (this.x - this.radius < 0 || this.x + this.radius > canvasWidth) {
            if (this.x - this.radius < 0) {
                pontosComputador++;
            } else {
                pontosJogador++;
            }
            falaPontos();
            this.reset(canvasWidth, canvasHeight);
            return;
        }

        if (this.y - this.radius < 0 || this.y + this.radius > canvasHeight) {
            this.speedY *= -1;
        }

        if (this.x - this.radius < jogador.x + jogador.w &&
            this.x + this.radius > jogador.x &&
            this.y - this.radius < jogador.y + jogador.h / 2 &&
            this.y + this.radius > jogador.y - jogador.h / 2) {
            this.speedX = abs(this.speedX);
            this.x = jogador.x + jogador.w + this.radius;
            this.speedX *= 1.1;
            quicarSom.play();
        }

        if (this.x + this.radius > computador.x &&
            this.x - this.radius < computador.x + computador.w &&
            this.y - this.radius < computador.y + computador.h / 2 &&
            this.y + this.radius > computador.y - computador.h / 2) {
            this.speedX = -abs(this.speedX);
            this.x = computador.x - this.radius;
            this.speedX *= 1.1;
            quicarSom.play();
        }
    }

    reset(canvasWidth, canvasHeight) {
        if (pontoSom) pontoSom.play();
        this.x = canvasWidth / 2;
        this.y = canvasHeight / 2;
        const baseSpeedX = random(3, 5);
        const baseSpeedY = random(-4, 4);
        this.speedX = this.speedX > 0 ? baseSpeedX : -baseSpeedX;
        this.speedY = baseSpeedY !== 0 ? baseSpeedY : 2;
        this.angle = 0;
    }

    display() {
        push();
        translate(this.x, this.y);
        rotate(this.angle);

        if (bolaImagem) {
            imageMode(CENTER);
            image(bolaImagem, 0, 0, this.radius * 2, this.radius * 2);
            imageMode(CORNER);
        } else {
            fill(255, 0, 0);
            noStroke();
            ellipse(0, 0, this.radius * 2, this.radius * 2);
            stroke(255);
            strokeWeight(2);
            line(0, 0, this.radius, 0);
        }

        pop();
    }
}

let bola;
let jogador;
let computador;

function falaPontos() {
    const mensagem = `Pontos do jogador: ${pontosJogador}. Pontos do computador: ${pontosComputador}.`;
    const utterance = new SpeechSynthesisUtterance(mensagem);
    utterance.lang = 'pt-BR';
    speechSynthesis.speak(utterance);
}

function preload() {
    try {
        bolaImagem = loadImage('bola.png');
        jogadorImagem = loadImage('barra01.png');
        computadorImagem = loadImage('barra02.png');
        fundoImagem = loadImage('fundo2.png');
        quicarSom = loadSound('446100__justinvoke__bounce.wav');
        pontoSom = loadSound('274178__littlerobotsoundfactory__jingle_win_synth_02.wav');  
    } catch(e) {
        console.warn('Erro ao carregar imagens. Usando fallback com formas geométricas.');
    }
}

function setup() {
    createCanvas(800, 400);
    bola = new Bola(width / 2, height / 2, 12.5);
    jogador = new Raquete(30);
    computador = new Raquete(width - 40);
}

function draw() {
    if (fundoImagem) {
        const aspectRatio = fundoImagem.width / fundoImagem.height;
        const canvasAspectRatio = width / height;
        let drawWidth, drawHeight;
        if (aspectRatio > canvasAspectRatio) {
            drawHeight = height;
            drawWidth = height * aspectRatio;
        } else {
            drawWidth = width;
            drawHeight = width / aspectRatio;
        }
        image(fundoImagem, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    } else {
        background(0);
    }

    bola.update(width, height);
    bola.display();
    jogador.update();
    jogador.desenha();
    computador.update();
    computador.desenha();
}
