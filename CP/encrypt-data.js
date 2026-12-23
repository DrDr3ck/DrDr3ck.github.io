const fs = require('fs');
const path = require('path');
const Cryptr = require('cryptr');

function readSecret(prompt) {
	return new Promise((resolve, reject) => {
		const input = process.stdin;
		if (!input.isTTY || typeof input.setRawMode !== 'function') {
			reject(new Error('Lancez ce script dans un terminal interactif.'));
			return;
		}

		let secret = '';
		process.stdout.write(prompt);
		input.setRawMode(true);
		input.resume();
		input.setEncoding('utf8');

		function finish(error) {
			input.setRawMode(false);
			input.pause();
			input.removeListener('data', onData);
			process.stdout.write('\n');
			if (error) {
				reject(error);
			} else {
				resolve(secret);
			}
		}

		function onData(character) {
			if (character === '\u0003') {
				finish(new Error('Saisie annulée.'));
			} else if (character === '\r' || character === '\n') {
				finish();
			} else if (character === '\u007f' || character === '\b') {
				secret = secret.slice(0, -1);
			} else {
				secret += character;
			}
		}

		input.on('data', onData);
	});
}

function encryptValues(value, cryptr) {
	if (Array.isArray(value)) {
		return value.map((item) => encryptValues(item, cryptr));
	}
	if (value && typeof value === 'object') {
		return Object.fromEntries(
			Object.entries(value).map(([key, item]) => [key, encryptValues(item, cryptr)])
		);
	}
	if (typeof value === 'string' || typeof value === 'number') {
		const code = String(value);
		if (!/^\d{1,4}$/.test(code)) {
			throw new Error('Chaque valeur doit contenir de un à quatre chiffres.');
		}
		return cryptr.encrypt(code.padStart(4, '0'));
	}
	throw new Error('Le fichier contient une valeur qui ne peut pas être chiffrée.');
}

async function main() {
	const sourcePath = path.join(__dirname, 'card.json');
	const outputPath = path.join(__dirname, 'card.encrypted.json');
	const source = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));

	const secret = await readSecret('Clé de chiffrement (saisie masquée) : ');
	if (!secret) {
		throw new Error('La clé ne peut pas être vide.');
	}
	const confirmation = await readSecret('Confirmez la clé : ');
	if (secret !== confirmation) {
		throw new Error('Les clés ne correspondent pas.');
	}

	const cryptr = new Cryptr(secret);
	const encrypted = encryptValues(source, cryptr);
	fs.writeFileSync(outputPath, `${JSON.stringify(encrypted, null, 2)}\n`, {
		flag: 'wx',
	});
	console.log(`Données chiffrées écrites dans ${outputPath}`);
}

main().catch((error) => {
	console.error(error.message);
	process.exitCode = 1;
});
