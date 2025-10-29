const canvas = document.getElementById('game');
canvas.width = 800;
canvas.height = 600;
const ctx = canvas.getContext('2d');
const playerImg = new Image();
playerImg.src = 'player.png';
const aiImg = new Image();
aiImg.src = 'goal.png';
const hitPlayerSound = new Audio('playerhit.mp3');
hitPlayerSound.volume = 0.3;
const hitAiSound = new Audio('aihit.mp3');
let aiOffset = 0;
let aiOffsetCounter = 0;
let playerScore = 0;
let aiScore = 0;
let isPaused = false;
let winner = "";
const player = {
	x: 50,
	y: canvas.height / 2 - 50,
	width: 30,
	height: 100,
	speed: 5
};
const keys = {
	up: false,
	down: false
};
function drawBackground(){
	const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
	gradient.addColorStop(0, '#542BC4');
	gradient.addColorStop(1, '#8A4FC4');
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, canvas.width, canvas.height);
}
document.addEventListener('keydown', (e) => {
	if (e.key === 'ArrowUp' || e.key === 'w') keys.up = true;
	if (e.key === 'ArrowDown' || e.key === 's') keys.down = true;
});
document.addEventListener('keyup', (e) => {
	if (e.key === 'ArrowUp' || e.key === 'w') keys.up = false;
	if (e.key === 'ArrowDown' || e.key === 's') keys.down = false;
});
const ai = {
	x: canvas.width - 70,
	y: canvas.height / 2 - 50,
	width: 30,
	height: 100,
	speed: 4
};
const ball = {
	x: canvas.width / 2,
	y: canvas.height / 2,
	radius: 10,
	speedX: 5,
	speedY: 5
};

function drawPlayer(){
	ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
}
function updatePlayer() {
	if (keys.up && player.y > 0) player.y -= player.speed;
	if (keys.down && player.y + player.height < canvas.height) player.y += player.speed;
}
function drawAi() {
	ctx.drawImage(aiImg, ai.x, ai.y, ai.width, ai.height);
}
function updateAi(){
	aiOffsetCounter++;
	if (aiOffsetCounter > 10){
		aiOffset = Math.random() * 30 - 15;
		aiOffsetCounter = 0;
	}
	const targetY = ball.y + aiOffset - ai.height / 2;
	ai.y += (targetY - ai.y) * 0.1;
	
	if (ai.y < 0) ai.y = 0;
	if (ai.y + ai.height > canvas.height) ai.y = canvas.height - ai.height;
}
function drawScore(){
	ctx.fillStyle = 'white';
	ctx.font = '32px Arial';
	ctx.textAlign = 'center';
	ctx.fillText(`${playerScore} : ${aiScore}`, canvas.width / 2, 50);
}

function drawBall() {
	ctx.fillStyle = 'fff';
	ctx.beginPath();
	ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
	ctx.fill();
}
function resetBall() {
	ball.x = canvas.width / 2;
	ball.y = canvas.height / 2;
	ball.speedX = -ball.speedX;
	ball.speedY = (Math.random() - 0.5) * 8;
	isPaused = true;
	setTimeout(() => { isPaused = false;}, 500);
}
function drawWinner(){
	ctx.fillStyle = 'black';
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	ctx.fillStyle = 'white';
	ctx.font = '48px Arial';
	ctx.textAlign = 'center';
	const winnerText = playerScore >= 5 ? "HQ Vibez Wins!" : "Bestie Beast Wins!";
	ctx.fillText(winnerText, canvas.width / 2, canvas.height / 2);
}


function resetGame() {
	playerScore = 0;
	aiScore = 0;
	resetBall();
}
function updateBall(){
	if (isPaused) return;
	ball.x += ball.speedX;
	ball.y += ball.speedY;
	if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height){
		ball.speedY = -ball.speedY;
	}
	if (ball.x - ball.radius < player.x + player.width &&
		ball.y > player.y &&
		ball.y < player.y + player.height){
			ball.speedX = -ball.speedX;
			ball.speedY += (Math.random() - 0.5) * 5;
			hitPlayerSound.currentTime = 0;
			hitPlayerSound.play();
		}
	if (ball.speedX > 0 &&
		ball.x + ball.radius > ai.x &&
		ball.y > ai.y &&
		ball.y < ai.y + ai.height){
			ball.speedX = -ball.speedX;
			ball.speedY += (Math.random() - 0.5) * 5;
			hitAiSound.currentTime = 0;
			hitAiSound.play();
		}
	if (ball.x + ball.radius < 0) aiScore++;
	if (ball.x - ball.radius > canvas.width) playerScore++;
	if (playerScore >= 5 && winner === "") {
		winner = "HQ Vibez wins!";
		isPaused = true;
		setTimeout(() => resetGame(), 2000);
	} else if (aiScore >= 5 && winner === "") {
		winner = "Bestie Beast wins!";
		isPaused = true;
		setTimeout(() => resetGame(), 2000);
	} else if (ball.x + ball.radius < 0 || ball.x - ball.radius > canvas.width) {
		resetBall();
	}
		

}

function gameLoop (){
	drawBackground();
	drawScore();
	if (winner) {
		drawWinner();
		requestAnimationFrame(gameLoop);
		return;
	}
	updatePlayer();
	updateAi();
	updateBall();
	drawPlayer();
	drawAi();
	drawBall();
	
	requestAnimationFrame(gameLoop);
}

gameLoop();