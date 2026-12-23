const isabelleContainer = document.getElementById('isabelle');
const stephaneContainer = document.getElementById('stephane');
const letterContainer = document.getElementById('letter');
const numberContainer = document.getElementById('number');
const resultContainer = document.getElementById('result');
const decryptForm = document.getElementById('decryptForm');
const keyInput = document.getElementById('keyInput');

resultContainer.innerHTML = '';

let selectedId = 'isabelle';
let cardPromise;

decryptForm.addEventListener('submit', (event) => {
	event.preventDefault();
	displayResult();
});

const letters = [ 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H' ];
const numbers = [ '1', '2', '3', '4', '5', '6', '7', '8' ];

let selectedLetter = '';
let selectedNumber = '';
displayLetters();
displayNumbers();

function displayLetters() {
	letterContainer.innerHTML = letters
		.map((letter) => {
			let className = 'button';
			if (letter === selectedLetter) {
				className = className.concat(' selected');
			}
			return `<button class="${className}" onclick="handleButton(this)">${letter}</button>`;
		})
		.join('');
}

function displayNumbers() {
	numberContainer.innerHTML = numbers
		.map((num) => {
			let className = 'button';
			if (num === selectedNumber) {
				className = className.concat(' selected');
			}
			return `<button class="${className}" onclick="handleButton(this)">${num}</button>`;
		})
		.join('');
}

function handleId(id) {
	selectedId = id;
	if (selectedId === 'isabelle') {
		isabelleContainer.classList.add('selected');
		stephaneContainer.classList.remove('selected');
	} else {
		isabelleContainer.classList.remove('selected');
		stephaneContainer.classList.add('selected');
	}
	resultContainer.textContent = '';
}

function handleButton(elt) {
	const text = elt.textContent;
	if (letters.includes(text)) {
		selectedLetter = text;
		displayLetters();
	}
	if (numbers.includes(text)) {
		selectedNumber = text;
		displayNumbers();
	}
	resultContainer.textContent = '';
}

function hexToBytes(hex) {
	if (!/^(?:[0-9a-f]{2})+$/i.test(hex) || hex.length < 192) {
		throw new Error('Données chiffrées invalides.');
	}
	const bytes = new Uint8Array(hex.length / 2);
	for (let i = 0; i < bytes.length; i += 1) {
		bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
	}
	return bytes;
}

async function decryptValue(encryptedValue, secret) {
	const data = hexToBytes(encryptedValue);
	const salt = data.slice(0, 64);
	const iv = data.slice(64, 80);
	const tag = data.slice(80, 96);
	const ciphertext = data.slice(96);
	const keyMaterial = await crypto.subtle.importKey(
		'raw',
		new TextEncoder().encode(secret),
		'PBKDF2',
		false,
		['deriveKey']
	);
	const key = await crypto.subtle.deriveKey(
		{
			name: 'PBKDF2',
			salt,
			iterations: 100000,
			hash: 'SHA-512',
		},
		keyMaterial,
		{ name: 'AES-GCM', length: 256 },
		false,
		['decrypt']
	);
	const ciphertextWithTag = new Uint8Array(ciphertext.length + tag.length);
	ciphertextWithTag.set(ciphertext);
	ciphertextWithTag.set(tag, ciphertext.length);
	const plaintext = await crypto.subtle.decrypt(
		{ name: 'AES-GCM', iv, tagLength: 128 },
		key,
		ciphertextWithTag
	);
	return new TextDecoder().decode(plaintext);
}

async function loadCard() {
	if (!cardPromise) {
		cardPromise = fetch('./card.encrypted.json').then((response) => {
			if (!response.ok) {
				throw new Error(`Impossible de charger les données chiffrées (${response.status}).`);
			}
			return response.json();
		});
	}
	return cardPromise;
}

async function displayResult() {
	if (!selectedLetter || !selectedNumber) {
		resultContainer.textContent = 'Choisissez une lettre et un chiffre.';
		return;
	}
	if (!keyInput.value) {
		resultContainer.textContent = 'Saisissez votre clé de déchiffrement.';
		return;
	}
	try {
		const card = await loadCard();
		const encryptedValue = card[selectedId][selectedLetter][Number(selectedNumber) - 1];
		const code = await decryptValue(encryptedValue, keyInput.value);
		resultContainer.textContent = [...code].join(' ');
	} catch (error) {
		console.error(error);
		resultContainer.textContent = 'Clé incorrecte ou données chiffrées indisponibles.';
	} finally {
		keyInput.value = '';
	}
}
